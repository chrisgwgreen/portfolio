import { Wave } from 'components/Wave/Wave'
import { ABOUT } from './content'
import styles from './About.module.css'

export const About = () => (
  <section id='about' className={styles.about} aria-labelledby='about-heading'>
    {/* Rises out of the section above, into this band */}
    <div className={styles.edge}>
      <Wave isDark />
    </div>
    <div className={styles.inner}>
      <h2 id='about-heading' className={styles.heading} data-animate='lines'>
        {ABOUT.heading}
      </h2>
      <div className={styles.body}>
        {ABOUT.paragraphs.map(paragraph => (
          <p key={paragraph} className={styles.copy} data-animate='rise'>
            {paragraph}
          </p>
        ))}
        <h3 className={styles.subheading} data-animate='rise'>
          Toolkit
        </h3>
        <ul className={styles.toolkit}>
          {ABOUT.toolkit.map(tool => (
            <li key={tool} data-animate='rise'>
              {tool}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)
