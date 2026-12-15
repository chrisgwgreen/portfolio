import { Wave } from 'components/Wave/Wave'
import { Project } from 'types'
import { IS_DRAFTING, TECH } from './caseStudy'
import { Placeholder } from './CaseSection'
import styles from './ProjectTech.module.css'

interface Props {
  project: Project
  number: number
}

// What it was built with, as a dark band like the home page's about section
export const ProjectTech = ({ project, number }: Props) => {
  const { type, stack = [], parts = [] } = project
  const lists = [
    { label: 'Stack', items: stack, prompt: TECH.stackPrompt },
    // Parts only apply to hardware
    ...(type === 'hardware'
      ? [{ label: 'Parts', items: parts, prompt: TECH.partsPrompt }]
      : [])
  ].filter(({ items }) => items.length > 0 || IS_DRAFTING)

  if (lists.length === 0) return null

  return (
    <section className={styles.tech} aria-labelledby='case-tech-heading'>
      {/* Rises out of the section above, into this band */}
      <div className={styles.edge}>
        <Wave isDark />
      </div>
      <div className={styles.inner}>
        <div className={styles.head}>
          <span className={styles.number} aria-hidden='true' data-animate='rise'>
            {String(number).padStart(2, '0')}
          </span>
          <h2 id='case-tech-heading' className={styles.heading} data-animate='lines'>
            {TECH.heading}
          </h2>
        </div>
        <div className={styles.lists}>
          {lists.map(({ label, items, prompt }) => (
            <div key={label} className={styles.group}>
              <h3 className={styles.subheading} data-animate='rise'>
                {label}
              </h3>
              {items.length > 0 ? (
                <ul className={styles.list}>
                  {items.map(item => (
                    <li key={item} data-animate='rise'>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <Placeholder>{prompt}</Placeholder>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
