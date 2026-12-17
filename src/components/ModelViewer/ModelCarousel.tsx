'use client'

import { Stepper } from 'components/Stepper/Stepper'
import { SectionModel } from 'types'
import { ModelViewer } from './ModelViewer'
import styles from './ModelCarousel.module.css'

interface Props {
  models: SectionModel[]
  // What the models are of, for the carousel's name
  label: string
}

// 3D models to step through one at a time, such as iterations of a design.
// One viewer swaps between them, rather than a scrolling row of viewers, as
// dragging turns the model and each viewer is a 3D scene of its own
export const ModelCarousel = ({ models, label }: Props) => {
  const count = models.length

  return (
    <Stepper count={count} noun='model' label={label} describe={i => models[i].description}>
      {index => {
        const { src, upAxis, description } = models[index]
        return (
          <div className={styles.carousel}>
            {/* A new viewer for each model, so it loads and frames that one from the start */}
            <ModelViewer
              key={src}
              url={src}
              label={count > 1 ? `${label}, ${index + 1} of ${count}` : label}
              upAxis={upAxis}
            />
            {description && <p className={styles.caption}>{description}</p>}
          </div>
        )
      }}
    </Stepper>
  )
}
