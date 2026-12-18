'use client'

import { Project, ProjectType } from 'types'
import { useEditor } from './context'
import { MediaManager } from './MediaManager'
import styles from './tools.module.css'

interface Props {
  project: Project
}

// The parts of a project that aren't text on the page: its row, year,
// featured flag, link and main images. Videos, carousels and 3D models are
// added as sections, further down the page. Editor only
const ProjectSettings = ({ project }: Props) => {
  const { api } = useEditor()
  const { id, type, year, featured, link } = project

  if (!id || !api) return null

  const save = (fields: Partial<Project>) => api.saveProject(id, fields)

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
            <option value='lab'>Experiments</option>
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
        {/* Experiments are only a row, with none featured */}
        {type !== 'lab' && (
          <label className={styles.field}>
            <input
              type='checkbox'
              checked={featured ?? false}
              onChange={e => save({ featured: e.target.checked || undefined })}
            />
            Featured on the home page
          </label>
        )}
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
        <button type='button' className={`${styles.button} ${styles.danger}`} onClick={handleDelete}>
          Delete project
        </button>
      </div>
    </div>
  )
}

export default ProjectSettings
