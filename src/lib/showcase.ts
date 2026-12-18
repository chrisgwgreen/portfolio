import { Project, ProjectType } from 'types'
import { SITE_NAME } from 'utils'

// Projects without a year sort last, keeping their Firestore order
const byNewest = (a: Project, b: Project) => (b.year ?? 0) - (a.year ?? 0)

// The order set by dragging tiles, then newest first for any not yet placed
const byRowOrder = (a: Project, b: Project) =>
  (a.order ?? Infinity) - (b.order ?? Infinity) || byNewest(a, b)

// The project a type's home page section leads with, and the rest of that
// type in their row's order. A `featured` flag wins over the newest, and
// reordering the row never changes which one leads. Experiments are only an
// extra row, so none of them leads
export const getShowcase = (projects: Project[], type: ProjectType) => {
  const ofType = projects.filter(project => project.type === type)
  const featured =
    type === 'lab'
      ? undefined
      : (ofType.find(project => project.featured) ?? [...ofType].sort(byNewest)[0])

  return {
    featured,
    others: ofType.filter(project => project !== featured).sort(byRowOrder)
  }
}

// Most projects still have placeholder copy, which shouldn't be shown as a description
export const hasCopy = ({ copy = '' }: Project) => {
  const text = copy.trim()

  return text !== '' && !/^(copy to come|lorem ipsum)/i.test(text)
}

const DESCRIPTION_LENGTH = 160

// A short description for link previews, search results and AI tools. Falls
// back to a plain line while a project only has placeholder copy
export const getDescription = (project: Project) => {
  const { title, type, summary, copy } = project

  if (!hasCopy(project)) {
    const kind = type === 'lab' ? 'an experiment' : `a ${type} project`
    return summary || `${title}: ${kind} by ${SITE_NAME}`
  }

  const text = copy.trim()

  // Link previews cut off around 160 characters, so end on a whole word
  return text.length > DESCRIPTION_LENGTH
    ? `${text.slice(0, DESCRIPTION_LENGTH).replace(/\s+\S*$/, '')}…`
    : text
}
