'use client'

import { Wave } from 'components/Wave/Wave'
import { useState } from 'react'
import { CONTACT } from './content'
import styles from './Contact.module.css'

// How long the copy button says "Copied", in ms
const COPIED_MS = 2000

export const Contact = () => {
  const { heading, copy, email, links } = CONTACT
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
        <h2 id='contact-heading' className={styles.heading} data-animate='lines'>
          {heading}
        </h2>
        <p className={styles.copy} data-animate='rise'>
          {copy}
        </p>
        {email && (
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
      </div>
    </section>
  )
}
