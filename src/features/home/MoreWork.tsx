import { ProjectList } from 'features/projects/ProjectList'
import { Project } from 'types'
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
      <h2 id='more-work-heading' className={styles.heading} data-animate='lines'>
        More work
      </h2>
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
