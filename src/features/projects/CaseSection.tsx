import { ReactNode } from 'react'
import { IS_DRAFTING, toParagraphs } from './caseStudy'
import styles from './CaseSection.module.css'

interface Props {
  id: string
  number: number
  heading: string
  // What to write here, shown in place of an empty section while drafting
  prompt: string
  isEmpty: boolean
  children?: ReactNode
}

// A numbered case study section: the heading in a narrow column, the copy
// beside it, as on the home page's about band
export const CaseSection = (props: Props) => {
  const { id, number, heading, prompt, isEmpty, children } = props

  if (isEmpty && !IS_DRAFTING) return null

  return (
    <section className={styles.section} aria-labelledby={`case-${id}-heading`}>
      <div className={styles.head}>
        <span className={styles.number} aria-hidden='true' data-animate='rise'>
          {String(number).padStart(2, '0')}
        </span>
        <h2 id={`case-${id}-heading`} className={styles.heading} data-animate='lines'>
          {heading}
        </h2>
      </div>
      <div className={styles.body}>
        {isEmpty ? <Placeholder>{prompt}</Placeholder> : children}
      </div>
    </section>
  )
}

// Only rendered by `pnpm dev`: a note of what's still to be written
export const Placeholder = ({ children }: { children: ReactNode }) => (
  <p className={styles.placeholder}>
    <strong>To write:</strong> {children}
  </p>
)

export const Paragraphs = ({ text }: { text: string }) =>
  toParagraphs(text).map(paragraph => (
    <p key={paragraph} className={styles.copy} data-animate='rise'>
      {paragraph}
    </p>
  ))
