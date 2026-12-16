import { SwipeList } from 'components/SwipeList/SwipeList'
import { Project } from 'types'
import styles from './ProjectList.module.css'
import { ProjectTile } from './ProjectTile'

interface Props {
  title: string
  items: Project[]
  handleSelectedProject: (item: Project) => void
}

export const ProjectList = (props: Props) => {
  const { title, items, handleSelectedProject } = props

  const menuItems =
    items &&
    items.map((item: Project) => (
      <ProjectTile
        key={`project-list-tile-${item.title}`}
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
      <SwipeList>{menuItems}</SwipeList>
    </div>
  )
}
