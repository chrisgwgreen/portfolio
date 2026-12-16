'use client'

import { ChangeEvent, useState } from 'react'
import { Project, ProjectType } from 'types'
import { useEditor } from './context'
import { MediaManager } from './MediaManager'
import styles from './tools.module.css'

interface Props {
  project: Project
}

// The parts of a project that aren't text on the page: its row, year,
// featured flag, link and images, plus adding videos and 3D models. Editor only
const ProjectSettings = ({ project }: Props) => {
  const { api } = useEditor()
  const [videoUrl, setVideoUrl] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const { id, slug, type, year, featured, link, videos = [], models = [] } = project

  if (!id || !api) return null

  const save = (fields: Partial<Project>) => api.saveProject(id, fields)

  const addVideo = () => {
    const url = videoUrl.trim()
    if (!url) return
    save({ videos: [...videos, { url }] })
    setVideoUrl('')
  }

  const addModel = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setIsUploading(true)
    try {
      const url = await api.upload(file, `projects/${slug}`)
      const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
      await save({ models: [...models, { url, title }] })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Delete “${project.title}”? This can’t be undone.`)) return
    await api.deleteProject(id)
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>Project settings</p>
      <div className={styles.row}>
        <label className={styles.field}>
          Row
          <select value={type} onChange={e => save({ type: e.target.value as ProjectType })}>
            <option value='web'>Software</option>
            <option value='hardware'>Hardware</option>
          </select>
        </label>
        <label className={styles.field}>
          Year
          <input
            type='number'
            inputMode='numeric'
            min={1990}
            max={2100}
            defaultValue={year ?? ''}
            key={year ?? 'none'}
            onBlur={e => {
              const next = e.target.value ? Number(e.target.value) : undefined
              if (next !== year) save({ year: next })
            }}
          />
        </label>
        <label className={styles.field}>
          <input
            type='checkbox'
            checked={featured ?? false}
            onChange={e => save({ featured: e.target.checked || undefined })}
          />
          Featured on the home page
        </label>
      </div>
      <label className={styles.field}>
        Link
        <input
          type='url'
          placeholder='https://… (a YouTube link plays in a modal)'
          defaultValue={link ?? ''}
          key={link ?? 'none'}
          size={40}
          onBlur={e => {
            const next = e.target.value.trim() || undefined
            if (next !== link) save({ link: next })
          }}
        />
      </label>

      <MediaManager project={project} />

      <div className={styles.row}>
        <label className={styles.field}>
          <span className='visually-hidden'>YouTube link</span>
          <input
            type='url'
            placeholder='YouTube or Shorts link'
            value={videoUrl}
            size={30}
            onChange={e => setVideoUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addVideo()}
          />
        </label>
        <button type='button' className={styles.button} onClick={addVideo} disabled={!videoUrl.trim()}>
          Add video
        </button>
        <span className={styles.upload}>
          <span className={styles.button} aria-hidden='true'>
            {isUploading ? 'Uploading…' : 'Add 3D model'}
          </span>
          <input
            type='file'
            accept='.stl,.glb,.gltf'
            aria-label='Add a 3D model (STL or GLB)'
            disabled={isUploading}
            onChange={addModel}
          />
        </span>
        <button type='button' className={`${styles.button} ${styles.danger}`} onClick={handleDelete}>
          Delete project
        </button>
      </div>
    </div>
  )
}

export default ProjectSettings
