'use client'

import { DrawerScroller } from 'components/Drawer/Drawer'
import { Footer } from 'components/Footer/Footer'
import { Wave } from 'components/Wave/Wave'
import { EditableList } from 'features/editor/Editable'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { useReveal } from 'hooks/useReveal'
import dynamic from 'next/dynamic'
import { Fragment, useContext, useRef } from 'react'
import { Metric, Project, ProjectSection as Section } from 'types'
import { CaseSection, Paragraphs, Placeholder } from './CaseSection'
import {
  AFTER,
  FIXED_SLICES,
  getLayout,
  getNextProject,
  getOverview,
  getSections,
  isSectionEmpty,
  LEGACY_FIELDS,
  OVERVIEW,
  REMOVABLE_SLICES
} from './caseStudy'
import { DataContext } from './DataContext'
import { NextProject } from './NextProject'
import { ProjectGallery } from './ProjectGallery'
import { ProjectHero } from './ProjectHero'
import { ProjectIntro } from './ProjectIntro'
import { ProjectSection } from './ProjectSection'
import { ProjectTech } from './ProjectTech'
import styles from './SelectedProject.module.css'

// Only downloaded while editing
const AddSection = dynamic(() => import('features/editor/AddSection'), { ssr: false })
const SliceTools = dynamic(() => import('features/editor/SliceTools'), { ssr: false })
const RemovedSlices = dynamic(() => import('features/editor/RemovedSlices'), { ssr: false })

interface Props {
  selectedProject: Project
}

// Metrics are edited a line each, as "40% | faster checkout"
const toMetricLine = ({ value, label }: Metric) => `${value} | ${label}`
const toMetric = (line: string): Metric => {
  const [value, ...rest] = line.split('|')
  return { value: value.trim(), label: rest.join('|').trim() }
}

