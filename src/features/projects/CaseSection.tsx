'use client'

import { Editable } from 'features/editor/Editable'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { ReactNode } from 'react'
import { toParagraphs } from './caseStudy'
import styles from './CaseSection.module.css'

interface Props {
  id: string
  number: number
  heading: string
  // Makes the heading editable, e.g. a video's title
  onSaveHeading?: (heading: string) => unknown
  // What to write here, shown in place of an empty section while drafting
  prompt: string
  isEmpty: boolean
  children?: ReactNode
  // The editor's controls for the section, after its content
  tools?: ReactNode
  // The heading above rather than beside, so media can run the full width
  isWide?: boolean
}

// A numbered case study section: the heading in a narrow column, the copy
// beside it, as on the home page's about band
export const CaseSection = (props: Props) => {
  const { id, number, heading, onSaveHeading, prompt, isEmpty, children, tools, isWide } = props
  const showDrafts = useShowDrafts()
  const { isEditing } = useEditor()

  if (isEmpty && !showDrafts) return null

  return (
    <section
      className={isWide ? `${styles.section} ${styles.wide}` : styles.section}
      aria-labelledby={`case-${id}-heading`}>
      <div className={styles.head}>
        <span className={styles.number} aria-hidden='true' data-animate='rise'>
          {String(number).padStart(2, '0')}
        </span>
        {onSaveHeading ? (
          <Editable
            as='h2'
            id={`case-${id}-heading`}
            className={styles.heading}
            data-animate='lines'
            label='Section heading'
            value={heading}
            onSave={onSaveHeading}
          />
        ) : (
          <h2 id={`case-${id}-heading`} className={styles.heading} data-animate='lines'>
            {heading}
          </h2>
        )}
      </div>
      <div className={styles.body}>
        {/* While editing, an empty section shows its fields to type into instead */}
        {isEmpty && !(isEditing && children) ? <Placeholder>{prompt}</Placeholder> : children}
        {tools}
      </div>
    </section>
  )
}

// Only shown while drafting or editing: a note of what's still to be written
export const Placeholder = ({ children }: { children: ReactNode }) => (
  <p className={styles.placeholder}>
    <strong>To write:</strong> {children}
  </p>
)

interface ParagraphsProps {
  text: string
  // Makes the text editable, with the label and prompt shown while it's empty
  onSave?: (text: string) => unknown
  label?: string
  prompt?: string
}

// Copy split into paragraphs on blank lines, or one block to edit
export const Paragraphs = ({ text, onSave, label = 'Copy', prompt }: ParagraphsProps) => {
  const { isEditing } = useEditor()

  if (isEditing && onSave) {
    return (
      <Editable
        as='div'
        className={styles.copy}
        multiline
        label={label}
        placeholder={prompt}
        value={text}
        onSave={onSave}
      />
    )
  }

  return toParagraphs(text).map(paragraph => (
    <p key={paragraph} className={styles.copy} data-animate='rise'>
      {paragraph}
    </p>
  ))
}
