import { gsap, ScrollTrigger, SplitText, useGSAP } from 'lib/gsap'
import { RefObject } from 'react'

// Where on screen an element's top reaches before it animates in
const REVEAL_START = 'top 85%'
const EASE = 'expo.out'

interface Options {
  // The element that scrolls, when it isn't the page, such as a drawer
  scroller?: HTMLElement | null
  // Undoes the animations and leaves everything in place, e.g. while editing,
  // as split and moving text can't be typed into
  isPaused?: boolean
}

// Scroll animations for everything inside `container` that opts in with a
// data-animate attribute. Visitors who prefer less motion get the page as
// it's rendered, with nothing hidden or moving
export const useReveal = (
  container: RefObject<HTMLElement | null>,
  { scroller, isPaused = false }: Options = {}
) => {
  useGSAP(
    () => {
      if (isPaused) {
        // Undoing a fade that has finished puts back its hidden start, so
        // anything left mid-way or hidden is stopped and shown as it's written
        const animated = gsap.utils.toArray<HTMLElement>('[data-animate]', container.current)
        gsap.killTweensOf(animated)
        gsap.set(animated, { clearProps: 'opacity,visibility,transform,translate,rotate,scale' })
        return
      }

      // Content inside [data-reveal="off"], such as closed deep dive topics,
      // is left as it is, as it can't be measured until it's shown
      const select = gsap.utils.selector(container)
      const q = (selector: string): HTMLElement[] =>
        select(selector).filter(el => !el.closest('[data-reveal="off"]'))
      const mm = gsap.matchMedia()
      const scroll = scroller ?? undefined

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Headings rise into place a line at a time, from behind a mask.
        // autoSplit re-splits once fonts load or the width changes the line breaks
        q('[data-animate="lines"]').forEach(heading => {
          SplitText.create(heading, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: self =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.2,
                ease: EASE,
                stagger: 0.08,
                scrollTrigger: {
                  trigger: heading,
                  scroller: scroll,
                  start: REVEAL_START,
                  once: true
                }
              })
          })
        })

        // Copy, tags and links fade up, staggered when they enter together.
        // Opacity rather than autoAlpha, as hidden links would drop out of the tab order
        const risers = q('[data-animate="rise"]')
        gsap.set(risers, { opacity: 0, y: 48 })
        ScrollTrigger.batch(risers, {
          scroller: scroll,
          start: REVEAL_START,
          once: true,
          onEnter: batch =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: EASE,
              stagger: 0.08
            })
        })

        // Featured images drift against the scroll, inside their frames
        q('[data-animate="parallax"]').forEach(image => {
          gsap.fromTo(
            image,
            { yPercent: -10 },
            {
              yPercent: 10,
              ease: 'none',
              scrollTrigger: {
                trigger: image.parentElement,
                scroller: scroll,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
              }
            }
          )
        })

        // The logo lifts away and fades as the hero scrolls off
        q('[data-animate="drift"]').forEach(logo => {
          gsap.to(logo, {
            yPercent: -25,
            autoAlpha: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: logo.parentElement,
              scroller: scroll,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          })
        })
      })
    },
    // revertOnUpdate puts headings back together when pausing
    { scope: container, dependencies: [scroller, isPaused], revertOnUpdate: true }
  )
}
