'use client'

import { VideoModal } from 'components/VideoModal/VideoModal'
import { Editable } from 'features/editor/Editable'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { parseYouTubeUrl } from 'lib/youtube'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { Project } from 'types'
import { TYPE_LABELS } from './caseStudy'
import styles from './ProjectIntro.module.css'

interface Props {
  project: Project
}

// Only downloaded while editing
const ProjectSettings = dynamic(() => import('features/editor/ProjectSettings'), { ssr: false })

// The quick facts beside the title. Empty ones are left out of the built site
const FACTS = [
  { field: 'role', label: 'Role' },
  { field: 'client', label: 'Client' },
  { field: 'year', label: 'Year' },
  { field: 'duration', label: 'Duration' },
  { field: 'team', label: 'Team' }
] as const

export const ProjectIntro = ({ project }: Props) => {
  const { id, slug, type, title, summary, link } = project
  const [isVideoOpen, setIsVideoOpen] = useState(false)
  const { isEditing, api } = useEditor()
  const showDrafts = useShowDrafts()

  const save = (fields: Partial<Project>) => id && api?.saveProject(id, fields)

  // A YouTube link plays in a modal rather than sending the visitor away
  const video = link ? parseYouTubeUrl(link) : null

  const facts = FACTS.map(({ field, label }) => ({
    field,
    label,
    value: project[field]?.toString()
  })).filter(({ value }) => value || showDrafts)

  return (
    <header className={styles.intro}>
      {isEditing && (
        <div className={styles.settings}>
          <ProjectSettings project={project} />
        </div>
      )}
      <div className={styles.text}>
        <p className={styles.label} data-animate='rise'>
          {TYPE_LABELS[type]}
          {project.year && <span className={styles.year}>{project.year}</span>}
        </p>
        <Editable
          as='h1'
          className={styles.title}
          data-animate='lines'
          label='Project title'
          value={title}
          // Storing the slug keeps the project's URL when its title changes
          onSave={next => next && save({ title: next, slug })}
        />
        {(summary || isEditing) && (
          <Editable
            as='p'
            className={styles.summary}
            data-animate='rise'
            label='Summary'
            placeholder='A one-line summary, shown on the project’s tile'
            value={summary ?? ''}
            onSave={next => save({ summary: next })}
          />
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
          {facts.map(({ field, label, value }) => (
            <div key={label} className={styles.fact} data-animate='rise'>
              <dt>{label}</dt>
              {isEditing ? (
                <Editable
                  as='dd'
                  label={label}
                  placeholder='To add'
                  value={value ?? ''}
                  onSave={next =>
                    save({
                      [field]: field === 'year' ? (Number(next) || undefined) : next
                    })
                  }
                />
              ) : (
                // Only shown while drafting, as empty facts are filtered out of the build
                <dd className={value ? undefined : styles.missing}>
                  {value ?? 'To add'}
                </dd>
              )}
            </div>
          ))}
        </dl>
      )}
    </header>
  )
}
