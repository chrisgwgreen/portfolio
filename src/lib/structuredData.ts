import { TYPE_LABELS } from 'features/projects/caseStudy'
import { Project, SiteContent } from 'types'
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from 'utils'
import { getDescription } from './showcase'

// Lets each project point at the same person instead of repeating them
const PERSON_ID = `${SITE_URL}/#person`

export const getProjectUrl = ({ slug }: Project) =>
  `${SITE_URL}/projects/${slug}`

// Profiles are only listed once they're filled in, as on the page
export const getProfileLinks = ({ contact }: SiteContent) =>
  contact.links.filter(({ href }) => href)

// Who the site is by, and what they do, for the home page
export const getPersonJsonLd = (site: SiteContent) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: AUTHOR_NAME,
      url: SITE_URL,
      jobTitle: 'Web app developer and creative technologist',
      description: site.intro.copy,
      knowsAbout: [...site.intro.disciplines, ...site.about.toolkit],
      email: `mailto:${site.contact.email}`,
      sameAs: getProfileLinks(site).map(({ href }) => href)
    },
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      author: { '@id': PERSON_ID }
    }
  ]
})

export const getProjectJsonLd = (project: Project) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: project.title,
  url: getProjectUrl(project),
  description: getDescription(project),
  genre: TYPE_LABELS[project.type],
  image: project.media.map(({ src }) => src),
  // Omitted by JSON.stringify while a project has no year or live link
  dateCreated: project.year?.toString(),
  sameAs: project.link,
  author: { '@type': 'Person', '@id': PERSON_ID, name: AUTHOR_NAME }
})
