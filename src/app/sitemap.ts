import { getProjects } from 'lib/projects'
import { getProjectUrl } from 'lib/structuredData'
import type { MetadataRoute } from 'next'
import { SITE_URL } from 'utils'

// Static export: written to out/ at build time
export const dynamic = 'force-static'

// Lists every project in Firestore
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const projects = Object.values(await getProjects())

  return [
    { url: SITE_URL, priority: 1 },
    ...projects.map(project => ({
      url: getProjectUrl(project),
      // Featured projects lead the home page, so they lead here too
      priority: project.featured ? 0.8 : 0.6
    }))
  ]
}

export default sitemap
