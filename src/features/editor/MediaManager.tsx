'use client'

import { Project } from 'types'
import { useEditor } from './context'
import { ImageManager } from './ImageManager'

interface Props {
  project: Project
}

// A project's main images. The first is the cover, shown on its tile and as
// the first hero image. Editor only
export const MediaManager = ({ project }: Props) => {
  const { api } = useEditor()
  const { id, slug, media } = project

  return (
    <ImageManager
      title='Images · the first is the cover'
      images={media}
      folder={`projects/${slug}`}
      onChange={next => id && api?.saveProject(id, { media: next })}
    />
  )
}
