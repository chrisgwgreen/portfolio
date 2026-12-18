'use client'

import { useGestures } from 'react-window-gestures'
import styles from './SiteShell.module.css'

const LOADING: Record<string, string> = {
  'starting-camera': 'Starting the camera…',
  'loading-models': 'Loading hand tracking…'
}

// The library passes on the browser's own wording, so it's matched to say
// what happened and what to do about it
const explain = (error: string | null) => {
  if (!error) return 'The camera couldn’t start.'
  if (/permission/i.test(error)) {
    return 'Camera access is blocked. Allow it for this site in your browser’s settings, then try again.'
  }
  if (/could not start video source|in use|notreadable/i.test(error)) {
    return 'Your camera is busy in another app or tab. Close it there, then try again.'
  }
  if (/not found|no device/i.test(error)) return 'No camera was found.'
  return 'The camera couldn’t start.'
}

// Replaces the library's toast: says what's loading, or why the camera
// couldn't start, in the site's own style beside the toggle
export const GestureStatus = () => {
  const { status, error, setEnabled } = useGestures()
  const isError = status === 'error'
  const message = isError ? explain(error) : LOADING[status]

  const retry = () => {
    setEnabled(false)
    // A separate update, so the camera is asked for again rather than the two cancelling out
    setTimeout(() => setEnabled(true))
  }

  return (
    // Always on the page, so screen readers hear each change
    <div className={styles.statusRegion} role='status'>
      {message && (
        <div className={styles.status}>
          {isError && <p className={styles.statusTitle}>Camera unavailable</p>}
          <p className={styles.statusText}>{message}</p>
          {isError && (
            <div className={styles.statusActions}>
              <button type='button' className={styles.statusPrimary} onClick={retry}>
                Try again
              </button>
              <button type='button' className={styles.statusSecondary} onClick={() => setEnabled(false)}>
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
