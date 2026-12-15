import styles from './GlyphEye.module.css'

// One of the eyes from the background, looking straight out, in place of the "0".
// Proportions follow the 3D eyes' texture: pupil, iris and dark rim
export const GlyphEye = () => (
  <svg
    className={styles.eye}
    viewBox='0 0 100 100'
    aria-hidden='true'
    focusable='false'
  >
    <defs>
      {/* A touch of shading towards the edge, so the white reads as a ball */}
      <radialGradient id='glyph-eye-ball' cx='0.4' cy='0.35' r='0.7'>
        <stop offset='0.6' stopColor='#fff' />
        <stop offset='1' stopColor='#d4d4d4' />
      </radialGradient>
      <radialGradient id='glyph-eye-iris'>
        <stop offset='0.38' stopColor='#000' />
        <stop offset='0.38' stopColor='#b9dfed' />
        <stop offset='0.84' stopColor='#66b5d2' />
        <stop offset='0.84' stopColor='#000' />
      </radialGradient>
    </defs>
    <circle cx='50' cy='50' r='49' fill='url(#glyph-eye-ball)' />
    <circle cx='50' cy='50' r='30' fill='url(#glyph-eye-iris)' />
  </svg>
)
