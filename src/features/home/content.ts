// The home page copy as it was first written. The live copy is in Firestore at
// site/home and is edited on the page; anything not set there falls back to this
import { SiteContent } from 'types'

export const INTRO = {
  headline: 'I build web apps, and the interactive things around them',
  copy: 'A web app developer moving into creative technology. I make software that ships, and experiments that leave the screen: hardware, gesture control and 3D on the web.',
  disciplines: [
    'Web apps',
    'Creative technology',
    'Hardware',
    '3D and WebGL',
    'Gesture interfaces'
  ]
}

export const ABOUT = {
  heading: 'About',
  paragraphs: [
    'Professionally I design and build web apps: fast, accessible front ends and the systems behind them, made to hold up in production.',
    'Outside of that I build things you can touch. Robots, lights, wearables and installations, where code meets sensors, motors and people. This site is one of them: the eyes follow your cursor, and with gesture control on they follow your hand.'
  ],
  toolkit: [
    'React',
    'TypeScript',
    'Next.js',
    'Node.js',
    'Three.js / WebGL',
    'MediaPipe',
    'Firebase',
    'Microcontrollers and electronics'
  ]
}

// The introduction to the rows of other projects, after the two featured ones
export const MORE_WORK = {
  heading: 'More work',
  copy: 'Client builds from the day job, and the things I make in between: robots, lights, wearables and experiments. Scroll each row sideways, and pick any project for the full story.'
}

// Links are only shown once they're filled in
export const CONTACT = {
  heading: 'Let’s make something',
  copy: 'Open to web app and creative technologist roles, and to collaborations.',
  email: 'chrisgwgreen@gmail.com',
  links: [
    { label: 'LinkedIn', href: '' },
    { label: 'GitHub', href: '' }
  ]
}

// Shown as a strip of logos after the intro. Files are in public/logos, with
// their own width and height so each can be scaled to a similar visual weight
export const CLIENTS = {
  heading: 'Worked with',
  logos: [
    { name: 'Lineup', src: '/logos/lineup.png', width: 442, height: 120 },
    { name: 'Pret A Manger', src: '/logos/pret.svg', width: 96, height: 32 },
    { name: 'Creature Comforts', src: '/logos/creature-comforts.svg', width: 148, height: 36 },
    { name: 'LW Theatres', src: '/logos/lw-theatres.svg', width: 86, height: 63 },
    { name: 'PlayStation', src: '/logos/playstation.svg', width: 40, height: 31 },
    { name: 'BPP', src: '/logos/bpp.svg', width: 373, height: 104 },
    { name: 'PA Consulting', src: '/logos/pa.svg', width: 451, height: 400 },
    { name: 'Channel 4', src: '/logos/channel-4.svg', width: 238, height: 322 },
    { name: 'BAE Systems', src: '/logos/bae-systems.svg', width: 709, height: 110 },
    { name: 'Three', src: '/logos/three.svg', width: 25, height: 32 },
    { name: 'Vodafone', src: '/logos/vodafone.png', width: 200, height: 200 },
    { name: 'Disney', src: '/logos/disney.png', width: 190, height: 80 },
    { name: 'Transport for London', src: '/logos/tfl.svg', width: 46, height: 38 }
  ]
}

export const DEFAULT_SITE: SiteContent = {
  intro: INTRO,
  about: ABOUT,
  moreWork: MORE_WORK,
  contact: CONTACT,
  clients: CLIENTS
}
