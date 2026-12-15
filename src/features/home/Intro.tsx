import { INTRO } from './content'
import styles from './Intro.module.css'

// Who this is and what they do, in one screen
export const Intro = () => (
  <section id='intro' className={styles.intro} aria-labelledby='intro-heading'>
    <h1 id='intro-heading' className={styles.headline} data-animate='lines'>
      {INTRO.headline}
    </h1>
    <div className={styles.details}>
      <p className={styles.copy} data-animate='rise'>
        {INTRO.copy}
      </p>
      <ul className={styles.disciplines} aria-label='What I do'>
        {INTRO.disciplines.map(discipline => (
          <li key={discipline} data-animate='rise'>
            {discipline}
          </li>
        ))}
      </ul>
    </div>
  </section>
)
