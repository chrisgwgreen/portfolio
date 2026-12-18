'use client'

import { Editable } from 'features/editor/Editable'
import { useEditor, useSiteSection } from 'features/editor/context'
import { ProjectList } from 'features/projects/ProjectList'
import { Project } from 'types'
import styles from './MoreWork.module.css'

interface Props {
  software: Project[]
  hardware: Project[]
  lab: Project[]
  onSelectProject: (project: Project) => void
}

// Everything that isn't featured, as rows that scroll sideways
export const MoreWork = (props: Props) => {
  const { software, hardware, lab, onSelectProject } = props
  const [moreWork, save] = useSiteSection('moreWork')
  // While editing, empty rows show too, so their first project can be added
  const { isEditing } = useEditor()

  return (
    <section className={styles.moreWork} aria-labelledby='more-work-heading'>
      <div className={styles.intro}>
        <Editable
          as='h2'
          id='more-work-heading'
          className={styles.heading}
          data-animate='lines'
          label='More work heading'
          value={moreWork.heading}
          onSave={heading => save({ heading })}
        />
        <Editable
          as='p'
          className={styles.copy}
          data-animate='rise'
          multiline
          label='More work introduction'
          value={moreWork.copy}
          onSave={copy => save({ copy })}
        />
      </div>
      {(software.length > 0 || isEditing) && (
        <ProjectList
          title='Software'
          type='web'
          items={software}
          handleSelectedProject={onSelectProject}
        />
      )}
      {(hardware.length > 0 || isEditing) && (
        <ProjectList
          title='Hardware'
          type='hardware'
          items={hardware}
          handleSelectedProject={onSelectProject}
        />
      )}
      {(lab.length > 0 || isEditing) && (
        <ProjectList
          title='Experiments'
          type='lab'
          items={lab}
          handleSelectedProject={onSelectProject}
        />
      )}
    </section>
  )
}
