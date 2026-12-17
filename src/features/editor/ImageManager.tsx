'use client'

import { ChangeEvent, useState } from 'react'
import { Media } from 'types'
import { useEditor } from './context'
import styles from './tools.module.css'

interface Props {
  title: string
  images: Media[]
  // The Storage folder to upload to
  folder: string
  onChange: (images: Media[]) => unknown
}

// A list of images: add, describe, reorder and remove. Editor only
export const ImageManager = ({ title, images, folder, onChange }: Props) => {
  const { api } = useEditor()
  const [isUploading, setIsUploading] = useState(false)

  const move = (index: number, by: number) => {
    const next = [...images]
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
      await onChange([...images, ...sources.map(src => ({ type: 'image' as const, src }))])
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>{title}</p>
      {images.length > 0 && (
        <ul className={styles.thumbs}>
          {images.map(({ src, description }, index) => (
            <li key={src} className={styles.thumb}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Image ${index + 1}`} />
              <label className={styles.description}>
                <span className='visually-hidden'>Description of image {index + 1}</span>
                <textarea
                  rows={2}
                  placeholder='Description, shown under the image'
                  defaultValue={description ?? ''}
                  key={description ?? 'none'}
                  onBlur={e => {
                    const next = e.target.value.trim() || undefined
                    if (next !== description) {
                      onChange(images.map((image, i) => (i === index ? { ...image, description: next } : image)))
                    }
                  }}
                />
              </label>
              <div className={styles.thumbTools}>
                <button type='button' className={styles.button} aria-label={`Move image ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                  ←
                </button>
                <button type='button' className={styles.button} aria-label={`Move image ${index + 1} later`} disabled={index === images.length - 1} onClick={() => move(index, 1)}>
                  →
                </button>
                <button
                  type='button'
                  className={`${styles.button} ${styles.danger}`}
                  aria-label={`Remove image ${index + 1}`}
                  onClick={() => onChange(images.filter((_, i) => i !== index))}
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
          title='Add images'
          disabled={isUploading}
          onChange={handleUpload}
        />
      </span>
    </div>
  )
}
