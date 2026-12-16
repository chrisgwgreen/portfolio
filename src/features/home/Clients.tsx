'use client'

import { Editable } from 'features/editor/Editable'
import { useEditor, useSiteSection } from 'features/editor/context'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { CSSProperties } from 'react'
import styles from './Clients.module.css'

// The area each logo covers, in rem². Sizing by area rather than height stops
// wide wordmarks dwarfing square marks
const LOGO_AREA = 12
const MAX_HEIGHT = 2.75

const getHeight = (width: number, height: number) =>
  Math.min(Math.sqrt(LOGO_AREA / (width / height)), MAX_HEIGHT)

// Only downloaded while editing
const LogosEditor = dynamic(() => import('features/editor/LogosEditor'), { ssr: false })

export const Clients = () => {
  const [clients, save] = useSiteSection('clients')
  const { isEditing } = useEditor()

  return (
    <section className={styles.clients} aria-labelledby='clients-heading'>
      <Editable
        as='h2'
        id='clients-heading'
        className={styles.heading}
        data-animate='rise'
        label='Logos heading'
        value={clients.heading}
        onSave={heading => save({ heading })}
      />
      {isEditing && <LogosEditor />}
      <ul className={styles.logos}>
        {clients.logos.map(({ name, src, width, height }) => (
          <li key={src} data-animate='rise'>
            <Image
              className={styles.logo}
              src={src}
              alt={name}
              width={width}
              height={height}
              style={
                { '--logo-height': `${getHeight(width, height)}rem` } as CSSProperties
              }
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
