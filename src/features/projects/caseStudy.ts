import { getShowcase, hasCopy } from 'lib/showcase'
import { Comparison, Project, ProjectFact, ProjectSection, SectionKind, SectionModel } from 'types'

// While running `pnpm dev`, unwritten sections show a prompt for what to write.
// The built site leaves them out, so a half-written case study still reads well
export const IS_DRAFTING = process.env.NODE_ENV === 'development'

// Longer Firestore text splits into paragraphs on blank lines
export const toParagraphs = (text = '') =>
  text
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)

export const TYPE_LABELS: Record<Project['type'], string> = {
  web: 'Software',
  hardware: 'Hardware',
  lab: 'Experiment'
}

// The case study opens with the project's main copy, also used on its tile
export const OVERVIEW = {
  id: 'overview',
  heading: 'Overview',
  prompt:
    'Two or three sentences on what it is, who it’s for and what you did. Someone who reads only this should get the project.'
}

// The kinds of section that can follow it, and what each one starts as
export const SECTION_KINDS: Record<SectionKind, { label: string; heading: string; prompt: string }> = {
  text: {
    label: 'Text',
    heading: 'New section',
    prompt: 'What this part of the story covers.'
  },
  images: {
    label: 'Images',
    heading: 'Images',
    prompt: 'Add images below, then a line or two on what they show.'
  },
  carousel: {
    label: 'Carousel',
    heading: 'Carousel',
    prompt: 'Add images below to step through, then a line or two on what they show.'
  },
  compare: {
    label: 'Comparisons',
    heading: 'Before and after',
    prompt:
      'Add two images of the same view below, such as the source image and the plotter’s drawing of it, or several pairs to step through. Visitors drag between them. Then a line or two on what changed.'
  },
  video: {
    label: 'Video',
    heading: 'Watch',
    prompt: 'Add a YouTube link below, then what the video shows and what to look out for.'
  },
  deepDive: {
    label: 'Deep dive',
    heading: 'The deep dive',
    prompt:
      'Optionally, a line on what’s in here. Then add topics below to go deeper on, such as the firmware, the enclosure or what you’d change. Each one stays closed until it’s opened.'
  },
  filmStrip: {
    label: 'Film strip',
    heading: 'Film strip',
    prompt:
      'Upload the strip, every frame of a 16:9 clip stacked in one low-res image, then the full-size frames, numbered in order. Visitors click it, then scroll to play through it. Then what it shows.'
  },
  parallax: {
    label: 'Parallax',
    heading: 'Parallax',
    prompt:
      'Upload the layers below, back to front, all the same size: the sky first, the nearest ground last. Each one nearer moves further as the page scrolls. Then a line on how it was made.'
  },
  parallaxRide: {
    label: 'Parallax ride',
    heading: 'Parallax ride',
    prompt:
      'Upload the scenery below, back to front, each layer the size of the whole scene: the sky first, the road last. Then the bike’s body, one wheel and its shadow. The bike rides across as the page scrolls, its wheels turning. Then a line on how it was made.'
  },
  model: {
    label: '3D models',
    heading: '3D model',
    prompt:
      'Upload an .stl, or a smaller .glb, below, or several to step through, such as each iteration. Then what the part is, how you designed it and how it was made.'
  }
}

// The kinds to choose from. A deep dive's topics can't hold one of their own
export const getKinds = (isTopic = false) =>
  (Object.entries(SECTION_KINDS) as [SectionKind, (typeof SECTION_KINDS)[SectionKind]][]).filter(
    ([kind]) => !isTopic || kind !== 'deepDive'
  )

// The sections a new project starts with, each with its own prompt while empty
const STARTERS = [
  {
    id: 'brief',
    heading: 'The brief',
    prompt:
      'The problem or opportunity. Who it was for, what they needed, and the constraints: time, budget, platform, team.'
  },
  {
    id: 'approach',
    heading: 'Approach',
    prompt:
      'How you went about it. Your role, the process, and the key decisions with the reasons behind them.'
  },
  {
    id: 'research',
    heading: 'R&D',
    prompt:
      'Experiments, prototypes and spikes. What you tried, what failed, what you measured and what made it into the final build.'
  }
] as const

export const DEFAULT_SECTIONS: ProjectSection[] = STARTERS.map(({ id, heading }) => ({
  id,
  kind: 'text',
  heading
}))

// A kind this code doesn't know, saved by a newer version of the editor, has
// no prompt; its section counts as empty, so it's left out rather than
// stopping the build
export const getSectionPrompt = ({ id, kind }: ProjectSection) =>
  STARTERS.find(starter => starter.id === id && kind === 'text')?.prompt ??
  SECTION_KINDS[kind]?.prompt ??
  ''

// A short id that's unique enough within one project
export const newSectionId = () => crypto.randomUUID().slice(0, 8)

// The fields older projects kept their story in, cleared once it moves into `sections`
export const LEGACY_FIELDS = {
  brief: undefined,
  approach: undefined,
  research: undefined,
  videos: undefined,
  models: undefined
} satisfies Partial<Project>

