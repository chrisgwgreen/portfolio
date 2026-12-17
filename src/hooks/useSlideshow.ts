'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'

const MOTION_QUERY = '(prefers-reduced-motion: no-preference)'

const subscribeToMotion = (onChange: () => void) => {
  const query = window.matchMedia(MOTION_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

// Rendered on the server as if motion is reduced, so nothing moves before hydration
const allowsMotion = () => window.matchMedia(MOTION_QUERY).matches
const allowsMotionOnServer = () => false

// Whether the visitor is happy with things moving on their own
export const useAllowsMotion = () =>
  useSyncExternalStore(subscribeToMotion, allowsMotion, allowsMotionOnServer)

// Steps through `count` slides every `interval` ms. Only runs while the
// element passed to `setElement` is on screen, motion isn't reduced and it isn't paused
export const useSlideshow = (count: number, interval = 5000) => {
  // Used as a callback ref, so the element is observed whenever it appears
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [index, setIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isOnScreen, setIsOnScreen] = useState(false)
  const canMove = useAllowsMotion()

  // Can be played at all: more than one slide, for a visitor happy with motion
  const canPlay = count > 1 && canMove
  const isPlaying = canPlay && !isPaused && isOnScreen

  useEffect(() => {
    if (!element) return

    const observer = new IntersectionObserver(([entry]) =>
      setIsOnScreen(entry.isIntersecting)
    )
    observer.observe(element)

    return () => observer.disconnect()
  }, [element])

  useEffect(() => {
    if (!isPlaying) return

    const timer = setInterval(() => setIndex(i => (i + 1) % count), interval)

    return () => clearInterval(timer)
  }, [isPlaying, count, interval])

  return {
    setElement,
    index,
    canPlay,
    isPaused,
    togglePaused: () => setIsPaused(paused => !paused)
  }
}
