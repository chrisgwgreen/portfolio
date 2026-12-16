'use client'

import styles from './tools.module.css'

interface Props {
  // What the item is, for the controls' names, e.g. "Demo video"
  label: string
  url: string
  onUrlChange?: (url: string) => void
  // For 3D models: which way is up in the file
  upAxis?: 'y' | 'z'
  onUpAxisChange?: (upAxis: 'y' | 'z') => void
  onRemove: () => void
}

// Small controls under a video or 3D model while editing. Editor only
const ItemTools = ({ label, url, onUrlChange, upAxis, onUpAxisChange, onRemove }: Props) => (
  <div className={`${styles.panel} ${styles.row}`}>
    {onUrlChange && (
      <label className={styles.field}>
        Link
        <input
          type='url'
          defaultValue={url}
          key={url}
          size={34}
          onBlur={e => {
            const next = e.target.value.trim()
            if (next && next !== url) onUrlChange(next)
          }}
        />
      </label>
    )}
    {onUpAxisChange && (
      <label className={styles.field}>
        Up axis
        <select value={upAxis ?? 'y'} onChange={e => onUpAxisChange(e.target.value as 'y' | 'z')}>
          <option value='y'>Y (most files)</option>
          <option value='z'>Z (lying on its side)</option>
        </select>
      </label>
    )}
    <button type='button' className={`${styles.button} ${styles.danger}`} onClick={onRemove}>
      Remove {label}
    </button>
  </div>
)

export default ItemTools
