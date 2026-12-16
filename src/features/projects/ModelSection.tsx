'use client'

import { ModelViewer } from 'components/ModelViewer/ModelViewer'
import { useEditor, useShowDrafts } from 'features/editor/context'
import dynamic from 'next/dynamic'
import { ProjectModel } from 'types'
import { CaseSection, Paragraphs, Placeholder } from './CaseSection'
import { MODEL } from './caseStudy'

// Only downloaded while editing
const ItemTools = dynamic(() => import('features/editor/ItemTools'), { ssr: false })

interface Props {
  id: string
  number: number
  model: ProjectModel
  projectTitle: string
  // Saves changes to this model, while editing
  onChange: (fields: Partial<ProjectModel>) => unknown
  onRemove: () => unknown
}

// A case study section for one 3D model: the interactive viewer, then copy
// explaining the design
export const ModelSection = ({ id, number, model, projectTitle, onChange, onRemove }: Props) => {
  const { url, title, copy, upAxis } = model
  const { isEditing } = useEditor()
  const showDrafts = useShowDrafts()

  return (
    <CaseSection
      id={id}
      number={number}
      heading={title || MODEL.heading}
      onSaveHeading={next => onChange({ title: next || undefined })}
      prompt={MODEL.prompt}
      isEmpty={false}
    >
      <ModelViewer
        url={url}
        label={title ? `${projectTitle}: ${title}` : projectTitle}
        upAxis={upAxis}
      />
      {copy || isEditing ? (
        <Paragraphs
          text={copy ?? ''}
          label='Model copy'
          prompt={MODEL.copyPrompt}
          onSave={next => onChange({ copy: next || undefined })}
        />
      ) : (
        showDrafts && <Placeholder>{MODEL.copyPrompt}</Placeholder>
      )}
      {isEditing && (
        <ItemTools
          label='3D model'
          url={url}
          upAxis={upAxis}
          onUpAxisChange={next => onChange({ upAxis: next === 'y' ? undefined : next })}
          onRemove={onRemove}
        />
      )}
    </CaseSection>
  )
}
