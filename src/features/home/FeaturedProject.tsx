'use client'

import { Icon } from 'components/Icon/Icon'
import { Editable } from 'features/editor/Editable'
import { useEditor } from 'features/editor/context'
import { useSlideshow } from 'hooks/useSlideshow'
import { cx } from 'lib/cx'
import { hasCopy } from 'lib/showcase'
import Image from 'next/image'
import Link from 'next/link'
import { Project } from 'types'
import styles from './FeaturedProject.module.css'

interface Props {
  id: string
  label: string
  project?: Project
  // Puts the text on the left on wide screens, so consecutive features alternate
  isReversed?: boolean
}

// One project, large, leading its type's part of the page
export const FeaturedProject = (props: Props) => {
  const { id, label, project, isReversed = false } = props
  const media = project?.media ?? []
  const { setElement, index: activeIndex, canPlay, isPaused, togglePaused } =
    useSlideshow(media.length)

  const { isEditing, api } = useEditor()

  if (!project) return null

  const { id: docId, title, slug, summary, year } = project
  const href = `/projects/${slug}`
  const save = (fields: Partial<Project>) => docId && api?.saveProject(docId, fields)

  return (
    <section
      id={id}
      className={cx(styles.featured, isReversed && styles.reversed)}
      aria-labelledby={`${id}-heading`}
    >
      {/* First, so they head the section above the image once the layout stacks */}
      <p className={styles.label} data-animate='rise'>
        {label}
        {year && <span className={styles.year}>{year}</span>}
      </p>
      <Editable
        as='h2'
        id={`${id}-heading`}
        className={styles.title}
        data-animate='lines'
        label='Project title'
        value={title}
        // Storing the slug keeps the project's URL when its title changes
        onSave={next => next && save({ title: next, slug })}
      />
      {media.length > 0 && (
        <div className={styles.media} ref={setElement}>
          {/* A larger target for the pointer. The text link below is the one for keyboards */}
          <Link
            className={styles.frame}
            href={href}
            scroll={false}
            tabIndex={-1}
            aria-hidden='true'
          >
            <div className={styles.parallax} data-animate='parallax'>
              {/* Stacked, fading from one of the project's images to the next */}
              {media.map(({ src }, index) => (
                <Image
                  key={src}
                  className={styles.image}
                  data-active={index === activeIndex}
                  src={src}
                  alt=''
                  fill
                  sizes='(min-width: 64rem) 60vw, 100vw'
                />
              ))}
            </div>
            <div className={styles.dots} />
          </Link>
          {/* Anything that moves on its own for more than a few seconds needs a way to stop it */}
          {canPlay && (
            <button
              type='button'
              className={styles.pause}
              aria-label={`${isPaused ? 'Play' : 'Pause'} ${title} images`}
              onClick={togglePaused}
            >
              <Icon name={isPaused ? 'play' : 'pause'} />
            </button>
          )}
        </div>
      )}
      <div className={styles.text}>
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
        {hasCopy(project) && (
          <p className={styles.copy} data-animate='rise'>
            {project.copy}
          </p>
        )}
        <Link
          className={styles.link}
          href={href}
          scroll={false}
          data-animate='rise'
        >
          View project<span className='visually-hidden'>: {title}</span>
        </Link>
      </div>
    </section>
  )
}
