'use client'

import { ChangeEvent, useState } from 'react'
import { Media, Project } from 'types'
import { useEditor } from './context'
import styles from './tools.module.css'

interface Props {
  project: Project
}

// A project's images: add, reorder and remove. The first is the cover, shown
// on its tile and as the first hero image. Editor only
export const MediaManager = ({ project }: Props) => {
  const { api } = useEditor()
  const [isUploading, setIsUploading] = useState(false)
  const { id, slug, media } = project

  const saveMedia = (next: Media[]) => id && api?.saveProject(id, { media: next })

  const move = (index: number, by: number) => {
    const next = [...media]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    saveMedia(next)
  }

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!api || files.length === 0) return

    setIsUploading(true)
    try {
      const sources = await Promise.all(files.map(file => api.upload(file, `projects/${slug}`)))
      await saveMedia([...media, ...sources.map(src => ({ type: 'image' as const, src }))])
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>Images · the first is the cover</p>
      {media.length > 0 && (
        <ul className={styles.thumbs}>
          {media.map(({ src }, index) => (
            <li key={src} className={styles.thumb}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Image ${index + 1}`} />
              <div className={styles.thumbTools}>
                <button type='button' className={styles.button} aria-label={`Move image ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                  ←
                </button>
                <button type='button' className={styles.button} aria-label={`Move image ${index + 1} later`} disabled={index === media.length - 1} onClick={() => move(index, 1)}>
                  →
                </button>
                <button
                  type='button'
                  className={`${styles.button} ${styles.danger}`}
                  aria-label={`Remove image ${index + 1}`}
                  onClick={() => saveMedia(media.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <span className={styles.upload}>
        <span className={styles.button} aria-hidden='true'>
          {isUploading ? 'Uploading…' : 'Add images'}
        </span>
        <input
          type='file'
          accept='image/*'
          multiple
          aria-label='Add images'
          disabled={isUploading}
          onChange={handleUpload}
        />
      </span>
    </div>
  )
}
