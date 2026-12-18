'use client'

import { VideoModal } from 'components/VideoModal/VideoModal'
import { Editable } from 'features/editor/Editable'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { parseYouTubeUrl } from 'lib/youtube'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { Project, ProjectFact } from 'types'
import { getFacts, TYPE_LABELS } from './caseStudy'
import styles from './ProjectIntro.module.css'

interface Props {
  project: Project
}

// Only downloaded while editing
const ProjectSettings = dynamic(() => import('features/editor/ProjectSettings'), { ssr: false })

export const ProjectIntro = ({ project }: Props) => {
  const { id, slug, type, title, summary, link } = project
  const [isVideoOpen, setIsVideoOpen] = useState(false)
  const { isEditing, api } = useEditor()
  const showDrafts = useShowDrafts()

  const save = (fields: Partial<Project>) => id && api?.saveProject(id, fields)

  // A YouTube link plays in a modal rather than sending the visitor away
  const video = link ? parseYouTubeUrl(link) : null

  // The quick facts beside the title. Empty ones are left out of the built site
  const allFacts = getFacts(project)
  const facts = allFacts
    .map((fact, index) => ({
      ...fact,
      index,
      value: fact.isYear ? project.year?.toString() : fact.value
    }))
    .filter(({ label, value }) => isEditing || (label && (value || showDrafts)))

  // Saved as a list from the first change, replacing the fields older projects had
  const saveFacts = (next: ProjectFact[]) =>
    save({ facts: next, role: undefined, client: undefined, duration: undefined, team: undefined })

  const updateFact = (index: number, fields: Partial<ProjectFact>) =>
    saveFacts(allFacts.map((fact, i) => (i === index ? { ...fact, ...fields } : fact)))

  const removeFact = (index: number, label: string, value?: string) => {
    if (value && !window.confirm(`Remove ${label || 'this fact'}?`)) return
    saveFacts(allFacts.filter((_, i) => i !== index))
  }

  // A new fact's name is focused once it's on the page, ready to type
  const factList = useRef<HTMLDListElement>(null)
  const isAdding = useRef(false)
  useEffect(() => {
    if (!isAdding.current) return
    isAdding.current = false
    factList.current?.querySelector<HTMLElement>(':scope > div:last-child dt')?.focus()
  }, [allFacts.length])

  const addFact = (fact: ProjectFact) => {
    isAdding.current = true
    saveFacts([...allFacts, fact])
  }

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
      {(facts.length > 0 || isEditing) && (
        <div className={styles.factsArea}>
          <dl ref={factList} className={styles.facts}>
            {facts.map(({ index, label, value, isYear }) => (
              <div key={index} className={styles.fact} data-animate='rise'>
                {isEditing ? (
                  <>
                    <Editable
                      as='dt'
                      label={`Name of fact ${index + 1}`}
                      placeholder='Name'
                      value={label}
                      onSave={next => updateFact(index, { label: next })}
                    />
                    <Editable
                      as='dd'
                      label={label || `Fact ${index + 1}`}
                      placeholder={isYear ? 'The project’s year' : 'To add'}
                      value={value ?? ''}
                      onSave={next =>
                        isYear
                          ? save({ year: Number(next) || undefined })
                          : updateFact(index, { value: next || undefined })
                      }
                    />
                    <button
                      type='button'
                      className={styles.remove}
                      aria-label={`Remove ${label || `fact ${index + 1}`}`}
                      title='Remove'
                      onClick={() => removeFact(index, label, value)}
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <>
                    <dt>{label}</dt>
                    {/* Only shown while drafting, as empty facts are filtered out of the build */}
                    <dd className={value ? undefined : styles.missing}>{value ?? 'To add'}</dd>
                  </>
                )}
              </div>
            ))}
          </dl>
          {isEditing && (
            <div className={styles.addFacts}>
              <button type='button' className={styles.add} onClick={() => addFact({ label: '' })}>
                Add a fact
              </button>
              {/* Linked to the project's year, so it can't drift from it */}
              {!allFacts.some(({ isYear }) => isYear) && (
                <button type='button' className={styles.add} onClick={() => addFact({ label: 'Year', isYear: true })}>
                  Add the year
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  )
}
