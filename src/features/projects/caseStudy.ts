import { getShowcase, hasCopy } from 'lib/showcase'
import { Project } from 'types'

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
  hardware: 'Hardware'
}

// The written sections of a case study, in the order they appear. `field` is
// the Firestore field each one reads
export const STORY = [
  {
    id: 'overview',
    field: 'copy',
    heading: 'Overview',
    prompt:
      'Two or three sentences on what it is, who it’s for and what you did. Someone who reads only this should get the project.'
  },
  {
    id: 'brief',
    field: 'brief',
    heading: 'The brief',
    prompt:
      'The problem or opportunity. Who it was for, what they needed, and the constraints: time, budget, platform, team.'
  },
  {
    id: 'approach',
    field: 'approach',
    heading: 'Approach',
    prompt:
      'How you went about it. Your role, the process, and the key decisions with the reasons behind them.'
  },
  {
    id: 'research',
    field: 'research',
    heading: 'R&D',
    prompt:
      'Experiments, prototypes and spikes. What you tried, what failed, what you measured and what made it into the final build.'
  }
] as const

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
export const getStoryText = (project: Project, field: (typeof STORY)[number]['field']) =>
  field === 'copy' ? (hasCopy(project) ? project.copy : '') : (project[field] ?? '')

// The project after this one on the home page, in the same row, wrapping round
export const getNextProject = (projects: Project[], current: Project) => {
  const { featured, others } = getShowcase(projects, current.type)
  const row = featured ? [featured, ...others] : others
  const index = row.findIndex(({ slug }) => slug === current.slug)

  return row.length > 1 ? row[(index + 1) % row.length] : undefined
}
