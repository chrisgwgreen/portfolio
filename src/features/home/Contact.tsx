'use client'

import { Wave } from 'components/Wave/Wave'
import { Editable, EditableList } from 'features/editor/Editable'
import { useEditor, useSiteSection } from 'features/editor/context'
import { useState } from 'react'
import { SocialLink } from 'types'
import styles from './Contact.module.css'

// How long the copy button says "Copied", in ms
const COPIED_MS = 2000

// Links are edited a line each, as "LinkedIn | https://…"
const toLine = ({ label, href }: SocialLink) => `${label} | ${href}`
const toLink = (line: string): SocialLink => {
  const [label, ...rest] = line.split('|')
  return { label: label.trim(), href: rest.join('|').trim() }
}

export const Contact = () => {
  const [contact, save] = useSiteSection('contact')
  const { heading, copy, email, links } = contact
  const { isEditing } = useEditor()
  const [isCopied, setIsCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), COPIED_MS)
    } catch {
      // Clipboard access can be refused; the mailto link still works
    }
  }

  return (
    <section
      id='contact'
      className={styles.contact}
      aria-labelledby='contact-heading'
    >
      {/* Rises out of the section above, into this band */}
      <div className={styles.edge}>
        <Wave isDark />
      </div>
      <div className={styles.inner}>
        <Editable
          as='h2'
          id='contact-heading'
          className={styles.heading}
          data-animate='lines'
          label='Contact heading'
          value={heading}
          onSave={next => save({ heading: next })}
        />
        <Editable
          as='p'
          className={styles.copy}
          data-animate='rise'
          multiline
          label='Contact introduction'
          value={copy}
          onSave={next => save({ copy: next })}
        />
        {/* Plain text while editing, so clicking it doesn't open the mail app */}
        {isEditing && (
          <Editable
            as='p'
            className={styles.address}
            label='Email address'
            value={email}
            onSave={next => save({ email: next })}
          />
        )}
        {email && !isEditing && (
          <div className={styles.email} data-animate='rise'>
            <a className={styles.address} href={`mailto:${email}`}>
              {email}
            </a>
            <button type='button' className={styles.copyButton} onClick={handleCopy}>
              {isCopied ? 'Copied' : 'Copy'}
            </button>
            {/* Announces the change, as the button's label alone may not be re-read */}
            <span className='visually-hidden' role='status'>
              {isCopied ? 'Email address copied' : ''}
            </span>
          </div>
        )}
        <EditableList
          className={styles.copy}
          label='Links, as Label | https://…'
          items={links.map(toLine)}
          onSave={lines => save({ links: lines.map(toLink) })}
        >
          <ul className={styles.links}>
            {links
              .filter(({ href }) => href)
              .map(({ label, href }) => (
                <li key={label} data-animate='rise'>
                  <a href={href} target='_blank' rel='noreferrer'>
                    {label}
                  </a>
                </li>
              ))}
          </ul>
        </EditableList>
      </div>
    </section>
  )
}
