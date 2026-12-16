'use client'

import { ProjectTile } from 'features/projects/ProjectTile'
import { cx } from 'lib/cx'
import {
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { Project } from 'types'
import swipe from 'components/SwipeList/SwipeList.module.css'
import { useEditor } from './context'
import styles from './ReorderRow.module.css'

interface Props {
  // The row's name, for announcements, e.g. "Software"
  label: string
  items: Project[]
  onOpen: (project: Project) => void
  // Shown after the tiles, e.g. the new-project tile
  after?: ReactNode
}

interface Drag {
  pointerId: number
  from: number
  item: HTMLElement
  startX: number
  startScroll: number
  lastX: number
  drop: number
  frame: number
  lastTime: number
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A row of project tiles that can be put in order while editing: drag a
// tile by its handle, or use its arrow buttons. Editor only
const ReorderRow = ({ label, items, onOpen, after }: Props) => {
  const { api } = useEditor()
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  // Where each tile was before a move, to animate it to its new place
  const before = useRef<Map<string, DOMRect> | null>(null)
  // The button to return focus to after a keyboard move
  const refocus = useRef<{ slug: string; direction: 'earlier' | 'later' } | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const tiles = () =>
    [...(track.current?.querySelectorAll<HTMLElement>(':scope > [data-slug]') ?? [])]

  const announce = (message: string) => {
    // Cleared first, then set a moment later, so a repeat is still read out
    setAnnouncement('')
    window.setTimeout(() => setAnnouncement(message), 500)
  }

  const move = (from: number, to: number) => {
    if (from === to || !api) return

    before.current = new Map(tiles().map(tile => [tile.dataset.slug!, tile.getBoundingClientRect()]))
    const ids = items.map(item => item.id!)
    const [moved] = ids.splice(from, 1)
    ids.splice(to, 0, moved)
    api.saveOrder(ids)
    announce(`${items[from].title} moved to position ${to + 1} of ${items.length} in ${label}`)
  }

  // Once the new order renders, each tile travels from where it was (FLIP)
  useLayoutEffect(() => {
    const previous = before.current
    if (!previous) return
    before.current = null

    const focusTarget = refocus.current
    refocus.current = null

    for (const tile of tiles()) {
      const was = previous.get(tile.dataset.slug!)
      if (!was) continue

      if (focusTarget && focusTarget.slug === tile.dataset.slug) {
        tile.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        // Stay on the same arrow, or the other one if this end has been reached
        const { direction } = focusTarget
        const buttons = tile.querySelectorAll<HTMLButtonElement>('[data-move]')
        const same = [...buttons].find(button => button.dataset.move === direction)
        const target = same && !same.disabled ? same : [...buttons].find(button => !button.disabled)
        target?.focus({ preventScroll: true })
      }

      if (prefersReducedMotion()) continue
      const now = tile.getBoundingClientRect()
      const dx = was.left - now.left
      if (dx) {
        tile.animate([{ translate: `${dx}px 0` }, { translate: '0 0' }], {
          duration: 250,
          easing: 'ease-out'
        })
      }
    }
  }, [items])

  // The place the tile would go: before the first other tile whose middle
  // the pointer hasn't reached, measured from layout rather than what's under it
  const findDrop = (state: Drag) => {
    const area = track.current!.getBoundingClientRect()
    const x = Math.min(Math.max(state.lastX, area.left), area.right)
    const others = tiles().filter(tile => tile !== state.item)
    const index = others.findIndex(tile => {
      const rect = tile.getBoundingClientRect()
      return x < rect.left + rect.width / 2
    })
    return index === -1 ? others.length : index
  }

  // Draws the marker in the gap the tile would drop into
  const showDrop = (state: Drag) => {
    const row = track.current!
    if (state.drop === state.from) {
      row.removeAttribute('data-drop')
      return
    }

    const others = tiles().filter(tile => tile !== state.item)
    const previous = others[state.drop - 1]?.getBoundingClientRect()
    const next = others[state.drop]?.getBoundingClientRect()
    const reference = (next ?? previous)!
    const x = previous && next
      ? (previous.right + next.left) / 2
      : next
        ? next.left - 16
        : previous!.right + 16

    row.dataset.drop = ''
    row.style.setProperty('--drop-x', `${x}px`)
    row.style.setProperty('--drop-y', `${reference.top}px`)
    row.style.setProperty('--drop-h', `${reference.height}px`)
  }

  const follow = (state: Drag) => {
    const scrolled = track.current!.scrollLeft - state.startScroll
    state.item.style.translate = `${state.lastX - state.startX + scrolled}px 0`
    state.drop = findDrop(state)
    showDrop(state)
  }

  // Scrolls the row while the pointer is near or past either end, faster the
  // further in it is, so tiles out of view can still be reached
  const autoScroll = (time: number) => {
    const state = drag.current
    if (!state) return

    const row = track.current!
    const area = row.getBoundingClientRect()
    const zone = Math.min(state.item.offsetWidth, area.width / 3)
    const elapsed = Math.min(time - (state.lastTime || time), 50)
    state.lastTime = time

    const intoStart = area.left + zone - state.lastX
    const intoEnd = state.lastX - (area.right - zone)
    const depth = intoStart > 0 ? -intoStart : intoEnd > 0 ? intoEnd : 0
    if (depth) {
      const speed = Math.max(-1.5, Math.min(1.5, depth / zone)) // pixels per ms
      row.scrollLeft += speed * elapsed
      follow(state)
    }

    state.frame = requestAnimationFrame(autoScroll)
  }

  const endDrag = (drop: boolean) => {
    const state = drag.current
    if (!state) return
    drag.current = null

    cancelAnimationFrame(state.frame)
    const row = track.current!
    row.removeAttribute('data-drop')
    row.removeAttribute('data-dragging')
    document.documentElement.removeAttribute('data-reordering')
    window.removeEventListener('keydown', handleEscape)

    // The tile settles from where it was let go, either into its new place
    // (via the move's animation) or back to where it started
    const released = state.item.getBoundingClientRect()
    state.item.style.translate = ''
    state.item.classList.remove(styles.lifted)

    if (drop && state.drop !== state.from) {
      before.current = null
      move(state.from, state.drop)
      // Animates from the release point rather than the tile's old slot
      before.current = new Map(
        tiles().map(tile => [
          tile.dataset.slug!,
          tile === state.item ? released : tile.getBoundingClientRect()
        ])
      )
    } else {
      if (!drop) announce(`Move cancelled. ${items[state.from].title} stays in position ${state.from + 1}`)
      if (!prefersReducedMotion()) {
        const now = state.item.getBoundingClientRect()
        state.item.animate([{ translate: `${released.left - now.left}px 0` }, { translate: '0 0' }], {
          duration: 200,
          easing: 'ease-out'
        })
      }
    }
  }

  function handleEscape(e: KeyboardEvent) {
    if (e.key === 'Escape') endDrag(false)
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLElement>, index: number) => {
    // The main button only, and one drag at a time
    if (e.button !== 0 || drag.current || !track.current) return
    e.preventDefault()

    const item = e.currentTarget.closest<HTMLElement>('[data-slug]')!
    item.getAnimations().forEach(animation => animation.finish())
    e.currentTarget.setPointerCapture(e.pointerId)

    drag.current = {
      pointerId: e.pointerId,
      from: index,
      item,
      startX: e.clientX,
      startScroll: track.current.scrollLeft,
      lastX: e.clientX,
      drop: index,
      frame: requestAnimationFrame(autoScroll),
      lastTime: 0
    }
    item.classList.add(styles.lifted)
    track.current.dataset.dragging = ''
    document.documentElement.setAttribute('data-reordering', '')
    window.addEventListener('keydown', handleEscape)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const state = drag.current
    // Ignores any other finger, such as a thumb holding the phone
    if (!state || e.pointerId !== state.pointerId) return
    state.lastX = e.clientX
    follow(state)
  }

  const handlePointerEnd = (e: ReactPointerEvent<HTMLElement>, drop: boolean) => {
    if (drag.current?.pointerId === e.pointerId) endDrag(drop)
  }

  const moveBy = (index: number, by: -1 | 1) => {
    refocus.current = { slug: items[index].slug, direction: by < 0 ? 'earlier' : 'later' }
    move(index, index + by)
  }

  return (
    <div className={swipe.swipeList}>
      <div ref={track} className={cx(swipe.track, styles.track)}>
        {items.map((item, index) => (
          <div key={item.slug} className={styles.item} data-slug={item.slug}>
            <ProjectTile
              title={item.title}
              subtitle={item.summary}
              img={{ src: item.media?.[0]?.src ?? '' }}
              onClick={() => onOpen(item)}
            />
            <div className={styles.tools}>
              {/* Pointer only: the arrow buttons beside it do the same by keyboard */}
              <span
                className={styles.handle}
                aria-hidden='true'
                title='Drag to reorder'
                onPointerDown={e => handlePointerDown(e, index)}
                onPointerMove={handlePointerMove}
                onPointerUp={e => handlePointerEnd(e, true)}
                onPointerCancel={e => handlePointerEnd(e, false)}
                onLostPointerCapture={e => handlePointerEnd(e, true)}
              >
                ⠿
              </span>
              <button
                type='button'
                className={styles.arrow}
                data-move='earlier'
                aria-label={`Move ${item.title} earlier`}
                disabled={index === 0}
                onClick={() => moveBy(index, -1)}
              >
                ←
              </button>
              <button
                type='button'
                className={styles.arrow}
                data-move='later'
                aria-label={`Move ${item.title} later`}
                disabled={index === items.length - 1}
                onClick={() => moveBy(index, 1)}
              >
                →
              </button>
            </div>
          </div>
        ))}
        {after}
      </div>
      <p className='visually-hidden' role='status' aria-live='polite'>
        {announcement}
      </p>
    </div>
  )
}

export default ReorderRow
