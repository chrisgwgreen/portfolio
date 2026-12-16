import { DataProvider } from 'features/projects/DataContext'
import { getProjects } from 'lib/projects'
import { getSite } from 'lib/site'
import { ReactNode } from 'react'
import { SiteShell } from './_components/SiteShell'

// Shared by / and /projects/[slug] so the eyes and drawers persist between them;
// the SiteShell reads the URL to decide which project is open
const SiteLayout = async ({ children }: { children: ReactNode }) => {
  const [projects, site] = await Promise.all([getProjects(), getSite()])

  return (
    <DataProvider projects={projects} site={site}>
      <SiteShell />
      {children}
    </DataProvider>
  )
}

export default SiteLayout
