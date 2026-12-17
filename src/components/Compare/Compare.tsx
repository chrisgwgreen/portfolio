'use client'

import { CSSProperties, useId, useState } from 'react'
import { CompareImage } from 'types'
import styles from './Compare.module.css'

interface Props {
  before: CompareImage
  after: CompareImage
  // What the images are of, for the slider's name
  label: string
  // The tallest it shows, in pixels, centred. Left out, it fills the column's width
  maxHeight?: number
}

// Two images of the same view, one over the other. A native range slider
// across the whole image sets how much of the first shows, so dragging,
// tapping, the arrow keys and screen readers all work without extra code
export const Compare = ({ before, after, label, maxHeight }: Props) => {
  const [position, setPosition] = useState(50)
  const id = useId()
  const beforeLabel = before.label || 'Before'
  const afterLabel = after.label || 'After'

  return (
    <figure
      className={`${styles.compare} ${maxHeight ? styles.capped : ''}`}
      style={{ '--position': `${position}%`, '--max-height': maxHeight && `${maxHeight}px` } as CSSProperties}
      data-animate='rise'
    >
      {/* The second image sets the size; the first is laid over it and cut off at the slider */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.after} src={after.src} alt='' />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.before} src={before.src} alt='' />
      <span className={`${styles.label} ${styles.beforeLabel}`} aria-hidden='true'>
        {beforeLabel}
      </span>
      <span className={`${styles.label} ${styles.afterLabel}`} aria-hidden='true'>
        {afterLabel}
      </span>
      <span className={styles.divider} aria-hidden='true' />
      <label className='visually-hidden' htmlFor={id}>
        {`${label}: compare ${beforeLabel} and ${afterLabel}`}
      </label>
      <input
        id={id}
        className={styles.range}
        type='range'
        min={0}
        max={100}
        value={position}
        aria-valuetext={`${position}% ${beforeLabel}, ${100 - position}% ${afterLabel}`}
        onChange={e => setPosition(Number(e.target.value))}
      />
    </figure>
  )
}
