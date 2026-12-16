'use client'

import { Drawer } from 'components/Drawer/Drawer'
import { Icon } from 'components/Icon/Icon'
import { Home } from 'features/home/Home'
import { DataContext } from 'features/projects/DataContext'
import { SelectedProject } from 'features/projects/SelectedProject'
import { useGestureSupport } from 'hooks/useGestureSupport'
import { usePathname, useRouter } from 'next/navigation'
import { useContext } from 'react'
import { GestureToggle, WindowGestures } from 'react-window-gestures'
import { Project } from 'types'
import styles from './SiteShell.module.css'

export const SiteShell = () => {
  const { projects } = useContext(DataContext)
  const router = useRouter()
  const pathname = usePathname()
  const canUseGestures = useGestureSupport()

  // The URL is the source of truth for the open project, so links can be shared
  const slug = pathname.match(/^\/projects\/([^/]+)/)?.[1]
  const selectedProject =
    (slug && Object.values(projects).find(project => project.slug === slug)) ||
    null

  const handleCloseContent = () => router.push('/', { scroll: false })
  const handleSelectedProject = (item: Project) =>
    router.push(`/projects/${item.slug}`, { scroll: false })

  return (
    // Wraps the shell so the eyes can follow the hand while gestures are on.
    // Off until the visitor asks, so nobody is prompted for their camera on arrival
    <WindowGestures defaultEnabled={false}>
      {/* Only offered on devices with a mouse or trackpad and a camera */}
      {canUseGestures && (
        <div className={styles.controls}>
          {/* The gesture reminder opens upwards, as the toggle sits at the foot of the screen */}
          <GestureToggle
            className={styles.button}
            hintClassName={styles.hint}
            hintPlacement='top'
            aria-label='Gesture control'
          >
            <Icon name='gesture' />
          </GestureToggle>
        </div>
      )}
      {/* Out of reach while the project drawer covers it, so keyboard focus stays in the drawer */}
      <main inert={selectedProject !== null}>
        <Home onSelectProject={handleSelectedProject} />
      </main>
      <Drawer
        show={selectedProject !== null}
        onClose={handleCloseContent}
        scrollKey={selectedProject?.slug}
      >
        {/* Keyed, so moving to the next project starts it afresh */}
        {selectedProject && (
          <SelectedProject
            key={selectedProject.slug}
            selectedProject={selectedProject}
          />
        )}
      </Drawer>
    </WindowGestures>
  )
}
