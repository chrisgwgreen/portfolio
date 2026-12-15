'use client'

import { VideoModal } from 'components/VideoModal/VideoModal'
import { parseYouTubeUrl } from 'lib/youtube'
import { useState } from 'react'
import { Project } from 'types'
import { IS_DRAFTING, TYPE_LABELS } from './caseStudy'
import styles from './ProjectIntro.module.css'

interface Props {
  project: Project
}

// The quick facts beside the title. Empty ones are left out of the built site
const FACTS = [
  { field: 'role', label: 'Role' },
  { field: 'client', label: 'Client' },
  { field: 'year', label: 'Year' },
  { field: 'duration', label: 'Duration' },
  { field: 'team', label: 'Team' }
] as const

export const ProjectIntro = ({ project }: Props) => {
  const { type, title, summary, link } = project
  const [isVideoOpen, setIsVideoOpen] = useState(false)

  // A YouTube link plays in a modal rather than sending the visitor away
  const video = link ? parseYouTubeUrl(link) : null

  const facts = FACTS.map(({ field, label }) => ({
    label,
    value: project[field]?.toString()
  })).filter(({ value }) => value || IS_DRAFTING)

  return (
    <header className={styles.intro}>
      <div className={styles.text}>
        <p className={styles.label} data-animate='rise'>
          {TYPE_LABELS[type]}
          {project.year && <span className={styles.year}>{project.year}</span>}
        </p>
        <h1 className={styles.title} data-animate='lines'>
          {title}
        </h1>
        {summary && (
          <p className={styles.summary} data-animate='rise'>
            {summary}
          </p>
        )}
        {video ? (
          <>
            <button
              type='button'
              className={styles.link}
              data-animate='rise'
              onClick={() => setIsVideoOpen(true)}
            >
              Watch the video
            </button>
            <VideoModal
              video={video}
              isOpen={isVideoOpen}
              label={title}
              onClose={() => setIsVideoOpen(false)}
            />
          </>
        ) : (
          link && (
            <a
              className={styles.link}
              href={link}
              target='_blank'
              rel='noreferrer'
              data-animate='rise'
            >
              Visit the project
            </a>
          )
        )}
      </div>
      {facts.length > 0 && (
        <dl className={styles.facts}>
          {facts.map(({ label, value }) => (
            <div key={label} className={styles.fact} data-animate='rise'>
              <dt>{label}</dt>
              {/* Only shown while drafting, as empty facts are filtered out of the build */}
              <dd className={value ? undefined : styles.missing}>
                {value ?? 'To add'}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  )
}
