import { Eyes } from 'features/eyes/Eyes'
import Link from 'next/link'
import { GlyphEye } from './GlyphEye'
import styles from './NotFound.module.css'

export const NotFound = () => (
  <>
    <Eyes wander />
    <div className={styles.card}>
      <h1 className={styles.code}>
        <span className='visually-hidden'>404</span>
        {/* The 0 is drawn as an eye */}
        <span aria-hidden='true'>4</span>
        <GlyphEye />
        <span aria-hidden='true'>4</span>
      </h1>
      <p className={styles.message}>
        Can&apos;t find what you're looking for?!
      </p>
      <Link className={styles.homeLink} href='/'>
        Take me home
      </Link>
    </div>
  </>
)
