'use client'

import { DrawerScroller } from 'components/Drawer/Drawer'
import { Icon } from 'components/Icon/Icon'
import { useEditor } from 'features/editor/context'
import { KeyboardEvent, useContext, useEffect, useEffectEvent, useRef, useState } from 'react'
import styles from './FilmStrip.module.css'

interface Props {
  // Every frame of the clip stacked top to bottom in one low-res image
  strip: string
  // Each frame at full size, in order. Optional: without them the strip is shown
  frames: string[]
  // What the clip shows, for screen readers
  label: string
}

// Ported from the film-strip experiment
const ASPECT = 16 / 9

// How many 16:9 frames a strip of this size holds, stacked top to bottom
export const getFrameCount = (width: number, height: number) =>
  Math.round(height / (width / ASPECT))
// How long scrolling has to rest before the full-size frame is loaded
const HIRES_DELAY = 200
// Pixels of scroll, or of a finger's drag, per frame
const SCROLL_STEP = 30

// Frames moved by each key, once it's playing
const KEYS: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
  PageDown: 10,
  PageUp: -10
}

// Plays through a clip a frame at a time. Once clicked or tapped, scrolling
// over it, with a wheel, trackpad or finger, moves through the frames instead
// of the page, until the first or last frame, where the page takes over
// again; the arrow keys step through it too. It stops once it's mostly out
// of view, on Esc, or with another click, so it never catches the page
// unasked. The low-res strip draws instantly while scrolling; the full-size
// frame is swapped in once it stops. The editor scrolls past it as normal
export const FilmStrip = ({ strip, frames, label }: Props) => {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isActive, setIsActive] = useState(false)
  const scroller = useContext(DrawerScroller)
  const { isEditing } = useEditor()
  const stripRef = useRef<HTMLImageElement | null>(null)
  const hires = useRef(new Map<string, Promise<HTMLImageElement | null>>())
  const [count, setCount] = useState(0)
  const [index, setIndex] = useState(0)

  // Fits a 16:9 frame over the canvas, cropping any overflow. A strip frame
  // is drawn from its slice of the strip
  const draw = (image: HTMLImageElement, slice?: { y: number; height: number }) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { width, height } = canvas
    const w = Math.max(width, height * ASPECT)
    const h = w / ASPECT
    const x = (width - w) / 2
    const y = (height - h) / 2
    if (slice) ctx.drawImage(image, 0, slice.y, image.width, slice.height, x, y, w, h)
    else ctx.drawImage(image, x, y, w, h)
  }

  const drawStrip = useEffectEvent(() => {
    const image = stripRef.current
    if (!image || !count) return
    const height = image.height / count
    draw(image, { y: height * index, height })
  })

  // Missing full-size frames are fine: the strip stays on screen
  const loadHires = useEffectEvent((): Promise<HTMLImageElement | null> => {
    const src = frames[index]
    if (!src) return Promise.resolve(null)
    const cache = hires.current
    if (!cache.has(src)) {
      const image = new Image()
      image.src = src
      // Kept as given, as the image's own src is made absolute
      image.dataset.frame = src
      cache.set(src, image.decode().then(() => image, () => null))
    }
    return cache.get(src)!
  })

  // Only if it's still the frame on screen once it has loaded
  const drawHires = useEffectEvent((image: HTMLImageElement | null) => {
    if (image && image.dataset.frame === frames[index]) draw(image)
  })

  // The strip, and how many frames it holds, worked out from its shape
  useEffect(() => {
    const image = new Image()
    image.onload = () => {
      stripRef.current = image
      setCount(getFrameCount(image.width, image.height))
    }
    image.src = strip
    return () => {
      image.onload = null
    }
  }, [strip])

  // Draws the strip's frame at once, then the full-size one after a pause
  useEffect(() => {
    drawStrip()
    const timer = setTimeout(() => loadHires().then(drawHires), HIRES_DELAY)
    return () => clearTimeout(timer)
  }, [index, count, frames])

  // Sharp at any size and pixel density
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(() => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.imageSmoothingQuality = 'high'
      drawStrip()
      loadHires().then(drawHires)
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  const goTo = (i: number) => setIndex(Math.max(0, Math.min(count - 1, i)))

  // Takes a scroll of so many pixels as frames, and says whether it did. Not
  // until it's been clicked, or at the first or last frame going that way
  const total = useRef(0)
  const scrub = useEffectEvent((pixels: number) => {
    const forward = pixels > 0
    if (!isActive || isEditing || count < 2) return false
    if (forward ? index >= count - 1 : index <= 0) return false

    // Changing direction starts afresh, so the first step back is a full one
    if (Math.sign(total.current) !== Math.sign(pixels)) total.current = 0
    total.current += pixels
    const steps = Math.trunc(total.current / SCROLL_STEP)
    if (steps) {
      total.current -= steps * SCROLL_STEP
      goTo(index + steps)
    }
    return true
  })

  // Stops once it's mostly scrolled out of view
  useEffect(() => {
    const frame = frameRef.current
    if (!frame || !isActive) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.5) setIsActive(false)
      },
      { root: scroller, threshold: 0.5 }
    )
    observer.observe(frame)
    return () => observer.disconnect()
  }, [isActive, scroller])

  // Brought fully into view to play, if it's partly off the edge
  const toggle = () => {
    const frame = frameRef.current
    if (!isActive && frame) {
      const view = scroller?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight }
      const { top, bottom } = frame.getBoundingClientRect()
      if (top < view.top || bottom > view.bottom) {
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
        frame.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
      }
    }
    setIsActive(!isActive)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isActive) return
    if (e.key === 'Escape') setIsActive(false)
    else if (e.key === 'Home') goTo(0)
    else if (e.key === 'End') goTo(count - 1)
    else if (e.key in KEYS) goTo(index + KEYS[e.key])
    else return
    e.preventDefault()
  }

  // Not passive, so they can keep the page still while they scrub
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    let touchY: number | null = null

    const handleWheel = (e: WheelEvent) => {
      // In lines or pages on some mice, rather than pixels
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1
      if (scrub(e.deltaY * scale)) e.preventDefault()
    }
    const handleTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY
    }
    // Once the page has started scrolling under a finger it can't be stopped,
    // so reaching the end hands that swipe to the page for good
    const handleTouchMove = (e: TouchEvent) => {
      if (touchY === null || !e.cancelable) return
      const y = e.touches[0].clientY
      if (scrub(touchY - y)) e.preventDefault()
      touchY = y
    }

    frame.addEventListener('wheel', handleWheel, { passive: false })
    frame.addEventListener('touchstart', handleTouchStart, { passive: true })
    frame.addEventListener('touchmove', handleTouchMove, { passive: false })
    return () => {
      frame.removeEventListener('wheel', handleWheel)
      frame.removeEventListener('touchstart', handleTouchStart)
      frame.removeEventListener('touchmove', handleTouchMove)
    }
  }, [])

  return (
    // Runs edge to edge in a wide section
    <figure className={styles.filmStrip} data-animate='rise' data-bleed>
      <div ref={frameRef} className={styles.frame} data-active={isActive || undefined}>
        <canvas ref={canvasRef} className={styles.canvas} role='img' aria-label={label} />
        <div className={styles.dots} aria-hidden='true' />
        {!isEditing && count > 1 && (
          <button
            type='button'
            className={styles.start}
            aria-label={`Play ${label} by scrolling, or with the arrow keys`}
            aria-pressed={isActive}
            onClick={toggle}
            onKeyDown={handleKeyDown}
          >
            {!isActive && (
              <span className={styles.prompt} aria-hidden='true'>
                <Icon name='play' />
                <span className={styles.mouse}>Click, then scroll</span>
                <span className={styles.touch}>Tap, then swipe</span>
              </span>
            )}
          </button>
        )}
      </div>
      {/* Which frame is showing */}
      <figcaption className={styles.count} aria-hidden='true'>
        {count ? `${index + 1} / ${count}` : '…'}
      </figcaption>
    </figure>
  )
}
