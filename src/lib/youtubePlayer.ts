'use client'

import { RefObject, useEffect, useState } from 'react'

// The parts of YouTube's IFrame Player API in use. No key is needed: it only
// sends commands to a player already on the page
export interface YouTubePlayer {
  playVideo: () => void
  pauseVideo: () => void
  getPlayerState: () => number
}

interface YouTubeApi {
  Player: new (
    frame: HTMLIFrameElement,
    options: {
      events: {
        onReady?: (e: { target: YouTubePlayer }) => void
        onStateChange?: (e: { data: number }) => void
      }
    }
  ) => YouTubePlayer
}

declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

// YouTube's player states
const PLAYING = 1
const BUFFERING = 3

const isPlayingState = (state: number) => state === PLAYING || state === BUFFERING

let api: Promise<YouTubeApi> | null = null

// Loads YouTube's script the first time a video opens, once for the page
const loadApi = () =>
  (api ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT)
    // The script calls this global when it's ready, so any earlier one is kept
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      if (window.YT) resolve(window.YT)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      // Tried again next time, in case it was a dropped connection
      api = null
      script.remove()
      reject(new Error('YouTube’s player API didn’t load'))
    }
    document.head.append(script)
  }))

// Connects to an embedded player while active, so the page's own button can
// play and pause it. The player is null until it's ready for commands, or if
// YouTube's script couldn't load, when YouTube's own controls still work
export const useYouTubePlayer = (frame: RefObject<HTMLIFrameElement | null>, isActive: boolean) => {
  const [player, setPlayer] = useState<YouTubePlayer | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const element = frame.current
    if (!isActive || !element) return

    let isCurrent = true
    loadApi()
      .then(YT => {
        if (!isCurrent) return
        // Not destroyed on close, as React removes the iframe itself
        new YT.Player(element, {
          events: {
            onReady: ({ target }) => {
              if (!isCurrent) return
              setPlayer(target)
              // It may have started before connecting, and only changes are reported after
              setIsPlaying(isPlayingState(target.getPlayerState()))
            },
            onStateChange: ({ data }) => isCurrent && setIsPlaying(isPlayingState(data))
          }
        })
      })
      .catch(error => console.warn(error))

    return () => {
      isCurrent = false
      setPlayer(null)
      setIsPlaying(false)
    }
  }, [frame, isActive])

  return { player, isPlaying }
}
