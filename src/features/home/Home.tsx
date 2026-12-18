'use client'

import { Footer } from 'components/Footer/Footer'
import { Wave } from 'components/Wave/Wave'
import { useEditor } from 'features/editor/context'
import { DataContext } from 'features/projects/DataContext'
import { useReveal } from 'hooks/useReveal'
import { getShowcase } from 'lib/showcase'
import { useContext, useRef } from 'react'
import { Project } from 'types'
import { About } from './About'
import { Clients } from './Clients'
import { Contact } from './Contact'
import { FeaturedProject } from './FeaturedProject'
import { Hero } from './Hero'
import styles from './Home.module.css'
import { Intro } from './Intro'
import { MoreWork } from './MoreWork'

interface Props {
  onSelectProject: (project: Project) => void
}

export const Home = ({ onSelectProject }: Props) => {
  const container = useRef<HTMLDivElement>(null)
  const { projects } = useContext(DataContext)

  const all = Object.values(projects ?? {})
  const software = getShowcase(all, 'web')
  const hardware = getShowcase(all, 'hardware')
  const lab = getShowcase(all, 'lab')

  const { isEditing } = useEditor()

  useReveal(container, { isPaused: isEditing })

  return (
    <div ref={container}>
      <Hero />
      <Intro />
      <Clients />
      <About />
      <div id='work' className={styles.work}>
        {/* Rises out of the dark about band above, into the work */}
        <div className={styles.edge}>
          <Wave />
        </div>
        <FeaturedProject
          id='latest-software'
          label='Latest software'
          project={software.featured}
        />
        <FeaturedProject
          id='latest-hardware'
          label='Latest hardware'
          project={hardware.featured}
          isReversed
        />
        <FeaturedProject
          id='latest-experiment'
          label='Latest experiment'
          project={lab.featured}
        />
        <MoreWork
          software={software.others}
          hardware={hardware.others}
          lab={lab.others}
          onSelectProject={onSelectProject}
        />
      </div>
      <Contact />
      <Footer />
    </div>
  )
}
