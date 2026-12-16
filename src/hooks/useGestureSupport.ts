'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'

// Phones and tablets: hand tracking needs a fixed camera facing the visitor,
// and touch already does its job there
const TOUCH_QUERY = '(hover: none) and (pointer: coarse)'

const subscribeToTouch = (onChange: () => void) => {
  const query = window.matchMedia(TOUCH_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const isTouchFirst = () => window.matchMedia(TOUCH_QUERY).matches
// Rendered on the server as unsupported, so the toggle never flashes up on a phone
const isTouchFirstOnServer = () => true

// Lists cameras without asking permission. Their names stay hidden until it's
// given, but whether there is one doesn't
const hasCamera = async () => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices.some(({ kind }) => kind === 'videoinput')
  } catch {
    return false
  }
}

// Whether gesture control can work here: a device with a mouse or trackpad,
// and a camera. A desktop's webcam faces the visitor, which is what it needs
export const useGestureSupport = () => {
  const isTouch = useSyncExternalStore(subscribeToTouch, isTouchFirst, isTouchFirstOnServer)
  const [isCameraFound, setIsCameraFound] = useState(false)

  useEffect(() => {
    // Not available outside secure contexts, such as plain http on a network address
    const media = navigator.mediaDevices
    if (!media) return

    let isCancelled = false
    const check = async () => {
      const found = await hasCamera()
      if (!isCancelled) setIsCameraFound(found)
    }

    check()
    // A webcam plugged in or out
    media.addEventListener('devicechange', check)

    return () => {
      isCancelled = true
      media.removeEventListener('devicechange', check)
    }
  }, [])

  return !isTouch && isCameraFound
}
