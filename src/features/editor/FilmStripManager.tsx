'use client'

import { ChangeEvent, useState } from 'react'
import { ProjectSection } from 'types'
import { useEditor } from './context'
import styles from './tools.module.css'

interface Props {
  strip?: string
  frames: string[]
  // The Storage folder to upload to
  folder: string
  onChange: (fields: Partial<ProjectSection>) => unknown
}

// File names in number order, so frame 10 follows frame 9 whether or not they're padded
const byName = (a: File, b: File) =>
  a.name.localeCompare(b.name, undefined, { numeric: true })

// A film strip's low-res strip and full-size frames. Editor only
export const FilmStripManager = ({ strip, frames, folder, onChange }: Props) => {
  const { api } = useEditor()
  const [uploading, setUploading] = useState<'strip' | 'frames' | null>(null)

  const handleStrip = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!api || !file) return

    setUploading('strip')
    try {
      await onChange({ strip: await api.upload(file, folder) })
    } finally {
      setUploading(null)
    }
  }

  // Replaces all the frames, as they only make sense as a full, ordered set
  const handleFrames = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])].sort(byName)
    e.target.value = ''
    if (!api || files.length === 0) return

    setUploading('frames')
    try {
      const sources = await Promise.all(files.map(file => api.upload(file, `${folder}/frames`)))
      await onChange({ frames: sources })
    } finally {
      setUploading(null)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>Film strip</p>
      <div className={styles.row}>
        <span className={styles.upload}>
          <span className={styles.button} aria-hidden='true'>
            {uploading === 'strip' ? 'Uploading…' : strip ? 'Replace strip' : 'Upload strip'}
          </span>
          <input
            type='file'
            accept='image/*'
            aria-label={strip ? 'Replace the low-res strip' : 'Upload the low-res strip'}
            title={strip ? 'Replace the low-res strip' : 'Upload the low-res strip'}
            disabled={uploading !== null}
            onChange={handleStrip}
          />
        </span>
        <span className={styles.upload}>
          <span className={styles.button} aria-hidden='true'>
            {uploading === 'frames'
              ? 'Uploading…'
              : frames.length > 0
                ? 'Replace frames'
                : 'Upload frames'}
          </span>
          <input
            type='file'
            accept='image/*'
            multiple
            aria-label='Upload the full-size frames, all at once'
            title='Upload the full-size frames, all at once'
            disabled={uploading !== null}
            onChange={handleFrames}
          />
        </span>
        <span>{frames.length > 0 ? `${frames.length} frames` : 'No full-size frames yet'}</span>
        {frames.length > 0 && (
          <button
            type='button'
            className={`${styles.button} ${styles.danger}`}
            onClick={() => onChange({ frames: undefined })}
          >
            Remove frames
          </button>
        )}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {strip && <img className={styles.stripPreview} src={strip} alt='The strip’s first frame' />}
    </div>
  )
}
