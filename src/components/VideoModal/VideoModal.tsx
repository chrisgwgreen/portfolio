'use client'

import { Icon } from 'components/Icon/Icon'
import { cx } from 'lib/cx'
import { isOutside, needsLightDismiss } from 'lib/dialog'
import { YouTubeVideo, youTubeEmbedUrl } from 'lib/youtube'
import { useYouTubePlayer } from 'lib/youtubePlayer'
import { useEffect, useRef, useState } from 'react'
import { useGestures } from 'react-window-gestures'
import styles from './VideoModal.module.css'

interface Props {
  video: YouTubeVideo
  isOpen: boolean
  label: string
  onClose: () => void
}

// A native modal <dialog>, like the lightbox: the browser makes the page inert,
// contains focus, closes on Esc or the back gesture and returns focus to the opener
export const VideoModal = (props: Props) => {
  const { video, isOpen, label, onClose } = props
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  // Gesture control can't reach into YouTube's frame to press its buttons, so
  // while it's on, the page's own buttons drive the player instead. Otherwise
  // YouTube's controls are enough
  const { enabled: isGesturing } = useGestures()
  const { player, isPlaying } = useYouTubePlayer(
    frameRef,
    isOpen && isGesturing
  )

  // Filling the screen. Browsers only allow true fullscreen from real input, and
  // gesture clicks aren't, so then it fills the window instead
  const [isExpanded, setIsExpanded] = useState(false)
  const isFilling = isExpanded && isGesturing

  const toggleFullscreen = () => {
    if (isExpanded) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      setIsExpanded(false)
    } else {
      setIsExpanded(true)
      dialogRef.current?.requestFullscreen?.().catch(() => {})
    }
  }

  // Leaving true fullscreen with Esc or the browser's own controls shrinks it back too
  useEffect(() => {
    const handleChange = () => {
      if (!document.fullscreenElement) setIsExpanded(false)
    }
    document.addEventListener('fullscreenchange', handleChange)
    return () => document.removeEventListener('fullscreenchange', handleChange)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      className={cx(
        styles.modal,
        video.isShort && styles.short,
        isFilling && styles.expanded
      )}
      aria-label={`${label} video`}
      {...{ closedby: 'any' }}
      onClose={() => {
        if (document.fullscreenElement)
          document.exitFullscreen().catch(() => {})
        setIsExpanded(false)
        onClose()
      }}
      onPointerDown={e => {
        pressedOutside.current = isOutside(e, e.currentTarget)
      }}
      onPointerUp={e => {
        if (
          needsLightDismiss() &&
          pressedOutside.current &&
          isOutside(e, e.currentTarget)
        )
          e.currentTarget.close()
      }}
    >
      {/* First in the dialog, so showModal() focuses it. Once focus moves into
          the player, Esc goes to YouTube, so this stays visible as the way out */}
      <form method='dialog'>
        <button
          className={cx(styles.button, styles.close)}
          aria-label='Close video'
        >
          <Icon name='close' />
        </button>
      </form>
      {isGesturing && (
        <div className={styles.controls}>
          <button
            type='button'
            className={styles.button}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            title={isPlaying ? 'Pause' : 'Play'}
            disabled={!player}
            onClick={() =>
              isPlaying ? player?.pauseVideo() : player?.playVideo()
            }
          >
            <Icon name={isPlaying ? 'pause' : 'play'} />
          </button>
          <button
            type='button'
            className={styles.button}
            aria-label={isFilling ? 'Exit full screen' : 'Full screen'}
            aria-pressed={isFilling}
            title={isFilling ? 'Exit full screen' : 'Full screen'}
            onClick={toggleFullscreen}
          >
            <Icon name={isFilling ? 'fullscreenExit' : 'fullscreen'} />
          </button>
        </div>
      )}
      {/* Only mounted while open, so nothing loads until it's asked for and
          closing stops playback */}
      {isOpen && (
        <iframe
          ref={frameRef}
          className={styles.player}
          src={youTubeEmbedUrl(video.id, window.location.origin)}
          title={`${label} video`}
          allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
          allowFullScreen
          referrerPolicy='strict-origin-when-cross-origin'
          // Safari paints the player white until YouTube's page arrives, so it
          // stays hidden over the black modal till then. A new player each open
          onLoad={e => {
            e.currentTarget.dataset.loaded = ''
          }}
        />
      )}
    </dialog>
  )
}
