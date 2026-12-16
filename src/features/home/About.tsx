'use client'

import { Wave } from 'components/Wave/Wave'
import { Editable, EditableList } from 'features/editor/Editable'
import { useSiteSection } from 'features/editor/context'
import styles from './About.module.css'

export const About = () => {
  const [about, save] = useSiteSection('about')

  return (
    <section id='about' className={styles.about} aria-labelledby='about-heading'>
      {/* Rises out of the section above, into this band */}
      <div className={styles.edge}>
        <Wave isDark />
      </div>
      <div className={styles.inner}>
        <Editable
          as='h2'
          id='about-heading'
          className={styles.heading}
          data-animate='lines'
          label='About heading'
          value={about.heading}
          onSave={heading => save({ heading })}
        />
        <div className={styles.body}>
          <EditableList
            className={styles.copy}
            label='About'
            isParagraphs
            items={about.paragraphs}
            onSave={paragraphs => save({ paragraphs })}
          >
            {about.paragraphs.map(paragraph => (
              <p key={paragraph} className={styles.copy} data-animate='rise'>
                {paragraph}
              </p>
            ))}
          </EditableList>
          <h3 className={styles.subheading} data-animate='rise'>
            Toolkit
          </h3>
          <EditableList
            className={styles.copy}
            label='Toolkit'
            items={about.toolkit}
            onSave={toolkit => save({ toolkit })}
          >
            <ul className={styles.toolkit}>
              {about.toolkit.map(tool => (
                <li key={tool} data-animate='rise'>
                  {tool}
                </li>
              ))}
            </ul>
          </EditableList>
        </div>
      </div>
    </section>
  )
}
