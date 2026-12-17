'use client'

import { Icon } from 'components/Icon/Icon'
import { DataContext } from 'features/projects/DataContext'
import { DEFAULT_SECTIONS } from 'features/projects/caseStudy'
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
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch
} from 'firebase/firestore'
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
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

// site/status, kept by the editor and the publish functions
interface PublishRecord {
  lastEdited?: Timestamp
  lastPublished?: Timestamp
  pendingRun?: { id: number | null; url: string | null }
}

const STATUS_DOC = ['site', 'status'] as const

const PUBLISH_TEXT: Record<PublishState['stage'], string> = {
  idle: '',
  starting: 'Starting…',
  running: 'Publishing…',
  done: 'Published',
  failed: 'Publish failed'
}

// Where the bar's minimised state is remembered
const MINIMISED_KEY = 'gwg:editor-bar-minimised'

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
  // Shrunk to a small tab, to see the page with less in the way. Remembered in this browser
  const [isMinimised, setIsMinimised] = useState(() => {
    try {
      return localStorage.getItem(MINIMISED_KEY) === 'true'
    } catch {
      return false
    }
  })
  // The button to focus once the bar changes size, as the one pressed is replaced
  const toggle = useRef<HTMLButtonElement>(null)
  const hasToggled = useRef(false)
  const [status, setStatus] = useState<Status>('idle')
  const [record, setRecord] = useState<PublishRecord>({})
  const pendingRun = record.pendingRun ? { runId: record.pendingRun.id, url: record.pendingRun.url } : null
  const { state: publishing, publish } = usePublish(pendingRun)
  const isPublishing = publishing.stage === 'starting' || publishing.stage === 'running'
  const publishUrl = 'url' in publishing ? publishing.url : null
  // Edited since the last publish started, so visitors don't see it yet
  const hasUnpublished =
    !isPublishing &&
    !!record.lastEdited &&
    (!record.lastPublished || record.lastEdited.toMillis() > record.lastPublished.toMillis())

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
    // Estimates the time of a save still on its way, so the marker shows at once
    const stopRecord = onSnapshot(doc(db, ...STATUS_DOC), snapshot =>
      setRecord((snapshot.data({ serverTimestamps: 'estimate' }) as PublishRecord) ?? {})
    )

    return () => {
      stopProjects()
      stopSite()
      stopRecord()
      setLiveProjects(null)
      setLiveSite(null)
    }
  }, [isEditor, setLiveProjects, setLiveSite])

  // The slugs in use, so a new project gets a URL of its own
  const slugs = useMemo(() => new Set(Object.values(projects).map(({ slug }) => slug)), [projects])

  const api = useMemo<EditorApi>(() => {
    const db = getFirestore(getFirebaseApp())

    // Shows progress in the bar, and keeps the error for the console. A change
    // to the content is noted, for the "Unpublished changes" marker
    const track = async <T,>(work: () => Promise<T>, { isEdit = true } = {}) => {
      setStatus('saving')
      try {
        const result = await work()
        if (isEdit) {
          await setDoc(doc(db, ...STATUS_DOC), { lastEdited: serverTimestamp() }, { merge: true })
        }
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
      saveOrder: ids =>
        track(() => {
          // One write for the whole row, so it never ends up half reordered
          const batch = writeBatch(db)
          ids.forEach((id, order) => batch.update(doc(db, 'projects', id), { order }))
          return batch.commit()
        }),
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
          // Not an edit until it's saved to a project or the copy
        }, { isEdit: false }),
      createProject: (type, title) =>
        track(async () => {
          const base = slugify(title) || 'project'
          let slug = base
          for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`
          // The slug is stored, so renaming the project later keeps its URL
          await addDoc(collection(db, 'projects'), {
            title,
            type,
            slug,
            copy: '',
            media: [],
            // The brief, approach and R&D, to rename, remove or add to
            sections: DEFAULT_SECTIONS
          })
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

  useEffect(() => {
    if (hasToggled.current) toggle.current?.focus()
  }, [isMinimised])

  const minimise = (next: boolean) => {
    hasToggled.current = true
    setIsMinimised(next)
    try {
      localStorage.setItem(MINIMISED_KEY, String(next))
    } catch {
      // Not remembered, but still works for this visit
    }
  }

  if (!isEditor || !session?.user) return null

  if (isMinimised) {
    return (
      <div className={`${styles.bar} ${styles.minimised}`} role='region' aria-label='Editor'>
        <button
          ref={toggle}
          type='button'
          className={styles.expand}
          aria-expanded='false'
          title='Show the editor bar'
          onClick={() => minimise(false)}
        >
          {/* Amber while the public site is behind */}
          <span className={`${styles.dot} ${hasUnpublished ? styles.behind : ''}`} aria-hidden='true' />
          <span className='visually-hidden'>
            Show the editor bar{hasUnpublished ? ', unpublished changes' : ''}
          </span>
          Editor
          <Icon name='next' />
        </button>
        {/* Still says when it's saving, or if a save failed */}
        <span className={styles.save} role='status'>
          {STATUS_TEXT[status]}
        </span>
      </div>
    )
  }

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
      {hasUnpublished && <span className={styles.unpublished}>Unpublished changes</span>}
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
      <button
        ref={toggle}
        type='button'
        className={`${styles.button} ${styles.iconButton}`}
        aria-expanded='true'
        aria-label='Minimise the editor bar'
        title='Minimise the editor bar'
        onClick={() => minimise(true)}
      >
        <Icon name='previous' />
      </button>
    </div>
  )
}

export default Editor
