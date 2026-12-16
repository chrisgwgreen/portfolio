'use client'

import { Projects } from 'lib/projects'
import { createContext, ReactNode, useState } from 'react'
import { SiteContent } from 'types'

interface DataContextProps {
  projects: Projects
  // As built, which decides which projects have a page of their own
  builtProjects: Projects
  // The home page copy
  site: SiteContent
  // The editor swaps in live Firestore data, so edits show without a rebuild
  setLiveProjects: (projects: Projects | null) => void
  setLiveSite: (site: SiteContent | null) => void
}

interface Props {
  projects: Projects
  site: SiteContent
  children: ReactNode
}

export const DataContext = createContext<DataContextProps>(
  {} as DataContextProps
)

export const DataProvider = (props: Props) => {
  const { projects, site, children } = props
  const [liveProjects, setLiveProjects] = useState<Projects | null>(null)
  const [liveSite, setLiveSite] = useState<SiteContent | null>(null)

  return (
    <DataContext.Provider
      value={{
        projects: liveProjects ?? projects,
        builtProjects: projects,
        site: liveSite ?? site,
        setLiveProjects,
        setLiveSite
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export const DataConsumer = DataContext.Consumer
