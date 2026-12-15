import { Logo } from 'components/Logo/Logo'
import { Wave } from 'components/Wave/Wave'
import { Eyes } from 'features/eyes/Eyes'
import styles from './Hero.module.css'

// The eyes fill most of the first screen, with the logo drifting away as the
// page scrolls. The scroll cue sits just under them, in the space left below
export const Hero = () => (
  <>
    <header className={styles.hero}>
      <div className={styles.eyes}>
        <Eyes followHand />
      </div>
      <div className={styles.logo} data-animate='drift'>
        <Logo />
      </div>
      <Wave />
    </header>
    <a className={styles.cue} href='#intro'>
      Scroll
    </a>
  </>
)
