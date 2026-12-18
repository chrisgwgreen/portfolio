'use client'

import { DrawerScroller } from 'components/Drawer/Drawer'
import { useEditor } from 'features/editor/context'
import { gsap, useGSAP } from 'lib/gsap'
import { useContext, useRef, useState } from 'react'
import { Media, Rider } from 'types'
import styles from './ParallaxRide.module.css'

interface Props {
  // The scenery, back to front, each the size of the whole scene
  layers: Media[]
  rider?: Rider
  // What the scene shows, for screen readers
  label: string
}

// How much of the scene's height is cropped off the top, as room for the
// back layers to sink into without showing an edge
const CROP = 0.08
// How far the back layer moves either way, as a share of the scene's height.
// Within the crop, so the sky never drops below the top
const SINK = 7
// How far the bike rides either side of where it's drawn, as a share of the scene's width
const RIDE = 15
// The wheels' width, as a share of the scene's width. Kept in step with the CSS
const WHEEL = 22
// How far the wheels turn over the ride, in degrees, so they roll rather than slide
const ROLL = ((2 * RIDE) / (Math.PI * WHEEL)) * 360

// A scene in layers with a bike riding across it, ported from the banner of
// cmc-custom. The road and the bike move with the page while each layer
// further back lags behind, and the bike rides along, its wheels turning.
// Visitors who prefer less motion see it still, as does the editor
export const ParallaxRide = ({ layers, rider, label }: Props) => {
  const frame = useRef<HTMLDivElement>(null)
  const scroller = useContext(DrawerScroller)
  const { isEditing } = useEditor()
  const [first] = layers
  // The scene's shape, from the first layer once it loads, if it wasn't stored.
  // The bike is placed for the original's, 100 wide by 68 high
  const [ratio, setRatio] = useState(
    first?.width && first.height ? first.width / first.height : 100 / 68
  )

  useGSAP(
    () => {
      if (isEditing) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: frame.current,
            scroller: scroller ?? undefined,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        })
        gsap.utils.toArray<HTMLElement>('[data-depth]', frame.current).forEach(layer => {
          const sink = (1 - Number(layer.dataset.depth)) * SINK
          timeline.fromTo(layer, { yPercent: -sink }, { yPercent: sink }, 0)
        })
        timeline
          .fromTo('[data-rider]', { xPercent: -RIDE }, { xPercent: RIDE }, 0)
          .fromTo('[data-wheel]', { rotation: 0 }, { rotation: ROLL }, 0)
      })
    },
    // Remeasured once the frame has its real height, when layers change and
    // after editing, as the editor's panels move everything
    {
      scope: frame,
      dependencies: [scroller, ratio, layers.length, rider?.body, rider?.wheel, isEditing],
      revertOnUpdate: true
    }
  )

  return (
    <div
      ref={frame}
      className={styles.frame}
      style={{ aspectRatio: `${ratio} / ${1 - CROP}` }}
      role='img'
      aria-label={label}
      data-animate='rise'
      // Runs edge to edge in a wide section
      data-bleed
    >
      <div className={styles.scene} style={{ aspectRatio: ratio }}>
        {layers.map(({ src }, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            className={styles.layer}
            src={src}
            alt=''
            // 0 for the back layer, up to 1 for the road
            data-depth={layers.length > 1 ? index / (layers.length - 1) : 1}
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
        {rider?.body && (
          // Its parts placed as in the original, the wheels behind the body
          <div className={styles.rider} data-rider>
            {/* eslint-disable @next/next/no-img-element */}
            {rider.shadow && <img className={styles.shadow} src={rider.shadow} alt='' />}
            {rider.wheel && (
              <>
                <img className={`${styles.wheel} ${styles.rear}`} src={rider.wheel} alt='' data-wheel />
                <img className={`${styles.wheel} ${styles.front}`} src={rider.wheel} alt='' data-wheel />
              </>
            )}
            <img className={styles.body} src={rider.body} alt='' />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        )}
      </div>
    </div>
  )
}
