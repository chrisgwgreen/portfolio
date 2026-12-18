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
  // What the image shows, as a caption under it in the lightbox
  description?: string
}

// Experiments are side projects and demos, in a row of their own
export type ProjectType = 'web' | 'hardware' | 'lab'

export interface ProjectFact {
  label: string
  value?: string
  // Shows the project's year, the one that sorts it, so the two can't disagree
  isYear?: boolean
}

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
  // The quick facts beside the title, in order, such as Role or Client
  facts?: ProjectFact[]
  // Older projects keep these until their facts are first edited. See getFacts
  role?: string
  client?: string
  duration?: string
  team?: string
  // The case study's sections after the overview, in order. Each has a heading,
  // copy and one kind of content: text only, images, a carousel, a video or a 3D model
  sections?: ProjectSection[]
  // The order of everything on the page after the intro: the fixed slices
  // ('overview', 'tech', 'gallery', 'outcome', 'lessons', 'nextSteps') and the
  // sections, by id. Anything missing takes its usual place. See getLayout
  layout?: string[]
  // Fixed slices taken off this page, such as 'lessons' where there weren't
  // any. Their content is kept, so they can be put back. See REMOVABLE_SLICES
  removed?: string[]

  // Older projects keep these until they're first edited, when they move into
  // `sections`. See getSections
  brief?: string
  approach?: string
  research?: string
  videos?: ProjectVideo[]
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

export type SectionKind =
  | 'text'
  | 'images'
  | 'carousel'
  | 'compare'
  | 'video'
  | 'model'
  | 'deepDive'
  | 'filmStrip'
  | 'parallax'
  | 'parallaxRide'

// A parallax ride's bike, each part as its own image, as the wheels turn
export interface Rider {
  body?: string
  // One wheel, used for both
  wheel?: string
  // On the road beneath it
  shadow?: string
}

export interface ProjectSection {
  // Stable and unique within the project, for the page's anchors
  id: string
  kind: SectionKind
  heading: string
  // Splits into paragraphs on blank lines
  copy?: string
  // For images (a grid), carousels and parallax scenes' layers (back to front). Kept
  // when switching between them
  images?: Media[]
  // The tallest the images show, in pixels, centred. Left out, they size to the column
  maxHeight?: number
  // With a max height, fills the column's width at exactly that height, cropping
  // the image around its centre rather than showing it whole
  crop?: boolean
  // For a carousel: moves on to the next image every few seconds
  autoplay?: boolean
  // For a video: a YouTube watch, youtu.be or shorts link
  video?: string
  // For comparisons: each two images of the same view, one over the other, with a
  // slider between them, such as a source image and what the plotter drew from it.
  // Shown one at a time
  comparisons?: Comparison[]
  // The single comparison sections held before they could hold several. Read through getComparisons()
  compare?: Comparison
  // For 3D models: shown one at a time, to step through, such as iterations of a design
  models?: SectionModel[]
  // The single model sections held before they could hold several. Read through getModels()
  model?: string
  upAxis?: 'y' | 'z'
  // For a film strip: every frame of a 16:9 clip stacked top to bottom in one
  // low-res image, to scrub through instantly...
  strip?: string
  // ...and each frame at full size, in order, swapped in once scrubbing stops
  frames?: string[]
  // For a parallax ride: the bike that rides across its scene
  rider?: Rider
  // For a deep dive: its topics, each a section of its own, shown closed until opened
  topics?: ProjectSection[]
  // For a topic: a line under its name while it's closed, saying why it's worth opening
  teaser?: string
}

export interface ProjectVideo {
  // A YouTube watch, youtu.be or shorts link
  url: string
  // The section's heading, e.g. "Demo" or "How it works"
  title?: string
  // What the video shows. Splits into paragraphs on blank lines
  copy?: string
}

export interface CompareImage {
  src: string
  // Named on the image, e.g. "Source" or "Plotted"
  label?: string
}

export interface Comparison {
  before?: CompareImage
  after?: CompareImage
  // What it shows, under it
  description?: string
}

export interface SectionModel {
  // An .stl, .glb or .gltf file
  src: string
  // Set to "z" if the model shows up lying on its side, as some CAD tools export Z up
  upAxis?: 'y' | 'z'
  // What this one is, shown under it, e.g. "V2: thicker walls after the first print cracked"
  description?: string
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
