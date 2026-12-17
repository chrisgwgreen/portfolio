'use client'

import { Icon } from 'components/Icon/Icon'
import { ReactNode, useEffect, useRef, useState } from 'react'
import styles from './Stepper.module.css'

interface Props {
  count: number
  // What each item is, e.g. "model", for the controls' names
  noun: string
  // What the items are of, for the carousel's name
  label: string
  // A line about an item, read out when it's shown
  describe?: (index: number) => string | undefined
  // The item to show
  children: (index: number) => ReactNode
}

type Direction = 'previous' | 'next'

// Items too interactive to scroll past one another, such as 3D models or
// comparison sliders, shown one at a time with arrows and dots to step
// through them. With one item, it's shown on its own
export const Stepper = ({ count, noun, label, describe, children }: Props) => {
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState('')
  const buttons = useRef<Record<Direction, HTMLButtonElement | null>>({ previous: null, next: null })
  // The button to move focus to once it's enabled, as an arrow is disabled on reaching an end
  const handOff = useRef<Direction | null>(null)
  // Stays in range if items are removed while editing
  const current = Math.min(index, count - 1)

  useEffect(() => {
    if (!handOff.current) return
    buttons.current[handOff.current]?.focus()
    handOff.current = null
  }, [index])

  if (count === 0) return null
  if (count === 1) return children(0)

  const Noun = noun[0].toUpperCase() + noun.slice(1)

  const show = (next: number) => {
    const description = describe?.(next)
    setIndex(next)
    setStatus(`${Noun} ${next + 1} of ${count}${description ? `: ${description}` : ''}`)
  }

  const step = (direction: Direction) => {
    const next = current + (direction === 'next' ? 1 : -1)
    if (next === 0) handOff.current = 'next'
    if (next === count - 1) handOff.current = 'previous'
    show(next)
  }

  const control = (direction: Direction) => (
    <button
      ref={element => {
        buttons.current[direction] = element
      }}
      type='button'
      className={styles.control}
      aria-label={`${direction === 'next' ? 'Next' : 'Previous'} ${noun}`}
      disabled={direction === 'next' ? current === count - 1 : current === 0}
      onClick={() => step(direction)}
    >
      <Icon name={direction} />
    </button>
  )

  return (
    <div className={styles.stepper} role='region' aria-roledescription='carousel' aria-label={label}>
      {children(current)}
      <div className={styles.nav}>
        {control('previous')}
        <div className={styles.markers} role='group' aria-label={`Choose a ${noun}`}>
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type='button'
              className={styles.marker}
              aria-label={`Show ${noun} ${i + 1}`}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => show(i)}
            />
          ))}
        </div>
        {control('next')}
      </div>
      <p className='visually-hidden' role='status' aria-live='polite'>
        {status}
      </p>
    </div>
  )
}
