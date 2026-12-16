'use client'

import { DataContext } from 'features/projects/DataContext'
import { IS_DRAFTING } from 'features/projects/caseStudy'
import { createContext, useContext } from 'react'
import { Project, ProjectType, SiteContent } from 'types'

// What the page needs from the editor. Small and always loaded: visitors get
// the default, with editing off. The editor itself, with Firebase, is loaded
// separately and fills this in
export interface EditorApi {
  saveProject: (id: string, fields: Partial<Project>) => Promise<void>
  // Saves a row's order: each project's place in the list
  saveOrder: (ids: string[]) => Promise<void>
  saveSite: (fields: Partial<SiteContent>) => Promise<void>
  // Uploads to Storage and returns the file's download link
  upload: (file: File, folder: string) => Promise<string>
  // Returns the new project's slug
  createProject: (type: ProjectType, title: string) => Promise<string>
  deleteProject: (id: string) => Promise<void>
  // Opens a project, including one created since the last build
  openProject: (slug: string) => void
}

export interface EditorState {
  isEditing: boolean
  api: EditorApi | null
}

export const EditorContext = createContext<EditorState>({ isEditing: false, api: null })

export const useEditor = () => useContext(EditorContext)

// Empty sections show as prompts while drafting locally, and while editing
export const useShowDrafts = () => {
  const { isEditing } = useEditor()
  return IS_DRAFTING || isEditing
}

// One section of the home page copy, and a way to save changes to it
export const useSiteSection = <K extends keyof SiteContent>(key: K) => {
  const { site } = useContext(DataContext)
  const { api } = useEditor()
  const section = site[key]

  // Only the changed fields: Firestore merges them into the stored section,
  // so two quick edits can't overwrite each other with stale copies
  const save = (fields: Partial<SiteContent[K]>) =>
    api?.saveSite({ [key]: fields } as Partial<SiteContent>)

  return [section, save] as const
}
