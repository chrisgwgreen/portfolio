'use client'

import { Wave } from 'components/Wave/Wave'
import { EditableList } from 'features/editor/Editable'
import { useEditor, useShowDrafts } from 'features/editor/context'
import { ReactNode } from 'react'
import { Project } from 'types'
import { TECH } from './caseStudy'
import { Placeholder } from './CaseSection'
import styles from './ProjectTech.module.css'

interface Props {
  project: Project
  number: number
  // The editor's controls for the band
  tools?: ReactNode
}

// What it was built with, as a dark band like the home page's about section
export const ProjectTech = ({ project, number, tools }: Props) => {
  const { id, type, stack = [], parts = [] } = project
  const { isEditing, api } = useEditor()
  const showDrafts = useShowDrafts()
  const lists = [
    { field: 'stack' as const, label: 'Stack', items: stack, prompt: TECH.stackPrompt },
    // Parts only apply to hardware
    ...(type === 'hardware'
      ? [{ field: 'parts' as const, label: 'Parts', items: parts, prompt: TECH.partsPrompt }]
      : [])
  ].filter(({ items }) => items.length > 0 || showDrafts)

  if (lists.length === 0) return null

  return (
    <section className={styles.tech} aria-labelledby='case-tech-heading'>
      {/* Rises out of the section above, into this band */}
      <div className={styles.edge}>
        <Wave isDark />
      </div>
      <div className={styles.inner}>
        <div className={styles.head}>
          <span className={styles.number} aria-hidden='true' data-animate='rise'>
            {String(number).padStart(2, '0')}
          </span>
          <h2 id='case-tech-heading' className={styles.heading} data-animate='lines'>
            {TECH.heading}
          </h2>
        </div>
        <div className={styles.lists}>
          {lists.map(({ field, label, items, prompt }) => (
            <div key={label} className={styles.group}>
              <h3 className={styles.subheading} data-animate='rise'>
                {label}
              </h3>
              {items.length > 0 || isEditing ? (
                <EditableList
                  label={label}
                  items={items}
                  onSave={next => id && api?.saveProject(id, { [field]: next })}
                >
                  <ul className={styles.list}>
                    {items.map(item => (
                      <li key={item} data-animate='rise'>
                        {item}
                      </li>
                    ))}
                  </ul>
                </EditableList>
              ) : (
                <Placeholder>{prompt}</Placeholder>
              )}
            </div>
          ))}
        </div>
        {tools && <div className={styles.tools}>{tools}</div>}
      </div>
    </section>
  )
}
