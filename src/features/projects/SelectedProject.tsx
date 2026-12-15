'use client'

import { DrawerScroller } from 'components/Drawer/Drawer'
import { Footer } from 'components/Footer/Footer'
import { Wave } from 'components/Wave/Wave'
import { useReveal } from 'hooks/useReveal'
import { useContext, useRef } from 'react'
import { Project } from 'types'
import { CaseSection, Paragraphs } from './CaseSection'
import { AFTER, getNextProject, getStoryText, IS_DRAFTING, STORY } from './caseStudy'
import { DataContext } from './DataContext'
import { NextProject } from './NextProject'
import { ProjectGallery } from './ProjectGallery'
import { ProjectHero } from './ProjectHero'
import { ProjectIntro } from './ProjectIntro'
import { ProjectTech } from './ProjectTech'
import styles from './SelectedProject.module.css'

interface Props {
  selectedProject: Project
}

// A project's case study, laid out like the home page: an intro with the key
// facts, numbered sections, a dark technology band, the gallery, and on to the next
export const SelectedProject = ({ selectedProject: project }: Props) => {
  const container = useRef<HTMLElement>(null)
  const scroller = useContext(DrawerScroller)
  const { projects } = useContext(DataContext)
  const {
    type,
    title,
    media,
    stack = [],
    parts = [],
    outcome = '',
    metrics = [],
    lessons = [],
    nextSteps = ''
  } = project

  useReveal(container, { scroller })

  const story = STORY.map(section => ({
    ...section,
    text: getStoryText(project, section.field)
  }))

  const isEmpty: Record<string, boolean> = {
    ...Object.fromEntries(story.map(({ id, text }) => [id, !text])),
    tech: stack.length === 0 && (type !== 'hardware' || parts.length === 0),
    outcome: !outcome && metrics.length === 0,
    lessons: lessons.length === 0,
    nextSteps: !nextSteps
  }

  // Sections are numbered in order, counting only those that are shown
  const numbers: Record<string, number> = Object.fromEntries(
    Object.keys(isEmpty)
      .filter(id => !isEmpty[id] || IS_DRAFTING)
      .map((id, index) => [id, index + 1])
  )

  return (
    <article ref={container}>
      <ProjectHero media={media} />
      <ProjectIntro project={project} />

      {story.map(({ id, heading, prompt, text }) => (
        <CaseSection
          key={id}
          id={id}
          number={numbers[id]}
          heading={heading}
          prompt={prompt}
          isEmpty={isEmpty[id]}
        >
          <Paragraphs text={text} />
        </CaseSection>
      ))}

      <ProjectTech project={project} number={numbers.tech} />

      {media.length > 0 && (
        <section className={styles.gallery} aria-labelledby='case-gallery-heading'>
          {/* Rises out of the dark band above, back into the page */}
          <div className={styles.edge}>
            <Wave />
          </div>
          <div className={styles.inner}>
            <h2 id='case-gallery-heading' className={styles.galleryHeading} data-animate='rise'>
              Gallery
            </h2>
            <ProjectGallery media={media} title={title} />
          </div>
        </section>
      )}

      <CaseSection
        id='outcome'
        number={numbers.outcome}
        heading={AFTER.outcome.heading}
        prompt={AFTER.outcome.prompt}
        isEmpty={isEmpty.outcome}
      >
        {metrics.length > 0 && (
          <dl className={styles.metrics}>
            {metrics.map(({ value, label }) => (
              <div key={label} className={styles.metric} data-animate='rise'>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <Paragraphs text={outcome} />
      </CaseSection>

      <CaseSection
        id='lessons'
        number={numbers.lessons}
        heading={AFTER.lessons.heading}
        prompt={AFTER.lessons.prompt}
        isEmpty={isEmpty.lessons}
      >
        <ol className={styles.lessons}>
          {lessons.map(lesson => (
            <li key={lesson} data-animate='rise'>
              {lesson}
            </li>
          ))}
        </ol>
      </CaseSection>

      <CaseSection
        id='next-steps'
        number={numbers.nextSteps}
        heading={AFTER.nextSteps.heading}
        prompt={AFTER.nextSteps.prompt}
        isEmpty={isEmpty.nextSteps}
      >
        <Paragraphs text={nextSteps} />
      </CaseSection>

      <NextProject project={getNextProject(Object.values(projects ?? {}), project)} />
      <Footer />
    </article>
  )
}
