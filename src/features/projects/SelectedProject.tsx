'use client'

import { DrawerScroller } from 'components/Drawer/Drawer'
import { Footer } from 'components/Footer/Footer'
import { Wave } from 'components/Wave/Wave'
import { EditableList } from 'features/editor/Editable'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { useReveal } from 'hooks/useReveal'
import { parseYouTubeUrl } from 'lib/youtube'
import { useContext, useRef } from 'react'
import { Metric, Project } from 'types'
import { CaseSection, Paragraphs } from './CaseSection'
import { AFTER, getNextProject, getStoryText, MODEL, STORY, VIDEO } from './caseStudy'
import { DataContext } from './DataContext'
import { ModelSection } from './ModelSection'
import { NextProject } from './NextProject'
import { ProjectGallery } from './ProjectGallery'
import { ProjectHero } from './ProjectHero'
import { ProjectIntro } from './ProjectIntro'
import { ProjectTech } from './ProjectTech'
import { VideoSection } from './VideoSection'
import styles from './SelectedProject.module.css'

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
// facts, numbered sections, a dark technology band, the gallery, and on to the next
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
    media,
    videos = [],
    models = [],
    stack = [],
    parts = [],
    outcome = '',
    metrics = [],
    lessons = [],
    nextSteps = ''
  } = project

  useReveal(container, { scroller, isPaused: isEditing })

  const save = (fields: Partial<Project>) => docId && api?.saveProject(docId, fields)

  const story = STORY.map(section => ({
    ...section,
    text: getStoryText(project, section.field)
  }))

  // Links that aren't YouTube are skipped rather than shown broken. `index`
  // is the video's place in the stored list, for saving changes to it
  const films = videos.flatMap((video, index) => {
    const parsed = parseYouTubeUrl(video.url)
    return parsed ? [{ ...video, index, id: `video-${index + 1}`, video: parsed }] : []
  })

  const isEmpty: Record<string, boolean> = {
    ...Object.fromEntries(story.map(({ id, text }) => [id, !text])),
    // One section per video, or a single prompt to add some while drafting
    ...(films.length > 0
      ? Object.fromEntries(films.map(({ id }) => [id, false]))
      : { videos: true }),
    ...(models.length > 0
      ? Object.fromEntries(models.map((_, index) => [`model-${index + 1}`, false]))
      : { models: true }),
    tech: stack.length === 0 && (type !== 'hardware' || parts.length === 0),
    outcome: !outcome && metrics.length === 0,
    lessons: lessons.length === 0,
    nextSteps: !nextSteps
  }

  // Sections are numbered in order, counting only those that are shown
  const numbers: Record<string, number> = Object.fromEntries(
    Object.keys(isEmpty)
      .filter(id => !isEmpty[id] || showDrafts)
      .map((id, index) => [id, index + 1])
  )

  return (
    <article ref={container}>
      <ProjectHero media={media} />
      <ProjectIntro project={project} />

      {story.map(({ id, field, heading, prompt, text }) => (
        <CaseSection
          key={id}
          id={id}
          number={numbers[id]}
          heading={heading}
          prompt={prompt}
          isEmpty={isEmpty[id]}
        >
          <Paragraphs
            text={text}
            label={heading}
            prompt={prompt}
            onSave={next => save({ [field]: next })}
          />
        </CaseSection>
      ))}

      {films.length > 0 ? (
        films.map(({ id, index, video, url, title: videoTitle, copy }) => (
          <VideoSection
            key={id}
            id={id}
            number={numbers[id]}
            video={video}
            url={url}
            title={videoTitle}
            copy={copy}
            projectTitle={title}
            onChange={fields =>
              save({ videos: videos.map((item, i) => (i === index ? { ...item, ...fields } : item)) })
            }
            onRemove={() => save({ videos: videos.filter((_, i) => i !== index) })}
          />
        ))
      ) : (
        <CaseSection
          id='videos'
          number={numbers.videos}
          heading={VIDEO.heading}
          prompt={isEditing ? 'Add a YouTube link in Project settings, above.' : VIDEO.prompt}
          isEmpty
        />
      )}

      {models.length > 0 ? (
        models.map((model, index) => (
          <ModelSection
            key={model.url}
            id={`model-${index + 1}`}
            number={numbers[`model-${index + 1}`]}
            model={model}
            projectTitle={title}
            onChange={fields =>
              save({ models: models.map((item, i) => (i === index ? { ...item, ...fields } : item)) })
            }
            onRemove={() => save({ models: models.filter((_, i) => i !== index) })}
          />
        ))
      ) : (
        <CaseSection
          id='models'
          number={numbers.models}
          heading={MODEL.heading}
          prompt={isEditing ? 'Upload an STL or GLB in Project settings, above.' : MODEL.prompt}
          isEmpty
        />
      )}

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

      <CaseSection
        id='lessons'
        number={numbers.lessons}
        heading={AFTER.lessons.heading}
        prompt={AFTER.lessons.prompt}
        isEmpty={isEmpty.lessons}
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

      <CaseSection
        id='next-steps'
        number={numbers.nextSteps}
        heading={AFTER.nextSteps.heading}
        prompt={AFTER.nextSteps.prompt}
        isEmpty={isEmpty.nextSteps}
      >
        <Paragraphs
          text={nextSteps}
          label='What’s next'
          prompt={AFTER.nextSteps.prompt}
          onSave={next => save({ nextSteps: next })}
        />
      </CaseSection>

      <NextProject project={getNextProject(Object.values(projects ?? {}), project)} />
      <Footer />
    </article>
  )
}
