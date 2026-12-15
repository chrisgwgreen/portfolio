import { ABOUT, CONTACT, INTRO } from 'features/home/content'
import { getProjects } from 'lib/projects'
import { getDescription, getShowcase } from 'lib/showcase'
import { getProfileLinks, getProjectUrl } from 'lib/structuredData'
import { Project } from 'types'
import { AUTHOR_NAME, SITE_NAME } from 'utils'

// Written to out/llms.txt at build time
export const dynamic = 'force-static'

const toItem = (project: Project) =>
  `- [${project.title}](${getProjectUrl(project)}): ${getDescription(project)}`

const toSection = (heading: string, projects: Project[]) =>
  [`## ${heading}`, '', ...projects.map(toItem)].join('\n')

// A plain Markdown summary of the site for AI tools (llmstxt.org), built from
// the same copy and projects as the pages
export const GET = async () => {
  const projects = Object.values(await getProjects())
  const ordered = (type: Project['type']) => {
    const { featured, others } = getShowcase(projects, type)
    return featured ? [featured, ...others] : others
  }

  const contact = [
    `- Email: ${CONTACT.email}`,
    ...getProfileLinks().map(({ label, href }) => `- ${label}: ${href}`)
  ]

  const text = [
    `# ${AUTHOR_NAME} (${SITE_NAME})`,
    `> ${INTRO.headline}. ${INTRO.copy}`,
    ...ABOUT.paragraphs,
    `Toolkit: ${ABOUT.toolkit.join(', ')}.`,
    toSection('Software projects', ordered('web')),
    toSection('Hardware projects', ordered('hardware')),
    ['## Contact', '', CONTACT.copy, '', ...contact].join('\n')
  ].join('\n\n')

  return new Response(`${text}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
}
