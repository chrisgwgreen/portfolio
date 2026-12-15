import { JsonLd } from 'components/JsonLd/JsonLd'
import { getProject, getProjects } from 'lib/projects'
import { getDescription } from 'lib/showcase'
import { getProjectJsonLd } from 'lib/structuredData'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { preload } from 'react-dom'

interface Props {
  params: Promise<{ slug: string }>
}

// Static export: only the projects in Firestore at build time get a page
export const dynamicParams = false

export const generateStaticParams = async () =>
  Object.values(await getProjects()).map(({ slug }) => ({ slug }))

export const generateMetadata = async ({
  params
}: Props): Promise<Metadata> => {
  const project = await getProject((await params).slug)

  if (!project) return {}

  const description = getDescription(project)
  const images = project.media.slice(0, 1).map(({ src }) => src)

  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.title,
      description,
      url: `/projects/${project.slug}`,
      images
    },
    twitter: { card: 'summary_large_image', images }
  }
}

// The open project is rendered by the shared (site) layout from the URL
const ProjectPage = async ({ params }: Props) => {
  const project = await getProject((await params).slug)

  if (!project) notFound()

  // The hero only renders once the page's JavaScript runs, so start fetching
  // it from the HTML instead of waiting
  const [hero] = project.media
  if (hero) preload(hero.src, { as: 'image', fetchPriority: 'high' })

  return <JsonLd data={getProjectJsonLd(project)} />
}

export default ProjectPage
