import { about, profile, projects, toolset, type Project } from '../data/content'

/**
 * The plan is divided into five holdings. These are the site's sections —
 * the bottom bar and the map are two views of the same list.
 */
export type SectionId = 'about' | 'skills' | 'projects' | 'craft' | 'contact'

export type Section = {
  id: SectionId
  /** Name lettered across the holding on the plan. */
  name: string
  /** Short form for the bottom bar. */
  short: string
  tag: string
  blurb: string
  /** Seat of the holding, in plan units (160 x 100). */
  cx: number
  cy: number
  /** Roughly how much of the plan this holding covers. */
  weight: number
}

export const sections: Section[] = [
  {
    id: 'about',
    name: 'About Me',
    short: 'About',
    tag: 'Le Vigneron',
    blurb:
      'Rajkumar Gehlot — full-stack engineer, game developer and 3D artist, working out of Jaipur.',
    cx: 33,
    cy: 29,
    weight: 1,
  },
  {
    id: 'skills',
    name: 'Skills',
    short: 'Skills',
    tag: 'Les Outils',
    blurb: 'Every tool, grouped by the job it does.',
    cx: 106,
    cy: 22,
    weight: 0.95,
  },
  {
    id: 'projects',
    name: 'Projects',
    short: 'Projects',
    tag: 'Les Parcelles',
    blurb:
      'Six systems in production at a lending company, plus an open-source backend built from scratch.',
    cx: 70,
    cy: 63,
    weight: 1.35,
  },
  {
    id: 'craft',
    name: 'Games & 3D',
    short: 'Games & 3D',
    tag: 'L’Atelier',
    blurb:
      'A Unity game shipped as a playable build, and modelling in Blender published as commercial assets.',
    cx: 128,
    cy: 58,
    weight: 1,
  },
  {
    id: 'contact',
    name: 'Contact',
    short: 'Contact',
    tag: 'La Maison',
    blurb: `${profile.availability}. ${profile.responseTime}.`,
    cx: 32,
    cy: 78,
    weight: 0.85,
  },
]

export const sectionById = (id: SectionId) => sections.find((s) => s.id === id)!

/** Which projects belong to which holding. */
export const projectsFor = (id: SectionId): Project[] => {
  if (id === 'projects')
    return projects.filter((p) => p.id !== 'monster-chase' && p.id !== 'virtual-earth')
  if (id === 'craft') return projects.filter((p) => p.id === 'monster-chase' || p.id === 'virtual-earth')
  return []
}

export const skillGroups = toolset
export const aboutCopy = about
