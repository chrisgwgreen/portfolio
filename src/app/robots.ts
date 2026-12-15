import type { MetadataRoute } from 'next'
import { SITE_URL } from 'utils'

// Static export: written to out/ at build time
export const dynamic = 'force-static'

// Everything is public, AI crawlers included, so they can find and cite the work
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: '*', allow: '/' },
  sitemap: `${SITE_URL}/sitemap.xml`
})

export default robots
