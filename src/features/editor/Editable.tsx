'use client'

import { cx } from 'lib/cx'
import { ElementType, HTMLAttributes, KeyboardEvent, ReactNode } from 'react'
import { useEditor } from './context'
import styles from './Editable.module.css'

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  value: string
  onSave: (value: string) => unknown
  // Name of the field while editing, e.g. "Intro headline"
  label: string
  // Keeps line breaks, and Enter starts a new line instead of finishing
  multiline?: boolean
  // Shown while the field is empty
  placeholder?: string
  // What visitors see, when it isn't just the text
  children?: ReactNode
}

// Typed text, tidied: no stray spaces, and no more than one blank line in a row
const tidy = (text: string, multiline: boolean) => {
  const flat = text.replace(/ /g, ' ')
  return multiline
    ? flat.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
    : flat.replace(/\s+/g, ' ').trim()
}

// Text that visitors read as normal, and the editor can change in place.
// Saves when it loses focus; Escape puts it back as it was
export const Editable = (props: Props) => {
  const { as: Tag = 'span', value, onSave, label, multiline = false, placeholder, children, className, ...rest } = props
  const { isEditing } = useEditor()

  if (!isEditing) {
    return (
      <Tag className={className} {...rest}>
        {children ?? value}
      </Tag>
    )
  }

  // Scroll animations split and move text, which typing would fight with
  const { 'data-animate': _animate, ...attributes } = rest as Record<string, unknown>

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      e.currentTarget.innerText = value
      e.currentTarget.blur()
    } else if (e.key === 'Enter' && !multiline) {
      e.preventDefault()
      e.currentTarget.blur()
    }
  }

  return (
    <Tag
      {...attributes}
      // Remounts after a save, so the text shown always matches what's stored
      key={value}
      className={cx(className, styles.editable, multiline && styles.multiline)}
      contentEditable='plaintext-only'
      suppressContentEditableWarning
      role='textbox'
      aria-label={label}
      aria-multiline={multiline}
      data-placeholder={placeholder ?? `Add ${label.toLowerCase()}`}
      spellCheck
      onKeyDown={handleKeyDown}
      onBlur={(e: { currentTarget: HTMLElement }) => {
        const next = tidy(e.currentTarget.innerText, multiline)
        if (next !== value) onSave(next)
      }}
    >
      {value}
    </Tag>
  )
}

interface ListProps {
  items: string[]
  onSave: (items: string[]) => unknown
  label: string
  // Blank lines between items, for paragraphs
  isParagraphs?: boolean
  className?: string
  // What visitors see
  children: ReactNode
}

// A list edited as text: one item per line, or paragraphs split by blank lines
export const EditableList = ({ items, onSave, label, isParagraphs = false, className, children }: ListProps) => {
  const { isEditing } = useEditor()
  if (!isEditing) return children

  const separator = isParagraphs ? '\n\n' : '\n'

  return (
    <Editable
      as='div'
      className={className}
      multiline
      label={label}
      placeholder={isParagraphs ? `${label}: paragraphs, with a blank line between` : `${label}: one per line`}
      value={items.join(separator)}
      onSave={text =>
        onSave(
          text
            .split(isParagraphs ? /\n\s*\n/ : '\n')
            .map(item => item.trim())
            .filter(Boolean)
        )
      }
    />
  )
}
