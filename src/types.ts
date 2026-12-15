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

export interface Metric {
  value: string
  label: string
}
