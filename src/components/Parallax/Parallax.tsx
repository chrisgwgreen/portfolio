'use client'

import { DrawerScroller } from 'components/Drawer/Drawer'
import { useEditor } from 'features/editor/context'
import { gsap, useGSAP } from 'lib/gsap'
import { useContext, useRef, useState } from 'react'
import { Media } from 'types'
import styles from './Parallax.module.css'

interface Props {
  // Back to front, all the same size
  layers: Media[]
  // What the scene shows, for screen readers
  label: string
}

// How much of the layers' height is in view. The rest, cropped off the
// bottom, is room for them to rise into without showing an edge
const VISIBLE = 0.75
// How far the nearest layer moves either way, as a share of its height. Less
// than the cropped margin, so the ground never lifts off the bottom
const TRAVEL = 15

// A scene in layers that move at different speeds as it scrolls past: the
// back one stays put and each nearer one moves further, giving it depth.
// Visitors who prefer less motion see it still, as does the editor
export const Parallax = ({ layers, label }: Props) => {
  const frame = useRef<HTMLDivElement>(null)
  const scroller = useContext(DrawerScroller)
  const { isEditing } = useEditor()
  const [first] = layers
  // The layers' shape, from the first one once it loads, if it wasn't stored
  const [ratio, setRatio] = useState(
    first?.width && first.height ? first.width / first.height : 2
  )

  useGSAP(
    () => {
      if (isEditing) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-depth]', frame.current).forEach(layer => {
          const shift = Number(layer.dataset.depth) * TRAVEL
          gsap.fromTo(
            layer,
            { yPercent: shift },
            {
              yPercent: -shift,
              ease: 'none',
              scrollTrigger: {
                trigger: frame.current,
                scroller: scroller ?? undefined,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
              }
            }
          )
        })
      })
    },
    // Remeasured once the frame has its real height, when layers change and
    // after editing, as the editor's panels move everything
    { scope: frame, dependencies: [scroller, ratio, layers.length, isEditing], revertOnUpdate: true }
  )

  return (
    <div
      ref={frame}
      className={styles.frame}
      style={{ aspectRatio: `${ratio} / ${VISIBLE}` }}
      role='img'
      aria-label={label}
      data-animate='rise'
      // Runs edge to edge in a wide section
      data-bleed
    >
      {layers.map(({ src }, index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          className={styles.layer}
          src={src}
          alt=''
          // 0 for the back layer, up to 1 for the nearest
          data-depth={layers.length > 1 ? index / (layers.length - 1) : 0}
          onLoad={
            index === 0
              ? e => {
                  const { naturalWidth, naturalHeight } = e.currentTarget
                  if (naturalHeight) setRatio(naturalWidth / naturalHeight)
                }
              : undefined
          }
        />
      ))}
    </div>
  )
}
