import { Wave } from 'components/Wave/Wave'
import Link from 'next/link'
import { Project } from 'types'
import styles from './NextProject.module.css'

interface Props {
  project?: Project
}

// Ends a case study by leading on to the next one, or to getting in touch
export const NextProject = ({ project }: Props) => (
  <nav className={styles.next} aria-label='More projects'>
    {/* Rises out of the section above, into this band */}
    <div className={styles.edge}>
      <Wave isDark />
    </div>
    <div className={styles.inner}>
      {project && (
        <>
          <p className={styles.label} data-animate='rise'>
            Next project
          </p>
          <Link
            className={styles.title}
            href={`/projects/${project.slug}`}
            scroll={false}
            data-animate='rise'
          >
            {project.title}
          </Link>
        </>
      )}
      <Link className={styles.contact} href='/#contact' data-animate='rise'>
        Got a project in mind? Get in touch
      </Link>
    </div>
  </nav>
)
