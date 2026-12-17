'use client'

import { getKinds, newSectionId, SECTION_KINDS } from 'features/projects/caseStudy'
import { useEffect, useRef, useState } from 'react'
import { ProjectSection, SectionKind } from 'types'
import styles from './tools.module.css'

interface Props {
  // The sections there are, to find the new one once it's saved
  ids: string[]
  // The slices it can go after, in page order
  positions: { id: string; label: string }[]
  onAdd: (section: ProjectSection, after: string) => unknown
  // What's being added, for the controls' names
  noun?: 'section' | 'topic'
}

// Adds a section after any slice of the page, the last by default, then takes
// you to its heading to rename it. Editor only
const AddSection = ({ ids, positions, onAdd, noun = 'section' }: Props) => {
  const [kind, setKind] = useState<SectionKind>('text')
  // Empty for the end of the page, which moves as slices do
  const [after, setAfter] = useState('')
  // The section just added, until it's saved and on the page
  const added = useRef<string | null>(null)

  // Once the new section appears, its heading is selected, ready to type over
  useEffect(() => {
    if (!added.current || !ids.includes(added.current)) return
    const heading = document.getElementById(`case-${added.current}-heading`)
    added.current = null
    if (heading) {
      heading.scrollIntoView({ block: 'center' })
      heading.focus({ preventScroll: true })
      getSelection()?.selectAllChildren(heading)
    }
  }, [ids])

  const handleAdd = () => {
    const id = newSectionId()
    added.current = id
    // A slice that's since been removed falls back to the end
    const isListed = positions.some(position => position.id === after)
    onAdd({ id, kind, heading: SECTION_KINDS[kind].heading }, isListed ? after : (positions.at(-1)?.id ?? ''))
  }

  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <label className={styles.field}>
          New {noun} showing
          <select value={kind} onChange={e => setKind(e.target.value as SectionKind)}>
            {getKinds(noun === 'topic').map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          after
          <select value={after} onChange={e => setAfter(e.target.value)}>
            <option value=''>the end of the page</option>
            {positions.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type='button' className={styles.button} onClick={handleAdd}>
          Add {noun}
        </button>
      </div>
    </div>
  )
}

export default AddSection
