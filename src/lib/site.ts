import { DEFAULT_SITE } from 'features/home/content'
import { doc, getDoc, getFirestore } from 'firebase/firestore'
import { cache } from 'react'
import { SiteContent } from 'types'
import { getFirebaseApp } from './firebase'

// Where the home page copy lives in Firestore
export const SITE_DOC = ['site', 'home'] as const

// Stored copy over the defaults, a section at a time, so a field that's
// never been edited keeps its original text
export const toSite = (data?: Partial<SiteContent>): SiteContent => ({
  intro: { ...DEFAULT_SITE.intro, ...data?.intro },
  about: { ...DEFAULT_SITE.about, ...data?.about },
  moreWork: { ...DEFAULT_SITE.moreWork, ...data?.moreWork },
  contact: { ...DEFAULT_SITE.contact, ...data?.contact },
  clients: { ...DEFAULT_SITE.clients, ...data?.clients }
})

// cache() shares one Firestore read between the layout and the pages
export const getSite = cache(async (): Promise<SiteContent> => {
  const snapshot = await getDoc(doc(getFirestore(getFirebaseApp()), ...SITE_DOC))

  return toSite(snapshot.data() as Partial<SiteContent> | undefined)
})
