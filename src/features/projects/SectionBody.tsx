'use client'

import { Carousel } from 'components/Carousel/Carousel'
import { ModelViewer } from 'components/ModelViewer/ModelViewer'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { parseYouTubeUrl } from 'lib/youtube'
import { ProjectSection } from 'types'
import { Paragraphs, Placeholder } from './CaseSection'
import { getSectionPrompt } from './caseStudy'
import { ProjectGallery } from './ProjectGallery'
import { VideoPoster } from './VideoPoster'

interface Props {
  section: ProjectSection
  // What the media is of, for its accessible names, e.g. "Fo-xy: Base"
  label: string
  // Saves changes to the copy, while editing
  onChange: (fields: Partial<ProjectSection>) => unknown
}

// A section's images, carousel, video or 3D model, if it has one, then its copy
export const SectionBody = ({ section, label, onChange }: Props) => {
  const { kind, heading, copy, images = [], maxHeight, crop, autoplay, video, model, upAxis } = section
  const { isEditing } = useEditor()
  const showDrafts = useShowDrafts()
  const prompt = getSectionPrompt(section)

  const renderMedia = () => {
    switch (kind) {
      case 'images':
        return images.length > 0 && <ProjectGallery media={images} title={label} maxHeight={maxHeight} crop={crop} />
      case 'carousel':
        return images.length > 0 && <Carousel images={images} label={label} maxHeight={maxHeight} crop={crop} autoplay={autoplay} />
      case 'video': {
        const parsed = video && parseYouTubeUrl(video)
        if (parsed) return <VideoPoster video={parsed} label={label} />
        // Links that aren't YouTube are left out rather than shown broken
        return video && showDrafts && <Placeholder>That link isn’t a YouTube video.</Placeholder>
      }
      case 'model':
        return model && <ModelViewer url={model} label={label} upAxis={upAxis} />
    }
  }

  return (
    <>
      {renderMedia()}
      {copy || isEditing ? (
        <Paragraphs
          text={copy ?? ''}
          label={`${heading} copy`}
          prompt={prompt}
          onSave={next => onChange({ copy: next || undefined })}
        />
      ) : (
        // Media with nothing written about it yet
        showDrafts && <Placeholder>{prompt}</Placeholder>
      )}
    </>
  )
}
