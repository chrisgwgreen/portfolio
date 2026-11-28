'use client'

import { AnimatedTitle } from 'components/AnimatedTitle/AnimatedTitle'
import { Footer } from 'components/Footer/Footer'
import { Lightbox } from 'components/Lightbox/Lightbox'
import { Spinner } from 'components/Spinner/Spinner'
import { VideoModal } from 'components/VideoModal/VideoModal'
import { Wave } from 'components/Wave/Wave'
import { parseYouTubeUrl } from 'lib/youtube'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import Gallery, { PhotoProps, RenderImageProps } from 'react-photo-gallery'
import { animated, useSpring } from '@react-spring/web'
import { Media, Project } from 'types'
import styles from './SelectedProject.module.css'

interface Props {
  selectedProject: Project
}

// How long each hero image shows before fading to the next, in ms
const HERO_INTERVAL = 6000

// Each photo is a button that opens it in the lightbox. The gallery calls this
// as a function rather than rendering it, so the key it passes has to be applied here
const GalleryImage = (props: RenderImageProps & { key?: string }) => {
  const { key, photo, margin, index, onClick } = props

  return (
    <button
      key={key}
      type='button'
      className={styles.photo}
      style={{ margin }}
      aria-label={`Enlarge image ${index + 1}`}
      onClick={e => onClick?.(e, { ...photo, index })}
    >
      {/* The gallery lays photos out at fractional sizes, which next/image would round */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={photo.width} height={photo.height} alt='' />
    </button>
  )
}

export const SelectedProject = (props: Props) => {
  const {
    selectedProject: { title, copy, media, link }
  } = props

  const [photos, setPhotos] = useState<PhotoProps[] | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  // Drops hero images that fail to load, leaving the placeholder rather than a broken image
  const [failedHeroSrcs, setFailedHeroSrcs] = useState<string[]>([])
  const [heroIndex, setHeroIndex] = useState(0)
  const [isVideoOpen, setIsVideoOpen] = useState(false)

  // A YouTube link plays in a modal rather than sending the visitor away
  const video = link ? parseYouTubeUrl(link) : null

  const spring = useSpring({
    opacity: photos && photos.length > 0 ? 1 : 0
  })

  useEffect(() => {
    const loadImage = async (image: Media) => {
      return new Promise((resolve, reject) => {
        var img = new window.Image()

        img.onload = function () {
          resolve({
            src: img.src,
            width: img.width,
            height: img.height
          })
        }

        img.src = image.src
      })
    }

    Promise.all(media.map(image => loadImage(image))).then(photos => {
      setPhotos(photos as PhotoProps[])
    })
  }, [media])

  const heroes = media.filter(({ src }) => !failedHeroSrcs.includes(src))
  const activeHero = heroIndex % Math.max(heroes.length, 1)

  // Cycle through the project's images, unless the visitor prefers less motion
  useEffect(() => {
    if (heroes.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = setInterval(() => setHeroIndex(i => i + 1), HERO_INTERVAL)

    return () => clearInterval(timer)
  }, [heroes.length])

  return (
    <>
      {media.length > 0 && (
        <div className={styles.hero}>
          {/* Stacked, with the active one faded in over the rest. The first is
              the first thing a project page shows, so it loads first */}
          {heroes.map(({ src }, index) => (
            <Image
              key={src}
              className={styles.heroImage}
              data-active={index === activeHero}
              src={src}
              alt=''
              fill
              sizes='100vw'
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              onError={() => setFailedHeroSrcs(srcs => [...srcs, src])}
            />
          ))}
          <div className={styles.heroDots} />
          <Wave />
        </div>
      )}
      <div className={styles.project}>
        <div className={styles.content}>
          <AnimatedTitle title={title} />
          <p className={styles.copy}>{copy}</p>
        </div>
        {!photos && (
          <div className={styles.loading}>
            <Spinner />
          </div>
        )}
        <animated.div className={styles.gallery} style={spring}>
          {/* React 19 ignores the library's defaultProps, so pass its defaults explicitly */}
          {photos && (
            <Gallery
              photos={photos}
              margin={10}
              direction='row'
              targetRowHeight={300}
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
        {video ? (
          <>
            <button
              type='button'
              className={styles.link}
              onClick={() => setIsVideoOpen(true)}
            >
              WATCH VIDEO
            </button>
            <VideoModal
              video={video}
              isOpen={isVideoOpen}
              label={title}
              onClose={() => setIsVideoOpen(false)}
            />
          </>
        ) : link && (
          <a
            className={styles.link}
            href={link}
            target='_blank'
            rel='noreferrer'
          >
            LINK
          </a>
        )}
      </div>
      <Footer />
    </>
  )
}
