'use client'

import { ChangeEvent, useState } from 'react'
import { ClientLogo } from 'types'
import { useEditor, useSiteSection } from './context'
import { getImageSize } from './imageSize'
import styles from './tools.module.css'

// Adds, removes and reorders the client logos. Editor only
const LogosEditor = () => {
  const [clients, save] = useSiteSection('clients')
  const { api } = useEditor()
  const [isUploading, setIsUploading] = useState(false)
  const { logos } = clients

  const saveLogos = (next: ClientLogo[]) => save({ logos: next })

  const move = (index: number, by: number) => {
    const next = [...logos]
    const [logo] = next.splice(index, 1)
    next.splice(index + by, 0, logo)
    saveLogos(next)
  }

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!api || files.length === 0) return

    setIsUploading(true)
    try {
      const added = await Promise.all(
        files.map(async file => ({
          // Named after the file to start with; rename in the list below
          name: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          src: await api.upload(file, 'logos'),
          ...(await getImageSize(file))
        }))
      )
      await saveLogos([...logos, ...added])
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className={styles.panel}>
      <p className={styles.title}>Logos</p>
      <ul className={styles.thumbs}>
        {logos.map((logo, index) => (
          <li key={logo.src} className={styles.thumb}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo.src} alt='' />
            <label className={styles.field}>
              <span className='visually-hidden'>Name</span>
              <input
                defaultValue={logo.name}
                onBlur={e => {
                  const name = e.target.value.trim()
                  if (name && name !== logo.name) {
                    saveLogos(logos.map((item, i) => (i === index ? { ...item, name } : item)))
                  }
                }}
              />
            </label>
            <div className={styles.thumbTools}>
              <button type='button' className={styles.button} aria-label={`Move ${logo.name} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                ←
              </button>
              <button type='button' className={styles.button} aria-label={`Move ${logo.name} later`} disabled={index === logos.length - 1} onClick={() => move(index, 1)}>
                →
              </button>
              <button
                type='button'
                className={`${styles.button} ${styles.danger}`}
                onClick={() => saveLogos(logos.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <span className={styles.upload}>
        <span className={styles.button} aria-hidden='true'>
          {isUploading ? 'Uploading…' : 'Add logos'}
        </span>
        <input
          type='file'
          accept='image/svg+xml,image/png,image/webp,image/jpeg'
          multiple
          aria-label='Add logos'
          title='Add logos'
          disabled={isUploading}
          onChange={handleUpload}
        />
      </span>
    </div>
  )
}

export default LogosEditor
