import { ProjectList } from 'features/projects/ProjectList'
import { Project } from 'types'
import { MORE_WORK } from './content'
import styles from './MoreWork.module.css'

interface Props {
  software: Project[]
  hardware: Project[]
  onSelectProject: (project: Project) => void
}

// Everything that isn't featured, as rows that scroll sideways
export const MoreWork = (props: Props) => {
  const { software, hardware, onSelectProject } = props

  return (
    <section className={styles.moreWork} aria-labelledby='more-work-heading'>
      <div className={styles.intro}>
        <h2 id='more-work-heading' className={styles.heading} data-animate='lines'>
          {MORE_WORK.heading}
        </h2>
        <p className={styles.copy} data-animate='rise'>
          {MORE_WORK.copy}
        </p>
      </div>
      {software.length > 0 && (
        <ProjectList
          title='Software'
          items={software}
          handleSelectedProject={onSelectProject}
        />
      )}
      {hardware.length > 0 && (
        <ProjectList
          title='Hardware'
          items={hardware}
          handleSelectedProject={onSelectProject}
        />
      )}
    </section>
  )
}
