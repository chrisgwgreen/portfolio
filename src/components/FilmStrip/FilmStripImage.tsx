'use client'

import { useState } from 'react'
import { getFrameCount } from './FilmStrip'
import styles from './FilmStripImage.module.css'

interface Props {
  // Every frame of the clip stacked top to bottom in one low-res image
  strip: string
}

// The strip a film strip plays from, to show how it's made: its first few
// frames, fading out, as the whole thing is far too long to show
export const FilmStripImage = ({ strip }: Props) => {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const count = size && getFrameCount(size.width, size.height)

  return (
    <figure className={styles.strip} data-wide>
      <div className={styles.clip} data-animate='rise'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={strip}
          alt=''
          loading='lazy'
          onLoad={e => {
            const { naturalWidth: width, naturalHeight: height } = e.currentTarget
            setSize({ width, height })
          }}
        />
      </div>
      <figcaption className={styles.caption} data-animate='rise'>
        {size && count ? (
          <>
            The strip it plays from, clipped: all {count} frames in one{' '}
            {/* Kept on one line */}
            {`${size.width.toLocaleString('en-GB')}\u00a0×\u00a0${size.height.toLocaleString('en-GB')}px`}{' '}
            image. It loads once, so scrolling never waits for a frame, and each full-size
            frame is swapped in once scrolling stops.
          </>
        ) : (
          'The strip it plays from, clipped: every frame in one image.'
        )}
      </figcaption>
    </figure>
  )
}
