'use client'

import { Drawer } from 'components/Drawer/Drawer'
import { Icon } from 'components/Icon/Icon'
import { Home } from 'features/home/Home'
import { DataContext } from 'features/projects/DataContext'
import { SelectedProject } from 'features/projects/SelectedProject'
import { EditorContext, EditorState } from 'features/editor/context'
import { useEditorFlag } from 'features/editor/session'
import { useGestureSupport } from 'hooks/useGestureSupport'
import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useContext, useState } from 'react'
import { GestureToggle, WindowGestures } from 'react-window-gestures'
import { Project } from 'types'
import { GestureStatus } from './GestureStatus'
import styles from './SiteShell.module.css'

// Only downloaded in a browser that has signed in on /admin
const Editor = dynamic(() => import('features/editor/Editor'), { ssr: false })

export const SiteShell = () => {
  const { projects, builtProjects } = useContext(DataContext)
  const router = useRouter()
  const pathname = usePathname()
  const canUseGestures = useGestureSupport()
  const isEditorBrowser = useEditorFlag()
  const [editor, setEditor] = useState<EditorState>({ isEditing: false, api: null })
  // A project the editor opened that has no built page yet, so no URL to go to
  const [draftSlug, setDraftSlug] = useState<string | null>(null)

  // The URL is the source of truth for the open project, so links can be shared
  const slug = pathname.match(/^\/projects\/([^/]+)/)?.[1] ?? draftSlug
  const selectedProject =
    (slug && Object.values(projects).find(project => project.slug === slug)) ||
    null

  const handleCloseContent = () => {
    setDraftSlug(null)
    if (pathname !== '/') router.push('/', { scroll: false })
  }
  const openProject = useCallback(
    (projectSlug: string) => {
      if (Object.values(builtProjects).some(project => project.slug === projectSlug)) {
        router.push(`/projects/${projectSlug}`, { scroll: false })
      } else {
        // Shown in the drawer, but the URL stays put until it's published
        setDraftSlug(projectSlug)
      }
    },
    [builtProjects, router]
  )
  const handleSelectedProject = (item: Project) => openProject(item.slug)

  return (
    // Wraps the shell so the eyes can follow the hand while gestures are on.
    // Off until the visitor asks, so nobody is prompted for their camera on arrival.
    // Its loading and error messages are shown by GestureStatus instead, in the site's style
    <WindowGestures defaultEnabled={false} status={false}>
      <EditorContext.Provider value={editor}>
        {isEditorBrowser && (
          <Editor onChange={setEditor} onOpenProject={openProject} />
        )}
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
            <GestureStatus />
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
      </EditorContext.Provider>
    </WindowGestures>
  )
}
