'use client'

import { useEditor } from 'features/editor/context'
import dynamic from 'next/dynamic'
import { ProjectSection as Section } from 'types'
import { CaseSection, Paragraphs } from './CaseSection'
import { getSectionPrompt, isSectionEmpty } from './caseStudy'
import { DeepDive } from './DeepDive'
import { SectionBody } from './SectionBody'

// Only downloaded while editing
const SectionTools = dynamic(() => import('features/editor/SectionTools'), { ssr: false })

interface Props {
  section: Section
  number: number
  // At the very top or bottom, so it can't move further that way
  isFirst: boolean
  isLast: boolean
  projectTitle: string
  projectSlug: string
  // Saves changes to this section, while editing
  onChange: (fields: Partial<Section>) => unknown
  onMove: (by: -1 | 1) => unknown
  onRemove: () => unknown
}

// One of a case study's sections: a heading, then its images, carousel,
// video or 3D model, if it has one, then its copy. A deep dive has topics instead
export const ProjectSection = (props: Props) => {
  const { section, number, isFirst, isLast, projectTitle, projectSlug, onChange, onMove, onRemove } = props
  const { id, kind, heading, copy } = section
  const { isEditing } = useEditor()
  const prompt = getSectionPrompt(section)
  const label = `${projectTitle}: ${heading}`

  return (
    <CaseSection
      id={id}
      number={number}
      heading={heading}
      onSaveHeading={next => next && onChange({ heading: next })}
      prompt={prompt}
      isEmpty={isSectionEmpty(section)}
      isWide={kind === 'parallax' || kind === 'parallaxRide' || kind === 'filmStrip'}
    >
      {kind === 'deepDive' ? (
        <>
          {/* An optional intro, then the topics */}
          {(copy || isEditing) && (
            <Paragraphs
              text={copy ?? ''}
              label={`${heading} intro`}
              prompt={prompt}
              onSave={next => onChange({ copy: next || undefined })}
            />
          )}
          <DeepDive
            section={section}
            projectTitle={projectTitle}
            projectSlug={projectSlug}
            onChange={onChange}
          />
        </>
      ) : (
        <SectionBody section={section} label={label} onChange={onChange} />
      )}
      {isEditing && (
        <SectionTools
          section={section}
          folder={`projects/${projectSlug}`}
          isFirst={isFirst}
          isLast={isLast}
          onChange={onChange}
          onMove={onMove}
          onRemove={onRemove}
        />
      )}
    </CaseSection>
  )
}