// A project's sections. Older projects have none stored, so they're made
// from the fields they had: the brief, approach and R&D, then videos and models
export const getSections = (project: Project): ProjectSection[] =>
  project.sections ?? [
    ...STARTERS.map(({ id, heading }) => ({
      id,
      kind: 'text' as const,
      heading,
      copy: project[id]
    })),
    ...(project.videos ?? []).map(({ url, title, copy }, index) => ({
      id: `video-${index + 1}`,
      kind: 'video' as const,
      heading: title || SECTION_KINDS.video.heading,
      copy,
      video: url
    })),
    ...(project.models ?? []).map(({ url, title, copy, upAxis }, index) => ({
      id: `model-${index + 1}`,
      kind: 'model' as const,
      heading: title || SECTION_KINDS.model.heading,
      copy,
      models: [{ src: url, upAxis }]
    }))
  ]

// A comparison section's comparisons, including the single one sections held before
export const getComparisons = ({ comparisons, compare }: ProjectSection): Comparison[] =>
  comparisons ?? (compare ? [compare] : [])

// The comparisons with both images, which are the ones shown
export const getCompleteComparisons = (section: ProjectSection) =>
  getComparisons(section).filter(
    (comparison): comparison is Required<Pick<Comparison, 'before' | 'after'>> & Comparison =>
      !!comparison.before && !!comparison.after
  )

// A model section's models, including the single one sections held before
export const getModels = ({ models, model, upAxis }: ProjectSection): SectionModel[] =>
  models ?? (model ? [{ src: model, upAxis }] : [])

// Left out of the built site: no copy, and nothing to show for its kind
export const isSectionEmpty = (section: ProjectSection): boolean => {
  if (section.copy) return false
  switch (section.kind) {
    case 'images':
    case 'carousel':
    case 'parallax':
      return !section.images?.length
    case 'parallaxRide':
      return !section.images?.length && !section.rider?.body
    case 'filmStrip':
      return !section.strip
    case 'compare':
      return getCompleteComparisons(section).length === 0
    case 'video':
      return !section.video
    case 'model':
      return getModels(section).length === 0
    case 'deepDive':
      return !section.topics?.some(topic => !isSectionEmpty(topic))
    default:
      return true
  }
}

export const AFTER = {
  outcome: {
    heading: 'Outcome',
    prompt:
      'What happened as a result: launch, usage, feedback, awards. Add headline numbers as `metrics`, e.g. { value: "40%", label: "faster checkout" }.'
  },
  lessons: {
    heading: 'Lessons learnt',
    prompt:
      'A short list in `lessons`: what surprised you, what you’d keep doing, and what you’d change.'
  },
  nextSteps: {
    heading: 'What’s next',
    prompt:
      'Where it goes from here, or what you’d build on top of it with more time.'
  }
}

export const TECH = {
  heading: 'Technology',
  stackPrompt:
    'Languages, frameworks, services and tools, as a list in `stack`.',
  partsPrompt:
    'Boards, sensors, motors and materials, as a list in `parts`.'
}

// The Overview reads the project's main copy, which may still be a placeholder
// The quick facts, or for a project whose facts haven't been edited yet, the
// ones every project used to have
export const getFacts = ({ facts, role, client, duration, team }: Project): ProjectFact[] =>
  facts ?? [
    { label: 'Role', value: role },
    { label: 'Client', value: client },
    { label: 'Year', isYear: true },
    { label: 'Duration', value: duration },
    { label: 'Team', value: team }
  ]

export const getOverview = (project: Project) => (hasCopy(project) ? project.copy : '')

// The slices every case study has, besides its own sections
export const FIXED_SLICES = {
  overview: OVERVIEW.heading,
  tech: TECH.heading,
  gallery: 'Gallery',
  outcome: AFTER.outcome.heading,
  lessons: AFTER.lessons.heading,
  nextSteps: AFTER.nextSteps.heading
}

// The fixed slices a page can do without, as not every project has an outcome,
// lessons or a next step worth writing up
export const REMOVABLE_SLICES = ['outcome', 'lessons', 'nextSteps']

// The order of the page's slices: as stored, with anything not stored yet,
// such as a project's first sections, put back after what it usually follows
export const getLayout = (project: Project, sections: ProjectSection[]) => {
  const usual = [
    'overview',
    ...sections.map(({ id }) => id),
    'tech',
    'gallery',
    'outcome',
    'lessons',
    'nextSteps'
  ]
  const removed = project.removed ?? []
  const order = [...new Set(project.layout ?? [])].filter(id => usual.includes(id))

  usual.forEach((id, index) => {
    if (order.includes(id)) return
    const previous = usual.slice(0, index).findLast(other => order.includes(other))
    order.splice(previous ? order.indexOf(previous) + 1 : 0, 0, id)
  })

  return order.filter(id => !removed.includes(id))
}

// The project after this one on the home page, in the same row, wrapping round
export const getNextProject = (projects: Project[], current: Project) => {
  const { featured, others } = getShowcase(projects, current.type)
  const row = featured ? [featured, ...others] : others
  const index = row.findIndex(({ slug }) => slug === current.slug)

  return row.length > 1 ? row[(index + 1) % row.length] : undefined
}
