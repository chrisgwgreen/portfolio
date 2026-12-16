import { ModelViewer } from 'components/ModelViewer/ModelViewer'
import { ProjectModel } from 'types'
import { CaseSection, Paragraphs, Placeholder } from './CaseSection'
import { IS_DRAFTING, MODEL } from './caseStudy'

interface Props {
  id: string
  number: number
  model: ProjectModel
  projectTitle: string
}

// A case study section for one 3D model: the interactive viewer, then copy
// explaining the design
export const ModelSection = ({ id, number, model, projectTitle }: Props) => {
  const { url, title, copy, upAxis } = model

  return (
    <CaseSection
      id={id}
      number={number}
      heading={title || MODEL.heading}
      prompt={MODEL.prompt}
      isEmpty={false}
    >
      <ModelViewer
        url={url}
        label={title ? `${projectTitle}: ${title}` : projectTitle}
        upAxis={upAxis}
      />
      {copy ? (
        <Paragraphs text={copy} />
      ) : (
        IS_DRAFTING && <Placeholder>{MODEL.copyPrompt}</Placeholder>
      )}
    </CaseSection>
  )
}
