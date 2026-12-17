'use client'

import { Icon } from 'components/Icon/Icon'
import Image from 'next/image'
import { useAllowsMotion } from 'hooks/useSlideshow'
import { CSSProperties, useEffect, useRef, useState } from 'react'
import { Media } from 'types'
import styles from './Carousel.module.css'

interface Props {
  images: Media[]
  // What the images are of, for the carousel's name
  label: string
  // The tallest the slides show, in pixels. Left out, they're 16:10 across the column
  maxHeight?: number
  // With a max height, fills the width at exactly that height, cropped around the centre
  crop?: boolean
  // Moves on to the next image every few seconds, back to the first after the last
  autoplay?: boolean
}

// How long each image shows while playing
const INTERVAL = 5000

type Direction = 'previous' | 'next'

// Images to step through one at a time. The track is a native scroller that
// snaps to each image, so swiping, trackpads and keys all work; the buttons and
// dots only start a scroll, and the state follows wherever the scroll settles
export const Carousel = ({ images, label, maxHeight, crop = false, autoplay = false }: Props) => {
  const track = useRef<HTMLDivElement>(null)
  const buttons = useRef<Record<Direction, HTMLButtonElement | null>>({ previous: null, next: null })
  // The slide a button or dot is scrolling to, so quick clicks build on it
  const pending = useRef<number | null>(null)
  const lastSettled = useRef(0)
  // The control that had focus, in case it's disabled on reaching an end
  const focused = useRef<Direction | null>(null)
  // The dot to highlight, which follows the scroll as it happens
  const [current, setCurrent] = useState(0)
  // Where the scroll last came to rest, for the buttons
  const [settled, setSettled] = useState(0)
  const [status, setStatus] = useState('')
  const count = images.length

  // Playing waits while the visitor is looking at or using the images, or they're off screen
  const canMove = useAllowsMotion()
  const [isPaused, setIsPaused] = useState(false)
  const [isHeld, setIsHeld] = useState(false)
  const [isOnScreen, setIsOnScreen] = useState(false)
  const canPlay = autoplay && count > 1 && canMove
  const isPlaying = canPlay && !isPaused && !isHeld && isOnScreen

  const slides = () => [...(track.current?.children ?? [])] as HTMLElement[]

  // The slide nearest the middle of the track
  const nearest = () => {
    const row = track.current
    if (!row) return 0
    const middle = row.scrollLeft + row.clientWidth / 2
    let best = 0
    slides().forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle)
      const bestSlide = slides()[best]
      if (distance < Math.abs(bestSlide.offsetLeft + bestSlide.offsetWidth / 2 - middle)) best = index
    })
    return best
  }

  const goTo = (index: number) => {
    const row = track.current
    const slide = slides()[index]
    if (!row || !slide) return

    const left = slide.offsetLeft + slide.offsetWidth / 2 - row.clientWidth / 2
    setCurrent(index)
    // Already there, so no scroll will start or settle
    if (Math.abs(left - row.scrollLeft) < 1) {
      pending.current = null
      return
    }
    pending.current = index
    // Smooth or instant, from the track's CSS, depending on the visitor's motion setting
    row.scrollTo({ left })
  }

  const step = (direction: Direction) => {
    const from = pending.current ?? nearest()
    goTo(Math.min(Math.max(from + (direction === 'next' ? 1 : -1), 0), count - 1))
  }

  useEffect(() => {
    const row = track.current
    if (!row) return

    let frame = 0
    let debounce = 0
    const hasScrollEnd = 'onscrollend' in window

    const settle = () => {
      const index = nearest()
      // A scroll to another slide is still on its way
      if (pending.current !== null && index !== pending.current) return
      pending.current = null
      setCurrent(index)
      setSettled(index)
      if (index !== lastSettled.current) {
        lastSettled.current = index
        setStatus(`Image ${index + 1} of ${row.children.length}`)
      }
    }

    // Moves the dot along live, but leaves scrolls the buttons started alone
    const handleScroll = () => {
      if (pending.current === null && !frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          setCurrent(nearest())
        })
      }
      // Where scrollend isn't supported, settles once the scrolling stops for a moment
      if (!hasScrollEnd) {
        clearTimeout(debounce)
        debounce = window.setTimeout(settle, 150)
      }
    }

    // A swipe or wheel takes over from a button's scroll
    const handleTakeOver = () => {
      pending.current = null
    }

    row.addEventListener('scroll', handleScroll, { passive: true })
    row.addEventListener('scrollend', settle)
    row.addEventListener('pointerdown', handleTakeOver)
    row.addEventListener('wheel', handleTakeOver, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(debounce)
      row.removeEventListener('scroll', handleScroll)
      row.removeEventListener('scrollend', settle)
      row.removeEventListener('pointerdown', handleTakeOver)
      row.removeEventListener('wheel', handleTakeOver)
    }
    // nearest() only reads the DOM, so the listeners don't need renewing with each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A button that's disabled at an end drops focus, so pass it to the other one
  useEffect(() => {
    const atStart = settled === 0
    const atEnd = settled === count - 1
    const direction = focused.current
    if (!direction) return
    // Browsers drop the focus from a disabled button now or a moment later
    const active = document.activeElement
    const isLost = !active || active === document.body || active === buttons.current[direction]
    if (!isLost) return
    if (direction === 'previous' && atStart) buttons.current.next?.focus()
    if (direction === 'next' && atEnd) buttons.current.previous?.focus()
  }, [settled, count])

  useEffect(() => {
    const row = track.current
    if (!canPlay || !row) return

    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting))
    observer.observe(row)
    return () => observer.disconnect()
  }, [canPlay])

  // Counts from wherever the scroll last settled, so moving by hand restarts the wait
  useEffect(() => {
    if (!isPlaying) return

    const timer = setTimeout(() => goTo((settled + 1) % count), INTERVAL)
    return () => clearTimeout(timer)
    // goTo() only reads refs and the DOM
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, settled, count])

  if (count === 0) return null

  const control = (direction: Direction) => (
    <button
      ref={element => {
        buttons.current[direction] = element
      }}
      type='button'
      className={styles.control}
      data-direction={direction}
      aria-label={direction === 'next' ? 'Next image' : 'Previous image'}
      disabled={direction === 'next' ? settled === count - 1 : settled === 0}
      onClick={() => step(direction)}
      onFocus={() => {
        focused.current = direction
      }}
      // Leaving for somewhere else, rather than being disabled
      onBlur={e => {
        if (e.relatedTarget) focused.current = null
      }}
    >
      <Icon name={direction} />
    </button>
  )

  return (
    <div
      className={styles.carousel}
      role='region'
      aria-roledescription='carousel'
      aria-label={label}
      data-animate='rise'
    >
      <div
        className={`${styles.frame} ${maxHeight && crop ? styles.cropped : ''}`}
        style={maxHeight ? ({ '--max-height': `${maxHeight}px` } as CSSProperties) : undefined}
        onPointerEnter={() => setIsHeld(true)}
        onPointerLeave={() => setIsHeld(false)}
        onFocus={() => setIsHeld(true)}
        onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsHeld(false)
        }}
      >
        {count > 1 && (
          // Before the track, so they're reached first by keyboard
          <div className={styles.controls}>
            {control('previous')}
            {control('next')}
          </div>
        )}
        <div ref={track} className={styles.track} tabIndex={0} role='group' aria-label='Images'>
          {images.map(({ src, description }, index) => (
            <figure
              key={src}
              className={styles.slide}
              role='group'
              aria-roledescription='slide'
              aria-label={`${index + 1} of ${count}`}
            >
              <div className={styles.picture}>
                <Image
                  className={styles.image}
                  src={src}
                  alt=''
                  fill
                  sizes='(min-width: 48rem) 60vw, 100vw'
                />
              </div>
              {description && <figcaption className={styles.caption}>{description}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
      {count > 1 && (
        <div className={styles.markers}>
          {/* Anything that moves on its own for more than a few seconds needs a way to stop it */}
          {canPlay && (
            <button
              type='button'
              className={styles.toggle}
              aria-label={isPaused ? 'Play the images' : 'Pause the images'}
              onClick={() => setIsPaused(paused => !paused)}
            >
              <Icon name={isPaused ? 'play' : 'pause'} />
            </button>
          )}
          <div className={styles.dots} role='group' aria-label='Choose an image'>
            {images.map(({ src }, index) => (
              <button
                key={src}
                type='button'
                className={styles.marker}
                aria-label={`Go to image ${index + 1}`}
                aria-current={index === current ? 'true' : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        </div>
      )}
      {/* Quiet while playing, so the changes aren't read out every few seconds */}
      <p className='visually-hidden' role='status' aria-live={isPlaying ? 'off' : 'polite'}>
        {status}
      </p>
    </div>
  )
}
