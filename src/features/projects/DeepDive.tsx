'use client'

import { useEditor, useShowDrafts } from 'features/editor/context'
import { ScrollTrigger } from 'lib/gsap'
import dynamic from 'next/dynamic'
import { SyntheticEvent, useRef, useState } from 'react'
import { ProjectSection } from 'types'
import { Placeholder } from './CaseSection'
import { isSectionEmpty } from './caseStudy'
import { SectionBody } from './SectionBody'
import styles from './DeepDive.module.css'

// Only downloaded while editing
const DeepDiveEditor = dynamic(() => import('features/editor/DeepDiveEditor'), { ssr: false })

interface Props {
  section: ProjectSection
  projectTitle: string
  projectSlug: string
  // Saves changes to the deep dive, including its topics, while editing
  onChange: (fields: Partial<ProjectSection>) => unknown
}

// The detail behind the overview, out of the way until it's wanted: a row per
// topic, each opening to its copy and media. Native <details>, so the closed
// text is still found by the browser's find in page, and read by search engines
export const DeepDive = ({ section, projectTitle, projectSlug, onChange }: Props) => {
  const { isEditing } = useEditor()
  const showDrafts = useShowDrafts()
  const list = useRef<HTMLDivElement>(null)
  const [openIds, setOpenIds] = useState<string[]>([])
  const refresh = useRef(0)
  const topics = (section.topics ?? []).filter(topic => showDrafts || !isSectionEmpty(topic))

  if (isEditing) {
    return (
      <DeepDiveEditor
        section={section}
        projectTitle={projectTitle}
        folder={`projects/${projectSlug}`}
        onChange={onChange}
      />
    )
  }

  if (topics.length === 0) {
    return showDrafts ? <Placeholder>No topics yet.</Placeholder> : null
  }

  const isAllOpen = topics.every(({ id }) => openIds.includes(id))

  // Opening and closing changes the page's height, so the scroll animations
  // below measure again, once for a whole Expand all
  const handleToggle = (id: string) => (e: SyntheticEvent<HTMLDetailsElement>) => {
    const { open } = e.currentTarget
    setOpenIds(ids => (open ? [...new Set([...ids, id])] : ids.filter(other => other !== id)))
    cancelAnimationFrame(refresh.current)
    refresh.current = requestAnimationFrame(() => ScrollTrigger.refresh())
  }

  const toggleAll = () => {
    list.current
      ?.querySelectorAll<HTMLDetailsElement>(':scope > details')
      .forEach(details => (details.open = !isAllOpen))
  }

  return (
    <div className={styles.deepDive}>
      {topics.length > 1 && (
        // Expanded only once every topic is open; in a mixed state it opens the rest
        <button type='button' className={styles.all} aria-expanded={isAllOpen} onClick={toggleAll}>
          {isAllOpen ? 'Collapse all' : 'Expand all'}
        </button>
      )}
      {/* Kept out of the scroll animations, which can't measure closed content */}
      <div ref={list} className={styles.topics} data-reveal='off'>
        {topics.map(topic => (
          <details key={topic.id} className={styles.topic} onToggle={handleToggle(topic.id)}>
            {/* Plain text: a heading inside a summary is dropped by some screen readers */}
            <summary className={styles.summary}>
              <span className={styles.label}>
                <span className={styles.name}>{topic.heading}</span>
                {topic.teaser && <span className={styles.teaser}>{topic.teaser}</span>}
              </span>
            </summary>
            <div className={styles.content}>
              <SectionBody
                section={topic}
                label={`${projectTitle}: ${topic.heading}`}
                onChange={() => {}}
              />
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
