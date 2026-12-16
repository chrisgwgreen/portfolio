'use client'

import { Icon } from 'components/Icon/Icon'
import { VideoModal } from 'components/VideoModal/VideoModal'
import { YouTubeVideo, youTubeThumbnailUrl } from 'lib/youtube'
import Image from 'next/image'
import { useState } from 'react'
import { CaseSection, Paragraphs, Placeholder } from './CaseSection'
import { IS_DRAFTING, VIDEO } from './caseStudy'
import styles from './VideoSection.module.css'

interface Props {
  id: string
  number: number
  video: YouTubeVideo
  title?: string
  copy?: string
  projectTitle: string
}

// A case study section for one YouTube video: its still with a play button,
// which opens the player in a modal, and copy explaining what it shows
export const VideoSection = (props: Props) => {
  const { id, number, video, title, copy, projectTitle } = props
  const [isOpen, setIsOpen] = useState(false)
  const label = title ? `${projectTitle}: ${title}` : projectTitle

  return (
    <CaseSection
      id={id}
      number={number}
      heading={title || VIDEO.heading}
      prompt={VIDEO.prompt}
      isEmpty={false}
    >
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
      {copy ? (
        <Paragraphs text={copy} />
      ) : (
        IS_DRAFTING && <Placeholder>{VIDEO.copyPrompt}</Placeholder>
      )}
      <VideoModal
        video={video}
        isOpen={isOpen}
        label={label}
        onClose={() => setIsOpen(false)}
      />
    </CaseSection>
  )
}
