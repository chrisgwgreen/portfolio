export type IconPaddingOptions = 'none' | 'default' | 'small'

export interface SceneProps {
  new (): any
  add: (arg: any) => void
}

export interface RendererProps {
  new (): any
  width: number
  height: number
  setSize: (width: number, height: number) => void
  render: (scene: SceneProps, callback?: () => void) => void
  clear: () => void
}

export interface LightProps {
  new (ambient: string, spotlight: string): any
  zOffset: number
  setPosition: (x: number, y: number, z: number) => void
}

export interface PlaneProps {
  new (width: number, height: number, howmany: number): any
  render(width: number, height: number, howmany: number): any
}

export interface MaterialProps {
  new (ambient: string, diffuse: string): any
}

export interface MeshProps {
  new (geometry: PlaneProps, material: MaterialProps): any
  width: number
  height: number
}

export interface ContentProps {
  title?: string
  images?: string[]
}

export interface rgb {
  r: number
  g: number
  b: number
}

export interface Image {
  src: string
  width?: number
  height?: number
  fileName?: string
  title?: string
  alt?: string
}

export interface HTMLImage {
  src: string
  alt?: string
}

export type MediaType = 'web' | 'image'

export interface Media {
  type: MediaType
  src: string
  width?: number
  height?: number
}

export type ProjectType = 'web' | 'hardware'

export interface Project {
  // The Firestore document id, which the editor saves to
  id?: string
  type: ProjectType
  title: string
  slug: string
  copy: string
  // A one-liner shown under the title on the project's tile
  summary?: string
  media: Media[]
  link?: string
  // Sorts newest first on the home page
  year?: number
  // Shown as the latest project of its type on the home page, over a newer one
  featured?: boolean
  // Its place in its row on the home page, set by dragging tiles in the editor
  order?: number

  // Case study, shown on the project's page. All optional: a section is left
  // out of the built site until it's written. Longer text splits into
  // paragraphs on blank lines
  role?: string
  client?: string
  duration?: string
  team?: string
  // The problem, who it was for and the constraints
  brief?: string
  // How it was made, and the decisions along the way
  approach?: string
  // Experiments, prototypes and dead ends
  research?: string
  // YouTube videos, each shown as its own section with a play button and copy
  videos?: ProjectVideo[]
  // 3D models, each shown as its own section with an interactive viewer and copy
  models?: ProjectModel[]
  // Languages, frameworks, services and tools
  stack?: string[]
  // Boards, sensors, motors and materials, for hardware
  parts?: string[]
  // What happened as a result
  outcome?: string
  // Headline numbers, such as { value: '40%', label: 'faster checkout' }
  metrics?: Metric[]
  lessons?: string[]
  // What you'd do next, or differently
  nextSteps?: string
}

export interface ProjectVideo {
  // A YouTube watch, youtu.be or shorts link
  url: string
  // The section's heading, e.g. "Demo" or "How it works"
  title?: string
  // What the video shows. Splits into paragraphs on blank lines
  copy?: string
}

export interface ProjectModel {
  // An .stl, .glb or .gltf file, such as a Firebase Storage download link
  url: string
  // The section's heading, e.g. "Enclosure"
  title?: string
  // What it is and how it was designed or made. Splits into paragraphs on blank lines
  copy?: string
  // Set to "z" if the model shows up lying on its side, as some CAD tools export Z up
  upAxis?: 'y' | 'z'
}

export interface Metric {
  value: string
  label: string
}

export interface ClientLogo {
  name: string
  src: string
  // The image's own size, so each logo can be scaled to a similar weight
  width: number
  height: number
}

export interface SocialLink {
  label: string
  href: string
}

// The home page copy, stored in Firestore at site/home. Fields not set there
// fall back to the defaults in features/home/content.ts
export interface SiteContent {
  intro: { headline: string; copy: string; disciplines: string[] }
  about: { heading: string; paragraphs: string[]; toolkit: string[] }
  moreWork: { heading: string; copy: string }
  contact: { heading: string; copy: string; email: string; links: SocialLink[] }
  clients: { heading: string; logos: ClientLogo[] }
}
