'use client'

import { cx } from 'lib/cx'
import { useEffect, useRef, useState } from 'react'
import { useGestureEvent, useGestures } from 'react-window-gestures'
import type { ModelScene, UpAxis } from './scene'
import styles from './ModelViewer.module.css'

interface Props {
  // An .stl, .glb or .gltf file
  url: string
  // What the model is, for the frame's accessible name
  label: string
  upAxis?: UpAxis
}

type Status = 'waiting' | 'loading' | 'ready' | 'error'

// How far each rotate button turns the view, in degrees
const STEP = 30

// An interactive 3D model. It loads as it nears the screen and turns slowly on
// its own, but leaves dragging and scrolling to the page until the visitor
// chooses to explore it, so it never traps the scroll
export const ModelViewer = ({ url, label, upAxis = 'y' }: Props) => {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null)
  const [status, setStatus] = useState<Status>('waiting')
  const [isActive, setIsActive] = useState(false)
  const [isWireframe, setIsWireframe] = useState(false)
  const model = useRef<ModelScene | null>(null)
  // Where a gesture holding the model last was, as screen fractions
  const held = useRef<{ x: number; y: number } | null>(null)
  const { enabled: hasGestures } = useGestures()

  // With gestures on, a fist closed on the model holds it, like a mouse
  // button, and turns it as the hand moves. Its click also opens the model
  // to explore, so it's one movement. The OK sign's grab turns it too while
  // exploring, rather than scrolling the page, as the frame claims it
  useGestureEvent(e => {
    const isOnModel = (x: number, y: number) => {
      const target = document.elementFromPoint(x * innerWidth, y * innerHeight)
      return !!target && !!frame?.contains(target)
    }

    switch (e.t) {
      case 'down':
        held.current = isOnModel(e.x, e.y) ? { x: e.x, y: e.y } : null
        break
      case 'drag':
        if (held.current) {
          model.current?.orbit(e.x - held.current.x, e.y - held.current.y)
          held.current = { x: e.x, y: e.y }
        }
        break
      case 'scroll_start':
        held.current = isActive && isOnModel(e.x, e.y) ? { x: e.x, y: e.y } : null
        break
      case 'scroll':
        if (held.current) model.current?.orbit(e.dx, e.dy)
        break
      case 'up':
      case 'cancel':
      case 'scroll_end':
        held.current = null
    }
  })

  useEffect(() => {
    if (!frame) return

    let isCancelled = false

    const start = async () => {
      setStatus('loading')
      try {
        const { createModelScene } = await import('./scene')
        const created = await createModelScene(frame, {
          url,
          upAxis,
          autoRotate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        })
        if (isCancelled) return created.dispose()
        model.current = created
        setStatus('ready')
      } catch {
        if (!isCancelled) setStatus('error')
      }
    }

    // Starts a little before it scrolls into view
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        nearby.disconnect()
        start()
      },
      { rootMargin: '200px' }
    )
    nearby.observe(frame)

    return () => {
      isCancelled = true
      nearby.disconnect()
      model.current?.dispose()
      model.current = null
    }
  }, [frame, url, upAxis])

  // Escape hands the pointer back to the page
  useEffect(() => {
    model.current?.setActive(isActive)
    if (!isActive) return

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsActive(false)
    }
    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [isActive])

  const toggleWireframe = () => {
    model.current?.setWireframe(!isWireframe)
    setIsWireframe(!isWireframe)
  }

  const isReady = status === 'ready'

  return (
    // The copy beside it describes the model; the canvas itself is hidden from screen readers
    <figure className={styles.viewer} aria-label={`3D model: ${label}`}>
      <div
        ref={setFrame}
        className={cx(styles.frame, isActive && styles.active)}
        data-gesture-grab={isActive ? '' : undefined}
      >
        {status !== 'ready' && (
          <p className={styles.status}>
            {status === 'error' ? 'The model couldn’t be loaded' : 'Loading model…'}
          </p>
        )}
        {/* Covers the model until it's asked for, so swipes and the wheel scroll the page */}
        {isReady && !isActive && (
          <button
            type='button'
            className={styles.explore}
            onClick={() => setIsActive(true)}
          >
            <span className={styles.exploreLabel}>Explore in 3D</span>
          </button>
        )}
      </div>
      <div className={styles.toolbar} role='toolbar' aria-label={`${label} model controls`}>
        <button
          type='button'
          className={styles.tool}
          aria-pressed={isActive}
          disabled={!isReady}
          onClick={() => setIsActive(!isActive)}
        >
          {isActive ? 'Done' : 'Explore'}
        </button>
        <button
          type='button'
          className={styles.tool}
          aria-label='Turn left'
          disabled={!isReady}
          onClick={() => model.current?.rotate(-STEP)}
        >
          ←
        </button>
        <button
          type='button'
          className={styles.tool}
          aria-label='Turn right'
          disabled={!isReady}
          onClick={() => model.current?.rotate(STEP)}
        >
          →
        </button>
        <button
          type='button'
          className={styles.tool}
          disabled={!isReady}
          onClick={() => model.current?.reset()}
        >
          Reset
        </button>
        <button
          type='button'
          className={styles.tool}
          aria-pressed={isWireframe}
          disabled={!isReady}
          onClick={toggleWireframe}
        >
          Wireframe
        </button>
      </div>
      {isActive && (
        <figcaption className={styles.hint}>
          {hasGestures
            ? 'Make a fist over the model and move your hand to turn it. Fist on Done to finish'
            : 'Drag to turn, pinch or scroll to zoom, right-drag or two fingers to move. Esc to finish'}
        </figcaption>
      )}
    </figure>
  )
}
