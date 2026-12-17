'use client'

import { getKinds } from 'features/projects/caseStudy'
import { ChangeEvent, useState } from 'react'
import { ProjectSection, SectionKind } from 'types'
import { useEditor } from './context'
import { ImageManager } from './ImageManager'
import styles from './tools.module.css'

interface Props {
  section: ProjectSection
  // The Storage folder to upload to
  folder: string
  isFirst: boolean
  isLast: boolean
  onChange: (fields: Partial<ProjectSection>) => unknown
  onMove: (by: -1 | 1) => unknown
  onRemove: () => unknown
  // A topic in a deep dive, which can't hold a deep dive of its own
  isTopic?: boolean
}

// The controls under a section while editing: what kind it is, its content,
// and moving or removing it. Its heading and copy are edited in place. Editor only
const SectionTools = (props: Props) => {
  const { section, folder, isFirst, isLast, onChange, onMove, onRemove, isTopic = false } = props
  const { api } = useEditor()
  const [isUploading, setIsUploading] = useState(false)
  const { kind, heading, images = [], maxHeight, crop, autoplay, video, model, upAxis } = section

  const handleModel = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !api) return

    setIsUploading(true)
    try {
      onChange({ model: await api.upload(file, folder) })
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    const noun = isTopic ? 'topic' : 'section'
    if (window.confirm(`Remove the “${heading}” ${noun}? This can’t be undone.`)) onRemove()
  }

  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <label className={styles.field}>
          Shows
          {/* Switching keeps the content of the others, so switching back restores it */}
          <select value={kind} onChange={e => onChange({ kind: e.target.value as SectionKind })}>
            {getKinds(isTopic).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type='button' className={styles.button} disabled={isFirst} onClick={() => onMove(-1)}>
          Move up
        </button>
        <button type='button' className={styles.button} disabled={isLast} onClick={() => onMove(1)}>
          Move down
        </button>
        <button type='button' className={`${styles.button} ${styles.danger}`} onClick={handleRemove}>
          Remove {isTopic ? 'topic' : 'section'}
        </button>
      </div>

      {(kind === 'images' || kind === 'carousel') && (
        <label className={styles.field}>
          Max height
          <input
            type='number'
            inputMode='numeric'
            min={80}
            step={10}
            placeholder='Auto'
            defaultValue={maxHeight ?? ''}
            key={maxHeight ?? 'auto'}
            size={6}
            onBlur={e => {
              const next = Number(e.target.value) || undefined
              if (next !== maxHeight) onChange({ maxHeight: next })
            }}
          />
          px
        </label>
      )}

      {(kind === 'images' || kind === 'carousel') && maxHeight && (
        <label className={styles.field}>
          <input type='checkbox' checked={!!crop} onChange={e => onChange({ crop: e.target.checked })} />
          Crop to fill the width
        </label>
      )}

      {kind === 'carousel' && (
        <label className={styles.field}>
          <input type='checkbox' checked={!!autoplay} onChange={e => onChange({ autoplay: e.target.checked })} />
          Play automatically
        </label>
      )}

      {(kind === 'images' || kind === 'carousel') && (
        <ImageManager
          title={kind === 'images' ? 'Images' : 'Carousel images'}
          images={images}
          folder={folder}
          onChange={next => onChange({ images: next })}
        />
      )}

      {kind === 'video' && (
        <label className={styles.field}>
          YouTube link
          <input
            type='url'
            placeholder='A watch, youtu.be or Shorts link'
            defaultValue={video ?? ''}
            key={video ?? 'none'}
            size={34}
            onBlur={e => {
              const next = e.target.value.trim() || undefined
              if (next !== video) onChange({ video: next })
            }}
          />
        </label>
      )}

      {kind === 'model' && (
        <div className={styles.row}>
          <span className={styles.upload}>
            <span className={styles.button} aria-hidden='true'>
              {isUploading ? 'Uploading…' : model ? 'Replace model' : 'Upload model'}
            </span>
            <input
              type='file'
              accept='.stl,.glb,.gltf'
              aria-label={`${model ? 'Replace' : 'Upload'} the 3D model (STL or GLB)`}
              disabled={isUploading}
              onChange={handleModel}
            />
          </span>
          <label className={styles.field}>
            Up axis
            <select
              value={upAxis ?? 'y'}
              onChange={e => onChange({ upAxis: e.target.value === 'z' ? 'z' : undefined })}
            >
              <option value='y'>Y (most files)</option>
              <option value='z'>Z (lying on its side)</option>
            </select>
          </label>
        </div>
      )}
    </div>
  )
}

export default SectionTools
