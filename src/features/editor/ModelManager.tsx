'use client'

import { ChangeEvent, useState } from 'react'
import { SectionModel } from 'types'
import { useEditor } from './context'
import styles from './tools.module.css'

interface Props {
  models: SectionModel[]
  // The Storage folder to upload to
  folder: string
  onChange: (models: SectionModel[]) => unknown
}

// The file's own name, from its download link, so each model can be told apart
const fileName = (src: string) => {
  try {
    return decodeURIComponent(new URL(src).pathname).split('/').pop() ?? src
  } catch {
    return src
  }
}

// A list of 3D models: add, describe, set which way is up, reorder and remove. Editor only
export const ModelManager = ({ models, folder, onChange }: Props) => {
  const { api } = useEditor()
  const [isUploading, setIsUploading] = useState(false)

  const update = (index: number, fields: Partial<SectionModel>) =>
    onChange(models.map((model, i) => (i === index ? { ...model, ...fields } : model)))

  const move = (index: number, by: number) => {
    const next = [...models]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    onChange(next)
  }

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!api || files.length === 0) return

    setIsUploading(true)
    try {
      const sources = await Promise.all(files.map(file => api.upload(file, folder)))
      await onChange([...models, ...sources.map(src => ({ src }))])
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>3D models, shown in this order</p>
      {models.length > 0 && (
        <ol className={styles.models}>
          {models.map(({ src, upAxis, description }, index) => (
            <li key={src} className={styles.model}>
              <p className={styles.fileName}>
                {index + 1}. {fileName(src)}
              </p>
              <label className={styles.description}>
                <span className='visually-hidden'>Description of model {index + 1}</span>
                <textarea
                  rows={2}
                  placeholder='Description, shown under the model, e.g. what changed in this version'
                  defaultValue={description ?? ''}
                  key={description ?? 'none'}
                  onBlur={e => {
                    const next = e.target.value.trim() || undefined
                    if (next !== description) update(index, { description: next })
                  }}
                />
              </label>
              <div className={styles.thumbTools}>
                <label className={styles.field}>
                  Up axis
                  <select
                    value={upAxis ?? 'y'}
                    onChange={e => update(index, { upAxis: e.target.value === 'z' ? 'z' : undefined })}
                  >
                    <option value='y'>Y (most files)</option>
                    <option value='z'>Z (lying on its side)</option>
                  </select>
                </label>
                <button type='button' className={styles.button} aria-label={`Move model ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                  ↑
                </button>
                <button type='button' className={styles.button} aria-label={`Move model ${index + 1} later`} disabled={index === models.length - 1} onClick={() => move(index, 1)}>
                  ↓
                </button>
                <button
                  type='button'
                  className={`${styles.button} ${styles.danger}`}
                  aria-label={`Remove model ${index + 1}`}
                  onClick={() => onChange(models.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <span className={styles.upload}>
        <span className={styles.button} aria-hidden='true'>
          {isUploading ? 'Uploading…' : 'Add models'}
        </span>
        <input
          type='file'
          accept='.stl,.glb,.gltf'
          multiple
          aria-label='Add 3D models (STL or GLB)'
          title='Add 3D models (STL or GLB)'
          disabled={isUploading}
          onChange={handleUpload}
        />
      </span>
    </div>
  )
}
