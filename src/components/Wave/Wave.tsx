import { cx } from 'lib/cx'
import styles from './Wave.module.css'

// Enough copies of the curve to cover each layer across its whole drift, at
// the narrowest curve the CSS allows
const REPEATS = 7

// One crest and one trough. The curve leaves each end at the same height and
// slope, so the copies join with no flat run
const CURVE = 'M0 0H1600V54C1334 108 1066 108 800 54C534 0 266 0 0 54Z'

// Drawn as inline copies rather than a repeating CSS mask, which Safari on iOS
// draws only once, leaving the wave to end in a flat edge
const Layer = () => (
  <div className={styles.layer}>
    {Array.from({ length: REPEATS }, (_, index) => (
      <svg
        key={index}
        className={styles.curve}
        viewBox='0 0 1600 108'
        preserveAspectRatio='none'
      >
        <path d={CURVE} />
      </svg>
    ))}
  </div>
)

interface Props {
  // Dark to lead into one of the dark bands, rather than the page background
  isDark?: boolean
}

// Three translucent layers of the same curve, drifting at different speeds,
// so the edge it sits on appears to ripple. Purely decorative
export const Wave = ({ isDark = false }: Props) => (
  <div className={cx(styles.wave, isDark && styles.dark)} aria-hidden='true'>
    <Layer />
    <Layer />
    <Layer />
  </div>
)
