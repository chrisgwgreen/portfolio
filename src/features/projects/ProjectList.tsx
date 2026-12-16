'use client'

import { SwipeList } from 'components/SwipeList/SwipeList'
import { useEditor } from 'features/editor/context'
import dynamic from 'next/dynamic'
import { Project, ProjectType } from 'types'
import styles from './ProjectList.module.css'
import { ProjectTile } from './ProjectTile'

// Only downloaded while editing
const NewProjectTile = dynamic(() => import('features/editor/NewProjectTile'), { ssr: false })
const ReorderRow = dynamic(() => import('features/editor/ReorderRow'), { ssr: false })

interface Props {
  title: string
  // The row's projects, for adding a new one to it while editing
  type: ProjectType
  items: Project[]
  handleSelectedProject: (item: Project) => void
}

export const ProjectList = (props: Props) => {
  const { title, type, items, handleSelectedProject } = props
  const { isEditing } = useEditor()

  const menuItems = items.map((item: Project) => (
    <ProjectTile
      key={`project-list-tile-${item.slug}`}
      title={item.title}
      subtitle={item.summary}
      img={{
        src: item.media && item.media.length > 0 ? item.media[0].src : ''
      }}
      onClick={() => handleSelectedProject(item)}
    />
  ))

  return (
    <div key={`project-list-${title}`}>
      {/* Rises in with the page's other headings. It's never resized as it
          animates, so nothing below shifts when it appears */}
      <h3 className={styles.title} data-animate='lines'>
        {title}
      </h3>
      {/* While editing, the tiles can be dragged into order, and a new project added */}
      {isEditing ? (
        <ReorderRow
          label={title}
          items={items}
          onOpen={handleSelectedProject}
          after={<NewProjectTile type={type} label={title} />}
        />
      ) : (
        <SwipeList>{menuItems}</SwipeList>
      )}
    </div>
  )
}
