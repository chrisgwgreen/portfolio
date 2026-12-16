import { collection, getDocs, getFirestore, query } from 'firebase/firestore'
import { cache } from 'react'
import { Project } from 'types'
import { getFirebaseApp } from './firebase'

export type Projects = Record<string, Project>

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Firestore documents as the site's projects, keyed by document id. Shared by
// the build and the editor's live view
export const toProjects = (
  docs: { id: string; data: () => unknown }[],
  // The build stops on a clash; the editor only warns, so it keeps working
  { strict = true } = {}
): Projects => {
  const projects: Projects = {}
  const slugs = new Set<string>()

  docs.forEach(doc => {
    const data = doc.data() as Project
    // An optional `slug` field in Firestore keeps a URL stable if the title changes
    const slug = data.slug || slugify(data.title)

    if (slugs.has(slug)) {
      const message = `Two projects share the URL /projects/${slug}`
      if (strict) throw new Error(message)
      console.warn(message)
    }

    slugs.add(slug)
    projects[doc.id] = { ...data, id: doc.id, slug }
  })

  // Strip Firestore class instances (e.g. Timestamps) so the data can be passed to client components
  return JSON.parse(JSON.stringify(projects))
}

// cache() shares one Firestore read between a page, its layout and its metadata
export const getProjects = cache(async (): Promise<Projects> => {
  const db = getFirestore(getFirebaseApp())
  const snapshot = await getDocs(query(collection(db, 'projects')))

  return toProjects(snapshot.docs)
})

export const getProject = async (slug: string) =>
  Object.values(await getProjects()).find(project => project.slug === slug)
