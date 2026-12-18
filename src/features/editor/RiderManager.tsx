'use client'

import { ChangeEvent, useState } from 'react'
import { ProjectSection, Rider } from 'types'
import { useEditor } from './context'
import styles from './tools.module.css'

interface Props {
  rider?: Rider
  // The Storage folder to upload to
  folder: string
  onChange: (fields: Partial<ProjectSection>) => unknown
}

const PARTS: { part: keyof Rider; name: string }[] = [
  { part: 'body', name: 'body' },
  { part: 'wheel', name: 'wheel' },
  { part: 'shadow', name: 'shadow' }
]

// A parallax ride's bike: its body, one wheel used for both, and its shadow. Editor only
export const RiderManager = ({ rider = {}, folder, onChange }: Props) => {
  const { api } = useEditor()
  const [uploading, setUploading] = useState<keyof Rider | null>(null)

  const handleUpload = (part: keyof Rider) => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!api || !file) return

    setUploading(part)
    try {
      await onChange({ rider: { ...rider, [part]: await api.upload(file, `${folder}/rider`) } })
    } finally {
      setUploading(null)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>The bike</p>
      <div className={styles.row}>
        {PARTS.map(({ part, name }) => {
          const action = `${rider[part] ? 'Replace' : 'Upload'} the bike’s ${name}`
          return (
            <span key={part} className={styles.upload}>
              <span className={styles.button} aria-hidden='true'>
                {uploading === part ? 'Uploading…' : `${rider[part] ? 'Replace' : 'Upload'} ${name}`}
              </span>
              <input
                type='file'
                accept='image/*'
                aria-label={action}
                title={action}
                disabled={uploading !== null}
                onChange={handleUpload(part)}
              />
            </span>
          )
        })}
        {rider.body && (
          <button
            type='button'
            className={`${styles.button} ${styles.danger}`}
            onClick={() => onChange({ rider: undefined })}
          >
            Remove bike
          </button>
        )}
      </div>
    </div>
  )
}
