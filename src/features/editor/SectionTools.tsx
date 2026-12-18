'use client'

import { getComparisons, getKinds, getModels } from 'features/projects/caseStudy'
import { ProjectSection, SectionKind } from 'types'
import { CompareManager } from './CompareManager'
import { FilmStripManager } from './FilmStripManager'
import { ImageManager } from './ImageManager'
import { ModelManager } from './ModelManager'
import { RiderManager } from './RiderManager'
import styles from './tools.module.css'

interface Props {
  section: ProjectSection
  // The Storage folder to upload to
  folder: string
  isFirst: boolean
  isLast: boolean
  onChange: (fields: Partial<ProjectSection>) => unknown
  onMove: (by: -1 | 1) => unknown
  onRemove: () => unknown
  // A topic in a deep dive, which can't hold a deep dive of its own
  isTopic?: boolean
}

// The controls under a section while editing: what kind it is, its content,
// and moving or removing it. Its heading and copy are edited in place. Editor only
const SectionTools = (props: Props) => {
  const { section, folder, isFirst, isLast, onChange, onMove, onRemove, isTopic = false } = props
  const { kind, heading, images = [], maxHeight, crop, autoplay, video, strip, frames, rider } = section

  const handleRemove = () => {
    const noun = isTopic ? 'topic' : 'section'
    if (window.confirm(`Remove the “${heading}” ${noun}? This can’t be undone.`)) onRemove()
  }

  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <label className={styles.field}>
          Shows
          {/* Switching keeps the content of the others, so switching back restores it */}
          <select value={kind} onChange={e => onChange({ kind: e.target.value as SectionKind })}>
            {getKinds(isTopic).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type='button' className={styles.button} disabled={isFirst} onClick={() => onMove(-1)}>
          Move up
        </button>
        <button type='button' className={styles.button} disabled={isLast} onClick={() => onMove(1)}>
          Move down
        </button>
        <button type='button' className={`${styles.button} ${styles.danger}`} onClick={handleRemove}>
          Remove {isTopic ? 'topic' : 'section'}
        </button>
      </div>

      {(kind === 'images' || kind === 'carousel' || kind === 'compare') && (
        <label className={styles.field}>
          Max height
          <input
            type='number'
            inputMode='numeric'
            min={80}
            step={10}
            placeholder='Auto'
            defaultValue={maxHeight ?? ''}
            key={maxHeight ?? 'auto'}
            size={6}
            onBlur={e => {
              const next = Number(e.target.value) || undefined
              if (next !== maxHeight) onChange({ maxHeight: next })
            }}
          />
          px
        </label>
      )}

      {(kind === 'images' || kind === 'carousel') && maxHeight && (
        <label className={styles.field}>
          <input type='checkbox' checked={!!crop} onChange={e => onChange({ crop: e.target.checked })} />
          Crop to fill the width
        </label>
      )}

      {kind === 'carousel' && (
        <label className={styles.field}>
          <input type='checkbox' checked={!!autoplay} onChange={e => onChange({ autoplay: e.target.checked })} />
          Play automatically
        </label>
      )}

      {(kind === 'images' || kind === 'carousel' || kind === 'parallax' || kind === 'parallaxRide') && (
        <ImageManager
          title={
            kind === 'images'
              ? 'Images'
              : kind === 'carousel'
                ? 'Carousel images'
                : kind === 'parallax'
                  ? 'Layers, back to front, all the same size'
                  : 'Scenery, back to front, each the size of the whole scene'
          }
          images={images}
          folder={folder}
          onChange={next => onChange({ images: next })}
        />
      )}

      {kind === 'video' && (
        <label className={styles.field}>
          YouTube link
          <input
            type='url'
            placeholder='A watch, youtu.be or Shorts link'
            defaultValue={video ?? ''}
            key={video ?? 'none'}
            size={34}
            onBlur={e => {
              const next = e.target.value.trim() || undefined
              if (next !== video) onChange({ video: next })
            }}
          />
        </label>
      )}

      {kind === 'filmStrip' && (
        <FilmStripManager strip={strip} frames={frames ?? []} folder={folder} onChange={onChange} />
      )}

      {kind === 'parallaxRide' && <RiderManager rider={rider} folder={folder} onChange={onChange} />}

      {kind === 'compare' && (
        <CompareManager
          comparisons={getComparisons(section)}
          folder={folder}
          // Moves a single comparison from before into the list
          onChange={next => onChange({ comparisons: next, compare: undefined })}
        />
      )}

      {kind === 'model' && (
        <ModelManager
          models={getModels(section)}
          folder={folder}
          // Moves a single model from before into the list
          onChange={next => onChange({ models: next, model: undefined, upAxis: undefined })}
        />
      )}
    </div>
  )
}

export default SectionTools
