'use client'

import { ChangeEvent, useState } from 'react'
import { CompareImage, Comparison } from 'types'
import { useEditor } from './context'
import styles from './tools.module.css'

type Side = 'before' | 'after'

const SIDES: [Side, string, string][] = [
  ['before', 'Left image', 'Before'],
  ['after', 'Right image', 'After']
]

interface Props {
  comparisons: Comparison[]
  // The Storage folder to upload to
  folder: string
  onChange: (comparisons: Comparison[]) => unknown
}

// A list of comparisons, each two images with their names and a description:
// add, reorder and remove. Editor only
export const CompareManager = ({ comparisons, folder, onChange }: Props) => {
  const { api } = useEditor()
  // Which comparison and side is uploading, e.g. "2 after"
  const [uploading, setUploading] = useState<string | null>(null)
  // A new comparison, empty until its first image is uploaded, so it isn't saved before then
  const list = comparisons.length > 0 ? comparisons : [{}]

  const update = (index: number, fields: Partial<Comparison>) =>
    onChange(list.map((comparison, i) => (i === index ? { ...comparison, ...fields } : comparison)))

  const updateImage = (index: number, side: Side, fields: Partial<CompareImage>) => {
    const current = list[index][side]
    if (current || fields.src) update(index, { [side]: { ...current, ...fields } })
  }

  const move = (index: number, by: number) => {
    const next = [...list]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    onChange(next)
  }

  const handleUpload = (index: number, side: Side) => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!api || !file) return

    setUploading(`${index} ${side}`)
    try {
      updateImage(index, side, { src: await api.upload(file, folder) })
    } finally {
      setUploading(null)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>Comparisons, shown in this order. Each pair of images of the same view and shape</p>
      <ol className={styles.cards}>
        {list.map((comparison, index) => (
          <li key={index} className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.cardTitle}>Comparison {index + 1}</p>
              {list.length > 1 && (
                <div className={styles.thumbTools}>
                  <button type='button' className={styles.button} aria-label={`Move comparison ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                    ↑
                  </button>
                  <button type='button' className={styles.button} aria-label={`Move comparison ${index + 1} later`} disabled={index === list.length - 1} onClick={() => move(index, 1)}>
                    ↓
                  </button>
                  <button
                    type='button'
                    className={`${styles.button} ${styles.danger}`}
                    aria-label={`Remove comparison ${index + 1}`}
                    onClick={() => {
                      if (window.confirm(`Remove comparison ${index + 1}?`)) onChange(list.filter((_, i) => i !== index))
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div className={styles.pair}>
              {SIDES.map(([side, title, fallback]) => {
                const image = comparison[side]
                const name = `${title.toLowerCase()} of comparison ${index + 1}`
                const action = `${image ? 'Replace' : 'Upload'} the ${name}`
                return (
                  <div key={side} className={styles.side}>
                    <div className={`${styles.previewBox} ${image ? '' : styles.empty}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {image && <img className={styles.preview} src={image.src} alt={title} />}
                      <span className={`${styles.upload} ${styles.overlay}`}>
                        <span className={styles.button} aria-hidden='true'>
                          {uploading === `${index} ${side}` ? 'Uploading…' : image ? 'Replace' : `Upload ${title.toLowerCase()}`}
                        </span>
                        <input
                          type='file'
                          accept='image/*'
                          aria-label={action}
                          title={action}
                          disabled={uploading !== null}
                          onChange={handleUpload(index, side)}
                        />
                      </span>
                    </div>
                    <label className={styles.stacked}>
                      {title} name
                      <input
                        type='text'
                        placeholder={fallback}
                        defaultValue={image?.label ?? ''}
                        key={image?.label ?? 'none'}
                        disabled={!image}
                        onBlur={e => {
                          const next = e.target.value.trim() || undefined
                          if (next !== image?.label) updateImage(index, side, { label: next })
                        }}
                      />
                    </label>
                  </div>
                )
              })}
            </div>
            <label className={styles.stacked}>
              Description
              <textarea
                rows={2}
                placeholder='Shown under the comparison'
                defaultValue={comparison.description ?? ''}
                key={comparison.description ?? 'none'}
                onBlur={e => {
                  const next = e.target.value.trim() || undefined
                  if (next !== comparison.description) update(index, { description: next })
                }}
              />
            </label>
          </li>
        ))}
      </ol>
      <button type='button' className={`${styles.button} ${styles.add}`} onClick={() => onChange([...list, {}])}>
        Add comparison
      </button>
    </div>
  )
}
