'use client'

import { DataContext } from 'features/projects/DataContext'
import { getFirebaseApp } from 'lib/firebase'
import { slugify, toProjects } from 'lib/projects'
import { SITE_DOC, toSite } from 'lib/site'
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
  updateDoc
} from 'firebase/firestore'
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage'
import { useContext, useEffect, useMemo, useState } from 'react'
import { Project, SiteContent } from 'types'
import { EditorSession, signOut, watchSession } from './auth'
import { EditorApi, EditorState } from './context'
import styles from './Editor.module.css'
import { PublishState, usePublish } from './usePublish'

interface Props {
  // Hands the editing state and actions to the page
  onChange: (state: EditorState) => void
  // Opens a project in the drawer, even one that has no built page yet
  onOpenProject: (slug: string) => void
}

type Status = 'idle' | 'saving' | 'saved' | 'error'

const PUBLISH_TEXT: Record<PublishState['stage'], string> = {
  idle: '',
  starting: 'Starting…',
  running: 'Publishing…',
  done: 'Published',
  failed: 'Publish failed'
}

const STATUS_TEXT: Record<Status, string> = {
  idle: '',
  saving: 'Saving…',
  saved: 'Saved',
  error: 'Couldn’t save. Check the console'
}

// Firestore refuses undefined: a field set to undefined is removed instead
const toUpdate = (fields: Partial<Project>) =>
  Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [
      key,
      value === undefined || value === '' ? deleteField() : JSON.parse(JSON.stringify(value))
    ])
  )

// A short, safe file name, so Storage paths stay readable
const fileName = (name: string) => {
  const dot = name.lastIndexOf('.')
  const base = slugify(dot > 0 ? name.slice(0, dot) : name) || 'file'
  const extension = dot > 0 ? name.slice(dot).toLowerCase() : ''
  return `${Date.now()}-${base}${extension}`
}

// Loaded only in a browser that has signed in on /admin. Confirms the
// editor is still signed in, switches the page to live Firestore data and
// provides the actions that save edits
const Editor = ({ onChange, onOpenProject }: Props) => {
  const { projects, setLiveProjects, setLiveSite } = useContext(DataContext)
  const [session, setSession] = useState<EditorSession | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const { state: publishing, publish } = usePublish()
  const isPublishing = publishing.stage === 'starting' || publishing.stage === 'running'
  const publishUrl = 'url' in publishing ? publishing.url : null

  useEffect(() => watchSession(setSession), [])

  const isEditor = session?.isEditor ?? false

  // Live projects and copy while signed in, back to the built ones after
  useEffect(() => {
    if (!isEditor) return

    const db = getFirestore(getFirebaseApp())
    const stopProjects = onSnapshot(collection(db, 'projects'), snapshot =>
      setLiveProjects(toProjects(snapshot.docs, { strict: false }))
    )
    const stopSite = onSnapshot(doc(db, ...SITE_DOC), snapshot =>
      setLiveSite(toSite(snapshot.data() as Partial<SiteContent> | undefined))
    )

    return () => {
      stopProjects()
      stopSite()
      setLiveProjects(null)
      setLiveSite(null)
    }
  }, [isEditor, setLiveProjects, setLiveSite])

  // The slugs in use, so a new project gets a URL of its own
  const slugs = useMemo(() => new Set(Object.values(projects).map(({ slug }) => slug)), [projects])

  const api = useMemo<EditorApi>(() => {
    const db = getFirestore(getFirebaseApp())

    // Shows progress in the bar, and keeps the error for the console
    const track = async <T,>(work: () => Promise<T>) => {
      setStatus('saving')
      try {
        const result = await work()
        setStatus('saved')
        return result
      } catch (error) {
        console.error(error)
        setStatus('error')
        throw error
      }
    }

    return {
      saveProject: (id, fields) =>
        track(() => updateDoc(doc(db, 'projects', id), toUpdate(fields))),
      saveSite: fields => track(() => setDoc(doc(db, ...SITE_DOC), fields, { merge: true })),
      upload: (file, folder) =>
        track(async () => {
          const target = ref(getStorage(getFirebaseApp()), `${folder}/${fileName(file.name)}`)
          await uploadBytes(target, file, {
            contentType: file.type || undefined,
            // The name is unique, so browsers can keep it for good
            cacheControl: 'public, max-age=31536000'
          })
          return getDownloadURL(target)
        }),
      createProject: (type, title) =>
        track(async () => {
          const base = slugify(title) || 'project'
          let slug = base
          for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`
          // The slug is stored, so renaming the project later keeps its URL
          await addDoc(collection(db, 'projects'), { title, type, slug, copy: '', media: [] })
          return slug
        }),
      deleteProject: id => track(() => deleteDoc(doc(db, 'projects', id))),
      openProject: onOpenProject
    }
  }, [slugs, onOpenProject])

  useEffect(() => {
    onChange({ isEditing: isEditor && isEditing, api: isEditor ? api : null })
  }, [isEditor, isEditing, api, onChange])

  // Fades the "Saved" note after a moment
  useEffect(() => {
    if (status !== 'saved') return
    const timer = setTimeout(() => setStatus('idle'), 2000)
    return () => clearTimeout(timer)
  }, [status])

  if (!isEditor || !session?.user) return null

  return (
    <div className={styles.bar} role='region' aria-label='Editor'>
      <span className={styles.status}>
        <span className={styles.dot} aria-hidden='true' />
        Live data
      </span>
      <button
        type='button'
        className={styles.button}
        aria-pressed={isEditing}
        onClick={() => setIsEditing(!isEditing)}
      >
        {isEditing ? 'Editing' : 'Edit'}
      </button>
      <span className={styles.save} role='status'>
        {STATUS_TEXT[status]}
      </span>
      {/* Rebuilds the public site with everything saved so far */}
      <button
        type='button'
        className={styles.button}
        disabled={isPublishing}
        onClick={publish}
      >
        Publish
      </button>
      <span className={styles.save} role='status'>
        {publishUrl ? (
          <a className={styles.link} href={publishUrl} target='_blank' rel='noreferrer'>
            {PUBLISH_TEXT[publishing.stage]}
          </a>
        ) : (
          PUBLISH_TEXT[publishing.stage]
        )}
      </span>
      <button type='button' className={styles.button} onClick={signOut}>
        Sign out
      </button>
    </div>
  )
}

export default Editor
