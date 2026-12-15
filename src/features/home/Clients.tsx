import Image from 'next/image'
import { CSSProperties } from 'react'
import { CLIENTS } from './content'
import styles from './Clients.module.css'

// The area each logo covers, in rem². Sizing by area rather than height stops
// wide wordmarks dwarfing square marks
const LOGO_AREA = 12
const MAX_HEIGHT = 2.75

const getHeight = (width: number, height: number) =>
  Math.min(Math.sqrt(LOGO_AREA / (width / height)), MAX_HEIGHT)

export const Clients = () => (
  <section className={styles.clients} aria-labelledby='clients-heading'>
    <h2 id='clients-heading' className={styles.heading} data-animate='rise'>
      {CLIENTS.heading}
    </h2>
    <ul className={styles.logos}>
      {CLIENTS.logos.map(({ name, src, width, height }) => (
        <li key={name} data-animate='rise'>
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
