'use client'

import { animated, useSpring } from '@react-spring/web'
import { Icon } from 'components/Icon/Icon'
import { useWindowSize } from 'hooks'
import { createContext, ReactNode, useEffect, useState } from 'react'
import styles from './Drawer.module.css'

interface Props {
  id?: string
  show: boolean
  onClose: () => void
  // Scrolls back to the top whenever this changes, such as moving to another project
  scrollKey?: string
  children: ReactNode
}

// The drawer scrolls on its own rather than with the page, so scroll
// animations inside it need to watch this element instead of the window
export const DrawerScroller = createContext<HTMLElement | null>(null)

export const Drawer = (props: Props) => {
  const { id, show, onClose, scrollKey, children } = props
  const { windowWidth } = useWindowSize()
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)

  // Once fully closed the drawer leaves the layout, so its lazy images don't load
  // early and its controls can't be reached by keyboard or screen readers
  const [isClosed, setIsClosed] = useState(!show)
  if (show && isClosed) setIsClosed(false)

  const spring = useSpring({
    left: show ? 0 : windowWidth,
    opacity: show ? 1 : 0,
    onRest: () => !show && setIsClosed(true)
  })

  useEffect(() => {
    scroller?.scrollTo({ top: 0 })
  }, [scroller, scrollKey])

  return (
    <>
      <animated.div
        id={id}
        ref={setScroller}
        className={styles.drawer}
        style={{ ...spring, display: isClosed ? 'none' : undefined }}
      >
        <button
          className={styles.close}
          aria-label='Close'
          onClick={onClose}
        >
          <Icon name='close' />
        </button>
        <DrawerScroller.Provider value={scroller}>
          {children}
        </DrawerScroller.Provider>
      </animated.div>
    </>
  )
}
