'use client'

import { Placeholder } from 'features/projects/CaseSection'
import { SectionBody } from 'features/projects/SectionBody'
import { ProjectSection } from 'types'
import AddSection from './AddSection'
import { Editable } from './Editable'
import SectionTools from './SectionTools'
import styles from './DeepDiveEditor.module.css'

interface Props {
  section: ProjectSection
  projectTitle: string
  // The Storage folder to upload to
  folder: string
  onChange: (fields: Partial<ProjectSection>) => unknown
}

// A deep dive while editing: every topic open, each with its heading, content
// and tools, and a way to add more. Editor only
const DeepDiveEditor = ({ section, projectTitle, folder, onChange }: Props) => {
  const topics = section.topics ?? []
  const saveTopics = (next: ProjectSection[]) => onChange({ topics: next })

  const changeTopic = (id: string, fields: Partial<ProjectSection>) =>
    saveTopics(topics.map(topic => (topic.id === id ? { ...topic, ...fields } : topic)))

  const moveTopic = (index: number, by: -1 | 1) =>
    saveTopics(topics.toSpliced(index, 1).toSpliced(index + by, 0, topics[index]))

  return (
    <div className={styles.editor}>
      {topics.length === 0 && <Placeholder>No topics yet. Add the first one below.</Placeholder>}
      {topics.map((topic, index) => (
        <div key={topic.id} className={styles.topic}>
          <Editable
            as='h3'
            id={`case-${topic.id}-heading`}
            className={styles.heading}
            label='Topic heading'
            value={topic.heading}
            onSave={next => next && changeTopic(topic.id, { heading: next })}
          />
          <Editable
            as='p'
            className={styles.teaser}
            label='Topic teaser'
            placeholder='A one-line teaser, shown under the name while it’s closed: why it’s worth opening'
            value={topic.teaser ?? ''}
            onSave={next => changeTopic(topic.id, { teaser: next || undefined })}
          />
          <SectionBody
            section={topic}
            label={`${projectTitle}: ${topic.heading}`}
            onChange={fields => changeTopic(topic.id, fields)}
          />
          <SectionTools
            section={topic}
            folder={folder}
            isTopic
            isFirst={index === 0}
            isLast={index === topics.length - 1}
            onChange={fields => changeTopic(topic.id, fields)}
            onMove={by => moveTopic(index, by)}
            onRemove={() => saveTopics(topics.filter(other => other.id !== topic.id))}
          />
        </div>
      ))}
      <AddSection
        noun='topic'
        ids={topics.map(({ id }) => id)}
        positions={topics.map(({ id, heading }) => ({ id, label: heading }))}
        onAdd={(topic, after) =>
          saveTopics(topics.toSpliced(topics.findIndex(({ id }) => id === after) + 1, 0, topic))
        }
      />
    </div>
  )
}

export default DeepDiveEditor
