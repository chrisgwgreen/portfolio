'use client'

import { Carousel } from 'components/Carousel/Carousel'
import { CompareCarousel } from 'components/Compare/CompareCarousel'
import { FilmStrip } from 'components/FilmStrip/FilmStrip'
import { FilmStripImage } from 'components/FilmStrip/FilmStripImage'
import { ModelCarousel } from 'components/ModelViewer/ModelCarousel'
import { Parallax } from 'components/Parallax/Parallax'
import { ParallaxLayers } from 'components/Parallax/ParallaxLayers'
import { ParallaxRide } from 'components/Parallax/ParallaxRide'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { parseYouTubeUrl } from 'lib/youtube'
import { Media, ProjectSection } from 'types'
import { Paragraphs, Placeholder } from './CaseSection'
import { getCompleteComparisons, getModels, getSectionPrompt } from './caseStudy'
import { ProjectGallery } from './ProjectGallery'
import { VideoPoster } from './VideoPoster'

interface Props {
  section: ProjectSection
  // What the media is of, for its accessible names, e.g. "Fo-xy: Base"
  label: string
  // Saves changes to the copy, while editing
  onChange: (fields: Partial<ProjectSection>) => unknown
}

// A section's images, carousel, comparison, video, 3D model, film strip or
// parallax scene, if it has one, then its copy
export const SectionBody = ({ section, label, onChange }: Props) => {
  const { kind, heading, copy, images = [], maxHeight, crop, autoplay, video, strip, frames, rider } = section
  const { isEditing } = useEditor()
  const showDrafts = useShowDrafts()
  const prompt = getSectionPrompt(section)
  // A parallax ride's bike, as tiles in front of its scenery, back to front
  const riderParts: Media[] = [
    rider?.shadow && { type: 'image' as const, src: rider.shadow, description: 'The bike’s shadow, on the road' },
    rider?.wheel && { type: 'image' as const, src: rider.wheel, description: 'A wheel, used for both, turned as it rides' },
    rider?.body && { type: 'image' as const, src: rider.body, description: 'The bike, in front of its wheels' }
  ].filter(part => !!part)

  const renderMedia = () => {
    switch (kind) {
      case 'images':
        return images.length > 0 && <ProjectGallery media={images} title={label} maxHeight={maxHeight} crop={crop} />
      case 'carousel':
        return images.length > 0 && <Carousel images={images} label={label} maxHeight={maxHeight} crop={crop} autoplay={autoplay} />
      case 'compare': {
        const comparisons = getCompleteComparisons(section)
        return comparisons.length > 0 && <CompareCarousel comparisons={comparisons} label={label} maxHeight={maxHeight} />
      }
      case 'video': {
        const parsed = video && parseYouTubeUrl(video)
        if (parsed) return <VideoPoster video={parsed} label={label} />
        // Links that aren't YouTube are left out rather than shown broken
        return video && showDrafts && <Placeholder>That link isn’t a YouTube video.</Placeholder>
      }
      case 'model': {
        const models = getModels(section)
        return models.length > 0 && <ModelCarousel models={models} label={label} />
      }
      case 'filmStrip':
        return strip && <FilmStrip strip={strip} frames={frames ?? []} label={label} />
      case 'parallax':
        return images.length > 0 && <Parallax layers={images} label={label} />
      case 'parallaxRide':
        return (images.length > 0 || rider?.body) && <ParallaxRide layers={images} rider={rider} label={label} />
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
      {/* What a parallax scene or film strip is made from, after the copy on how it was made */}
      {kind === 'parallax' && images.length > 1 && <ParallaxLayers layers={images} label={label} />}
      {kind === 'parallaxRide' && images.length + riderParts.length > 1 && (
        <ParallaxLayers layers={[...images, ...riderParts]} label={label} />
      )}
      {kind === 'filmStrip' && strip && <FilmStripImage strip={strip} />}
    </>
  )
}
