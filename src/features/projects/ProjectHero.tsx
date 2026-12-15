'use client'

import { Wave } from 'components/Wave/Wave'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { Media } from 'types'
import styles from './ProjectHero.module.css'

interface Props {
  media: Media[]
}

// How long each hero image shows before fading to the next, in ms
const HERO_INTERVAL = 6000

// The project's images as a full-width banner, fading from one to the next
export const ProjectHero = ({ media }: Props) => {
  // Drops hero images that fail to load, leaving the placeholder rather than a broken image
  const [failedHeroSrcs, setFailedHeroSrcs] = useState<string[]>([])
  const [heroIndex, setHeroIndex] = useState(0)

  const heroes = media.filter(({ src }) => !failedHeroSrcs.includes(src))
  const activeHero = heroIndex % Math.max(heroes.length, 1)

  // Cycle through the project's images, unless the visitor prefers less motion
  useEffect(() => {
    if (heroes.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = setInterval(() => setHeroIndex(i => i + 1), HERO_INTERVAL)

    return () => clearInterval(timer)
  }, [heroes.length])

  if (media.length === 0) return null

  return (
    <div className={styles.hero}>
      {/* Stacked, with the active one faded in over the rest. The first is
          the first thing a project page shows, so it loads first */}
      {heroes.map(({ src }, index) => (
        <Image
          key={src}
          className={styles.heroImage}
          data-active={index === activeHero}
          src={src}
          alt=''
          fill
          sizes='100vw'
          loading={index === 0 ? 'eager' : 'lazy'}
          fetchPriority={index === 0 ? 'high' : 'auto'}
          onError={() => setFailedHeroSrcs(srcs => [...srcs, src])}
        />
      ))}
      <div className={styles.heroDots} />
      <Wave />
    </div>
  )
}
