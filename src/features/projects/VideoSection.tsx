'use client'

import { Icon } from 'components/Icon/Icon'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { VideoModal } from 'components/VideoModal/VideoModal'
import { YouTubeVideo, youTubeThumbnailUrl } from 'lib/youtube'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useState } from 'react'
import { CaseSection, Paragraphs, Placeholder } from './CaseSection'
import { ProjectVideo } from 'types'
import { VIDEO } from './caseStudy'
import styles from './VideoSection.module.css'

// Only downloaded while editing
const ItemTools = dynamic(() => import('features/editor/ItemTools'), { ssr: false })

interface Props {
  id: string
  number: number
  video: YouTubeVideo
  url: string
  title?: string
  copy?: string
  projectTitle: string
  // Saves changes to this video, while editing
  onChange: (fields: Partial<ProjectVideo>) => unknown
  onRemove: () => unknown
}

// A case study section for one YouTube video: its still with a play button,
// which opens the player in a modal, and copy explaining what it shows
export const VideoSection = (props: Props) => {
  const { id, number, video, url, title, copy, projectTitle, onChange, onRemove } = props
  const [isOpen, setIsOpen] = useState(false)
  const { isEditing } = useEditor()
  const showDrafts = useShowDrafts()
  const label = title ? `${projectTitle}: ${title}` : projectTitle

  return (
    <CaseSection
      id={id}
      number={number}
      heading={title || VIDEO.heading}
      onSaveHeading={next => onChange({ title: next || undefined })}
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
      {copy || isEditing ? (
        <Paragraphs
          text={copy ?? ''}
          label='Video copy'
          prompt={VIDEO.copyPrompt}
          onSave={next => onChange({ copy: next || undefined })}
        />
      ) : (
        showDrafts && <Placeholder>{VIDEO.copyPrompt}</Placeholder>
      )}
      {isEditing && (
        <ItemTools
          label='video'
          url={url}
          onUrlChange={next => onChange({ url: next })}
          onRemove={onRemove}
        />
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
