'use client'

import styles from './tools.module.css'

interface Props {
  // The slice's name, for the buttons' names, e.g. "Outcome"
  label: string
  isFirst: boolean
  isLast: boolean
  onMove: (by: -1 | 1) => unknown
  // Takes it off the page, for slices a page can do without
  onRemove?: () => unknown
}

// Moves one of the case study's fixed slices, such as the outcome, up or down
// the page, or takes it off. Editor only
const SliceTools = ({ label, isFirst, isLast, onMove, onRemove }: Props) => (
  <div className={`${styles.panel} ${styles.row}`}>
    <button
      type='button'
      className={styles.button}
      aria-label={`Move ${label} up`}
      disabled={isFirst}
      onClick={() => onMove(-1)}
    >
      Move up
    </button>
    <button
      type='button'
      className={styles.button}
      aria-label={`Move ${label} down`}
      disabled={isLast}
      onClick={() => onMove(1)}
    >
      Move down
    </button>
    {onRemove && (
      <button
        type='button'
        className={`${styles.button} ${styles.danger}`}
        aria-label={`Remove ${label} from the page`}
        title='Its content is kept, to put back from the end of the page'
        onClick={onRemove}
      >
        Remove
      </button>
    )}
  </div>
)

export default SliceTools
