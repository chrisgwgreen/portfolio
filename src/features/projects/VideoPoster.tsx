'use client'

import { Icon } from 'components/Icon/Icon'
import { VideoModal } from 'components/VideoModal/VideoModal'
import { YouTubeVideo, youTubeThumbnailUrl } from 'lib/youtube'
import Image from 'next/image'
import { useState } from 'react'
import styles from './VideoPoster.module.css'

interface Props {
  video: YouTubeVideo
  // What the video is, for the button's name and the player's
  label: string
}

// A YouTube video's still with a play button, which opens the player in a modal
export const VideoPoster = ({ video, label }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        type='button'
        className={styles.poster}
        aria-label={`Play video: ${label}`}
        data-animate='rise'
        onClick={() => setIsOpen(true)}
      >
        <Image
          className={styles.image}
          src={youTubeThumbnailUrl(video.id)}
          alt=''
          fill
          sizes='(min-width: 48rem) 60vw, 100vw'
        />
        <span className={styles.play} aria-hidden='true'>
          <Icon name='play' />
        </span>
      </button>
      <VideoModal video={video} isOpen={isOpen} label={label} onClose={() => setIsOpen(false)} />
    </>
  )
}
