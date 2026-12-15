import { Project, ProjectType } from 'types'
import { SITE_NAME } from 'utils'

// Projects without a year sort last, keeping their Firestore order
const byNewest = (a: Project, b: Project) => (b.year ?? 0) - (a.year ?? 0)

// The project a type's home page section leads with, and the rest of that type
// newest first. A `featured` flag wins over the newest
export const getShowcase = (projects: Project[], type: ProjectType) => {
  const ofType = projects.filter(project => project.type === type).sort(byNewest)
  const featured = ofType.find(project => project.featured) ?? ofType[0]

  return {
    featured,
    others: ofType.filter(project => project !== featured)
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
    return summary || `${title}: a ${type} project by ${SITE_NAME}`
  }

  const text = copy.trim()

  // Link previews cut off around 160 characters, so end on a whole word
  return text.length > DESCRIPTION_LENGTH
    ? `${text.slice(0, DESCRIPTION_LENGTH).replace(/\s+\S*$/, '')}…`
    : text
}
