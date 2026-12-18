'use client'

import styles from './tools.module.css'

interface Props {
  // The slices taken off the page, such as the lessons
  slices: { id: string; label: string }[]
  onRestore: (id: string) => unknown
}

// Puts back slices taken off the page, with their content as it was. Editor only
const RemovedSlices = ({ slices, onRestore }: Props) => (
  <div className={`${styles.panel} ${styles.row}`}>
    <span>Removed from this page:</span>
    {slices.map(({ id, label }) => (
      <button
        key={id}
        type='button'
        className={styles.button}
        aria-label={`Put ${label} back`}
        onClick={() => onRestore(id)}
      >
        Put back {label}
      </button>
    ))}
  </div>
)

export default RemovedSlices