// A project's case study, laid out like the home page: an intro with the key
// facts, then its slices in the order chosen in the editor (the overview, its
// own sections, a dark technology band, the gallery, the outcome, lessons and
// what's next), and on to the next project
export const SelectedProject = ({ selectedProject: project }: Props) => {
  const container = useRef<HTMLElement>(null)
  const scroller = useContext(DrawerScroller)
  const { projects } = useContext(DataContext)
  const { isEditing, api } = useEditor()
  const showDrafts = useShowDrafts()
  const {
    id: docId,
    type,
    title,
    slug,
    media,
    stack = [],
    parts = [],
    outcome = '',
    metrics = [],
    lessons = [],
    nextSteps = '',
    removed = []
  } = project

  useReveal(container, { scroller, isPaused: isEditing })

  const save = (fields: Partial<Project>) => docId && api?.saveProject(docId, fields)

  const overview = getOverview(project)
  const sections = getSections(project)
  const layout = getLayout(project, sections)

  // The sections are saved whole each time. An older project's story moves out
  // of its old fields on its first change, so it's never in two places
  const saveSections = (next: Section[], fields: Partial<Project> = {}) =>
    save({ sections: next, ...(project.sections ? {} : LEGACY_FIELDS), ...fields })

  const changeSection = (id: string, fields: Partial<Section>) =>
    saveSections(sections.map(section => (section.id === id ? { ...section, ...fields } : section)))

  const moveSlice = (id: string, by: -1 | 1) => {
    const index = layout.indexOf(id)
    save({ layout: layout.toSpliced(index, 1).toSpliced(index + by, 0, id) })
  }

  // Its content stays, so putting it back brings it back as it was, in its
  // usual place
  const removeSlice = (id: string) =>
    save({ removed: [...removed, id], layout: layout.filter(other => other !== id) })

  const restoreSlice = (id: string) => {
    const rest = removed.filter(other => other !== id)
    save({ removed: rest.length > 0 ? rest : undefined })
  }

  const addSection = (section: Section, after: string) =>
    saveSections([...sections, section], {
      layout: layout.toSpliced(layout.indexOf(after) + 1, 0, section.id)
    })

  const sectionsById = new Map(sections.map(section => [section.id, section]))

  // Empty slices are left out of the built site, and shown as prompts while drafting
  const isEmpty = (id: string) => {
    const section = sectionsById.get(id)
    if (section) return isSectionEmpty(section)
    switch (id) {
      case 'overview':
        return !overview
      case 'tech':
        return stack.length === 0 && (type !== 'hardware' || parts.length === 0)
      // Shown while editing, so it can be moved before it has images
      case 'gallery':
        return media.length === 0 && !isEditing
      case 'outcome':
        return !outcome && metrics.length === 0
      case 'lessons':
        return lessons.length === 0
      default:
        return !nextSteps
    }
  }

  const shown = layout.filter(id => !isEmpty(id) || showDrafts)

  // Numbered in order, counting only those shown. The gallery has no number
  const numbers = new Map(
    shown.filter(id => id !== 'gallery').map((id, index) => [id, index + 1])
  )

  const tools = (id: string) =>
    isEditing && (
      <SliceTools
        label={FIXED_SLICES[id as keyof typeof FIXED_SLICES]}
        isFirst={layout[0] === id}
        isLast={layout.at(-1) === id}
        onMove={by => moveSlice(id, by)}
        onRemove={REMOVABLE_SLICES.includes(id) ? () => removeSlice(id) : undefined}
      />
    )

  const renderSlice = (id: string) => {
    const number = numbers.get(id) ?? 0
    const section = sectionsById.get(id)

    if (section) {
      return (
        <ProjectSection
          section={section}
          number={number}
          isFirst={layout[0] === id}
          isLast={layout.at(-1) === id}
          projectTitle={title}
          projectSlug={slug}
          onChange={fields => changeSection(id, fields)}
          onMove={by => moveSlice(id, by)}
          onRemove={() =>
            saveSections(
              sections.filter(other => other.id !== id),
              { layout: layout.filter(other => other !== id) }
            )
          }
        />
      )
    }

    switch (id) {
      case 'overview':
        return (
          <CaseSection
            id={OVERVIEW.id}
            number={number}
            heading={OVERVIEW.heading}
            prompt={OVERVIEW.prompt}
            isEmpty={isEmpty(id)}
            tools={tools(id)}
          >
            <Paragraphs
              text={overview}
              label={OVERVIEW.heading}
              prompt={OVERVIEW.prompt}
              onSave={next => save({ copy: next })}
            />
          </CaseSection>
        )
      case 'tech':
        return <ProjectTech project={project} number={number} tools={tools(id)} />
      case 'gallery':
        return (
          <section className={styles.gallery} aria-labelledby='case-gallery-heading'>
            <div className={styles.inner}>
              <h2 id='case-gallery-heading' className={styles.galleryHeading} data-animate='rise'>
                Gallery
              </h2>
              {media.length > 0 ? (
                <ProjectGallery media={media} title={title} />
              ) : (
                <Placeholder>The project’s images, added in Project settings at the top.</Placeholder>
              )}
              {tools(id)}
            </div>
          </section>
        )
      case 'outcome':
        return (
          <CaseSection
            id='outcome'
            number={number}
            heading={AFTER.outcome.heading}
            prompt={AFTER.outcome.prompt}
            isEmpty={isEmpty(id)}
            tools={tools(id)}
          >
            <EditableList
              label='Headline numbers, as 40% | faster checkout'
              items={metrics.map(toMetricLine)}
              onSave={lines => save({ metrics: lines.map(toMetric) })}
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
            </EditableList>
            <Paragraphs
              text={outcome}
              label='Outcome'
              prompt={AFTER.outcome.prompt}
              onSave={next => save({ outcome: next })}
            />
          </CaseSection>
        )
      case 'lessons':
        return (
          <CaseSection
            id='lessons'
            number={number}
            heading={AFTER.lessons.heading}
            prompt={AFTER.lessons.prompt}
            isEmpty={isEmpty(id)}
            tools={tools(id)}
          >
            <EditableList label='Lessons' items={lessons} onSave={next => save({ lessons: next })}>
              <ol className={styles.lessons}>
                {lessons.map(lesson => (
                  <li key={lesson} data-animate='rise'>
                    {lesson}
                  </li>
                ))}
              </ol>
            </EditableList>
          </CaseSection>
        )
      default:
        return (
          <CaseSection
            id='next-steps'
            number={number}
            heading={AFTER.nextSteps.heading}
            prompt={AFTER.nextSteps.prompt}
            isEmpty={isEmpty(id)}
            tools={tools(id)}
          >
            <Paragraphs
              text={nextSteps}
              label='What’s next'
              prompt={AFTER.nextSteps.prompt}
              onSave={next => save({ nextSteps: next })}
            />
          </CaseSection>
        )
    }
  }

  // A light wave rises out of the dark technology band into whatever follows it
  const waveOut = (
    <div className={styles.afterDark}>
      <div className={styles.edge}>
        <Wave />
      </div>
    </div>
  )

  return (
    <article ref={container}>
      <ProjectHero media={media} />
      <ProjectIntro project={project} />

      {shown.map((id, index) => (
        <Fragment key={id}>
          {shown[index - 1] === 'tech' && waveOut}
          {renderSlice(id)}
        </Fragment>
      ))}
      {shown.at(-1) === 'tech' && waveOut}

      {isEditing && (
        <div className={styles.addSection}>
          {removed.length > 0 && (
            <RemovedSlices
              slices={removed.map(id => ({
                id,
                label: FIXED_SLICES[id as keyof typeof FIXED_SLICES] ?? id
              }))}
              onRestore={restoreSlice}
            />
          )}
          <AddSection
            ids={sections.map(({ id }) => id)}
            positions={shown.map(id => ({
              id,
              label: sectionsById.get(id)?.heading ?? FIXED_SLICES[id as keyof typeof FIXED_SLICES]
            }))}
            onAdd={addSection}
          />
        </div>
      )}

      <NextProject project={getNextProject(Object.values(projects ?? {}), project)} />
      <Footer />
    </article>
  )
}
