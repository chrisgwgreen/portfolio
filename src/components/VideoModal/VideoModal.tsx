'use client'

import { Icon } from 'components/Icon/Icon'
import { cx } from 'lib/cx'
import { isOutside, needsLightDismiss } from 'lib/dialog'
import { YouTubeVideo, youTubeEmbedUrl } from 'lib/youtube'
import { useEffect, useRef } from 'react'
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

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      className={cx(styles.modal, video.isShort && styles.short)}
      aria-label={`${label} video`}
      {...{ closedby: 'any' }}
      onClose={onClose}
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
        <button className={styles.close} aria-label='Close video'>
          <Icon name='close' />
        </button>
      </form>
      {/* Only mounted while open, so nothing loads until it's asked for and
          closing stops playback */}
      {isOpen && (
        <iframe
          className={styles.player}
          src={youTubeEmbedUrl(video.id)}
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
