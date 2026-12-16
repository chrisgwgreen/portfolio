'use client'

import { Editable, EditableList } from 'features/editor/Editable'
import { useSiteSection } from 'features/editor/context'
import styles from './Intro.module.css'

// Who this is and what they do, in one screen
export const Intro = () => {
  const [intro, save] = useSiteSection('intro')

  return (
    <section id='intro' className={styles.intro} aria-labelledby='intro-heading'>
      <Editable
        as='h1'
        id='intro-heading'
        className={styles.headline}
        data-animate='lines'
        label='Headline'
        value={intro.headline}
        onSave={headline => save({ headline })}
      />
      <div className={styles.details}>
        <Editable
          as='p'
          className={styles.copy}
          data-animate='rise'
          multiline
          label='Introduction'
          value={intro.copy}
          onSave={copy => save({ copy })}
        />
        <EditableList
          className={styles.copy}
          label='What I do'
          items={intro.disciplines}
          onSave={disciplines => save({ disciplines })}
        >
          <ul className={styles.disciplines} aria-label='What I do'>
            {intro.disciplines.map(discipline => (
              <li key={discipline} data-animate='rise'>
                {discipline}
              </li>
            ))}
          </ul>
        </EditableList>
      </div>
    </section>
  )
}
