'use client'

import { Lightbox } from 'components/Lightbox/Lightbox'
import { useState } from 'react'
import { Media } from 'types'
import styles from './ParallaxLayers.module.css'

interface Props {
  // Back to front, all the same size
  layers: Media[]
  // What the scene shows, for the lightbox's name
  label: string
}

// The lightbox only needs their shape, as they're all the same size
const SIZE = 1000

// Where a layer sits in the scene, as its caption unless it has its own
const getCaption = (index: number, count: number) => {
  const position = index === 0 ? ', at the back' : index === count - 1 ? ', at the front' : ''
  return `Layer ${index + 1}${position}`
}

// Each of a parallax scene's layers on its own, as tiles, back to front, to
// show what makes up the effect. Clear parts show as a checkerboard
export const ParallaxLayers = ({ layers, label }: Props) => {
  const [first] = layers
  // Their shape, from the first one once it loads, if it wasn't stored
  const [ratio, setRatio] = useState(
    first?.width && first.height ? first.width / first.height : 2
  )
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  const photos = layers.map(({ src, description }, index) => ({
    src,
    width: Math.round(SIZE * ratio),
    height: SIZE,
    description: description || getCaption(index, layers.length)
  }))

  return (
    // Wider than the copy, across the section
    <div className={styles.layers} data-wide>
      <ol className={styles.tiles} aria-label={`${label}: the layers, back to front`}>
        {photos.map((photo, index) => (
          <li key={photo.src} className={styles.tile} data-animate='rise'>
            <button
              type='button'
              className={styles.button}
              style={{ aspectRatio: ratio }}
              aria-label={`Enlarge ${photo.description}`}
              onClick={() => {
                setLightboxIndex(index)
                setIsLightboxOpen(true)
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt=''
                loading='lazy'
                onLoad={
                  index === 0
                    ? e => {
                        const { naturalWidth, naturalHeight } = e.currentTarget
                        if (naturalHeight) setRatio(naturalWidth / naturalHeight)
                      }
                    : undefined
                }
              />
            </button>
            <span className={styles.caption}>{photo.description}</span>
          </li>
        ))}
      </ol>
      <Lightbox
        photos={photos}
        index={lightboxIndex}
        isOpen={isLightboxOpen}
        label={`${label}: the layers`}
        onIndexChange={setLightboxIndex}
        onClose={() => setIsLightboxOpen(false)}
        isCheckered
      />
    </div>
  )
}
