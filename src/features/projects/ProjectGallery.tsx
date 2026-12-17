'use client'

import { animated, useSpring } from '@react-spring/web'
import { Lightbox } from 'components/Lightbox/Lightbox'
import { Spinner } from 'components/Spinner/Spinner'
import { ScrollTrigger } from 'lib/gsap'
import { CSSProperties, useEffect, useState } from 'react'
import Gallery, { PhotoProps, RenderImageProps } from 'react-photo-gallery'
import { Media } from 'types'
import styles from './ProjectGallery.module.css'

interface Props {
  media: Media[]
  title: string
  // Caps each image's height, in pixels, and centres them, rather than
  // filling the width in justified rows
  maxHeight?: number
  // With a max height, each image fills the width at exactly that height,
  // cropped around its centre
  crop?: boolean
}

// A photo with its caption for the lightbox
type Photo = PhotoProps<{ description?: string }>

// Each photo is a button that opens it in the lightbox. The gallery calls this
// as a function rather than rendering it, so the key it passes has to be applied here
const GalleryImage = (props: RenderImageProps & { key?: string }) => {
  const { key, photo, margin, index, onClick } = props
  const { description } = photo as Photo

  return (
    <button
      key={key}
      type='button'
      className={styles.photo}
      style={{ margin }}
      aria-label={`Enlarge image ${index + 1}${description ? `: ${description}` : ''}`}
      onClick={e => onClick?.(e, { ...photo, index })}
    >
      {/* The gallery lays photos out at fractional sizes, which next/image would round */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={photo.width} height={photo.height} alt='' />
    </button>
  )
}

const loadImage = (image: Media) =>
  new Promise<Photo>(resolve => {
    const img = new window.Image()

    img.onload = () =>
      resolve({ src: img.src, width: img.width, height: img.height, description: image.description })
    img.src = image.src
  })

export const ProjectGallery = ({ media, title, maxHeight, crop = false }: Props) => {
  const [photos, setPhotos] = useState<Photo[] | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  const spring = useSpring({
    opacity: photos && photos.length > 0 ? 1 : 0
  })

  useEffect(() => {
    Promise.all(media.map(loadImage)).then(setPhotos)
  }, [media])

  // The gallery pushes the sections below it down once it lays out, so the
  // scroll animations need to measure again
  useEffect(() => {
    if (photos) ScrollTrigger.refresh()
  }, [photos])

  return (
    <>
      {!photos && (
        <div className={styles.loading}>
          <Spinner />
        </div>
      )}
      <animated.div className={styles.gallery} style={spring}>
        {/* React 19 ignores the library's defaultProps, so pass its defaults explicitly */}
        {photos && maxHeight ? (
          <div className={`${styles.capped} ${crop ? styles.cropped : ''}`} style={{ '--max-height': `${maxHeight}px` } as CSSProperties}>
            {photos.map((photo, index) => (
              <button
                key={photo.src}
                type='button'
                className={styles.photo}
                aria-label={`Enlarge image ${index + 1}${photo.description ? `: ${photo.description}` : ''}`}
                onClick={() => {
                  setLightboxIndex(index)
                  setIsLightboxOpen(true)
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} width={photo.width} height={photo.height} alt='' />
              </button>
            ))}
          </div>
        ) : photos && (
          <Gallery
            photos={photos}
            margin={10}
            direction='row'
            targetRowHeight={320}
            renderImage={GalleryImage}
            onClick={(_, { index }) => {
              setLightboxIndex(index)
              setIsLightboxOpen(true)
            }}
          />
        )}
      </animated.div>
      {photos && (
        <Lightbox
          photos={photos}
          index={lightboxIndex}
          isOpen={isLightboxOpen}
          label={title}
          onIndexChange={setLightboxIndex}
          onClose={() => setIsLightboxOpen(false)}
        />
      )}
    </>
  )
}
