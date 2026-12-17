'use client'

import { Stepper } from 'components/Stepper/Stepper'
import { CompareImage } from 'types'
import { Compare } from './Compare'
import styles from './Compare.module.css'

interface Props {
  comparisons: { before: CompareImage; after: CompareImage; description?: string }[]
  // What they're of, for the carousel's name
  label: string
  // The tallest each shows, in pixels, centred
  maxHeight?: number
}

// Comparisons to step through one at a time. They swap in place rather than
// scrolling past one another, as dragging moves each one's slider
export const CompareCarousel = ({ comparisons, label, maxHeight }: Props) => {
  const count = comparisons.length

  return (
    <Stepper count={count} noun='comparison' label={label} describe={i => comparisons[i].description}>
      {index => {
        const { before, after, description } = comparisons[index]
        return (
          <div className={styles.item}>
            {/* A new one for each pair, so its slider starts in the middle */}
            <Compare
              key={`${before.src} ${after.src}`}
              before={before}
              after={after}
              label={count > 1 ? `${label}, ${index + 1} of ${count}` : label}
              maxHeight={maxHeight}
            />
            {description && <p className={styles.caption}>{description}</p>}
          </div>
        )
      }}
    </Stepper>
  )
}
