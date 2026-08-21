import { rand, noise } from './iso'
import { projects, toolset, type Project } from '../data/content'

/** The land is a GRID x GRID diamond in isometric cell space. */
export const GRID = 62

export type Field = {
  x: number
  y: number
  w: number
  h: number
  seed: number
  /** Rows follow the parcel's long axis, as ploughed rows do. */
  orient: 0 | 1
  rows: number
  /** 0 fallow (sparse) … 2 dense crop. */
  tone: 0 | 1 | 2
}

export type Building = {
  kind: 'building'
  x: number
  y: number
  w: number
  h: number
  height: number
  seed: number
  /** Roof ridge runs along the long side. */
  roof: boolean
}

export type Tree = { kind: 'tree'; x: number; y: number; size: number; seed: number }
export type Prop = Building | Tree

export type District = {
  id: string
  name: string
  tag: string
  blurb: string
  /** Cell coordinates of the district centre. */
  cx: number
  cy: number
  seed: number
  sites: Site[]
}

export type Site = {
  id: string
  label: string
  x: number
  y: number
  project?: Project
  items?: readonly string[]
  kind: 'project' | 'stall' | 'place' | 'home'
}

const byId = (id: string) => projects.find((p) => p.id === id)!

/**
 * Six districts. The production work occupies the largest, most central
 * ground because that is what is actually being sold; games and 3D flank it.
 */
export const districts: District[] = [
  {
    id: 'backend',
    name: 'The Backend Reach',
    tag: 'Full-stack',
    blurb:
      'Five production systems at a lending company — loans, field operations, dealers and finance. Node, Postgres, Redis, queues, and the deployments at 2am.',
    cx: 14,
    cy: 30,
    seed: 11,
    sites: [
      { id: 'lms', label: 'Loan Management System', x: 10, y: 26, project: byId('lms'), kind: 'project' },
      { id: 'ascend-staff', label: 'Ascend Staff', x: 19, y: 27, project: byId('ascend-staff'), kind: 'project' },
      { id: 'partners-web', label: 'Partners Web', x: 10, y: 35, project: byId('partners-web'), kind: 'project' },
      { id: 'accounts-portal', label: 'Accounts Portal', x: 19, y: 36, project: byId('accounts-portal'), kind: 'project' },
      { id: 'authenticator', label: 'Authenticator', x: 15, y: 31, project: byId('authenticator'), kind: 'project' },
    ],
  },
  {
    id: 'ai',
    name: 'The AI Expanse',
    tag: 'AI & automation',
    blurb:
      'OCR pipelines reading loan documents, extraction workflows that removed manual review, résumé parsing that collapsed hiring into one flow. AI pointed at the step that actually hurt.',
    cx: 34,
    cy: 11,
    seed: 29,
    sites: [
      { id: 'hr-portal', label: 'HR Portal', x: 31, y: 8, project: byId('hr-portal'), kind: 'project' },
      { id: 'ocr', label: 'OCR & extraction', x: 38, y: 12, kind: 'place' },
      { id: 'n8n', label: 'n8n automation', x: 32, y: 15, kind: 'place' },
    ],
  },
  {
    id: 'games',
    name: 'Game Isles',
    tag: 'Unity & C#',
    blurb:
      'Monster Chase — built in Unity, shipped as a playable Android build. Game loop, chase behaviour and follow camera all written from scratch in C#.',
    cx: 30,
    cy: 44,
    seed: 47,
    sites: [
      { id: 'monster-chase', label: 'Monster Chase', x: 27, y: 41, project: byId('monster-chase'), kind: 'project' },
      { id: 'virtual-earth', label: 'Virtual Earth', x: 34, y: 47, project: byId('virtual-earth'), kind: 'project' },
    ],
  },
  {
    id: 'blender',
    name: 'Blender Highlands',
    tag: '3D & modelling',
    blurb:
      'Modelling in Blender, published as commercial assets. Two models on CGTrader, a portfolio on Behance, and Three.js experiments bringing it into the browser.',
    cx: 49,
    cy: 22,
    seed: 63,
    sites: [
      { id: 'cgtrader', label: 'CGTrader', x: 46, y: 19, kind: 'place' },
      { id: 'behance', label: 'Behance', x: 53, y: 22, kind: 'place' },
      { id: 'basic-scene', label: 'Three.js scene', x: 47, y: 26, kind: 'place' },
    ],
  },
  {
    id: 'market',
    name: 'The Skills Market',
    tag: 'Toolset',
    blurb: 'Every tool laid out by trade. Wander the stalls.',
    cx: 48,
    cy: 47,
    seed: 83,
    sites: toolset.map((g, i) => {
      const a = (i / toolset.length) * Math.PI * 2
      return {
        id: `stall-${g.group}`,
        label: g.group,
        x: Math.round(48 + Math.cos(a) * 5),
        y: Math.round(47 + Math.sin(a) * 5),
        items: g.items,
        kind: 'stall' as const,
      }
    }),
  },
  {
    id: 'home',
    name: 'Jaipur Harbour',
    tag: 'About & contact',
    blurb:
      'Where the map is drawn from. Jaipur, India — available for freelance, and the fastest way to reach me.',
    cx: 13,
    cy: 50,
    seed: 97,
    sites: [
      { id: 'about', label: 'About', x: 11, y: 48, kind: 'home' },
      { id: 'contact', label: 'Get in touch', x: 16, y: 52, kind: 'home' },
    ],
  },
]

/** Roads run between district centres. */
export const roads: Array<[string, string]> = [
  ['home', 'backend'],
  ['backend', 'ai'],
  ['backend', 'games'],
  ['ai', 'blender'],
  ['games', 'market'],
  ['blender', 'market'],
]

/**
 * Patchwork of fields covering the land.
 *
 * Rows of varying depth, each split into parcels of varying width, which is
 * how real field boundaries read from the air — never a regular grid. Parcels
 * that would sit on top of a district are dropped so the settlement has room.
 */
export function buildFields(): Field[] {
  const fields: Field[] = []
  let y = 0
  let i = 0

  while (y < GRID) {
    const h = 3 + Math.round(rand(7, i) * 4)
    let x = 0
    while (x < GRID) {
      const w = 3 + Math.round(rand(13, i * 31 + x) * 6)
      const cx = x + w / 2
      const cy = y + h / 2

      const nearDistrict = districts.some(
        (d) => Math.abs(d.cx - cx) < 7 && Math.abs(d.cy - cy) < 7,
      )

      if (!nearDistrict) {
        const t = rand(23, i * 17 + x)
        fields.push({
          x,
          y,
          w: Math.min(w, GRID - x),
          h: Math.min(h, GRID - y),
          seed: i * 101 + x,
          orient: rand(31, i + x) > 0.5 ? 1 : 0,
          rows: 3 + Math.round(t * 7),
          tone: t > 0.72 ? 2 : t > 0.34 ? 1 : 0,
        })
      }
      x += w
      i++
    }
    y += h
  }
  return fields
}

/**
 * Settlement props for one district: a cluster of buildings around the centre
 * with woodland scattered at the edge. Returned depth-sorted so the caller can
 * paint back-to-front.
 */
export function buildProps(): Prop[] {
  const props: Prop[] = []

  for (const d of districts) {
    const count = 16 + Math.round(rand(d.seed, 1) * 10)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + noise(d.seed, i) * 0.5
      const dist = 1.4 + rand(d.seed, i * 3) * 5.2
      props.push({
        kind: 'building',
        x: d.cx + Math.cos(a) * dist,
        y: d.cy + Math.sin(a) * dist,
        w: 1 + rand(d.seed, i * 5) * 1.5,
        h: 1 + rand(d.seed, i * 7) * 1.5,
        height: 0.7 + rand(d.seed, i * 11) * 1.6,
        seed: d.seed * 13 + i,
        roof: rand(d.seed, i * 17) > 0.35,
      })
    }

    const trees = 26 + Math.round(rand(d.seed, 2) * 16)
    for (let i = 0; i < trees; i++) {
      const a = rand(d.seed + 5, i * 3) * Math.PI * 2
      const dist = 5.5 + rand(d.seed + 5, i * 7) * 5
      props.push({
        kind: 'tree',
        x: d.cx + Math.cos(a) * dist,
        y: d.cy + Math.sin(a) * dist * 0.9,
        size: 20 + rand(d.seed + 5, i * 11) * 16,
        seed: d.seed * 29 + i,
      })
    }
  }

  // scattered copses in open country, kept clear of the settlements
  for (let i = 0; i < 260; i++) {
    const x = rand(303, i * 3) * GRID
    const y = rand(707, i * 5) * GRID
    if (districts.some((d) => Math.hypot(d.cx - x, d.cy - y) < 9)) continue
    props.push({ kind: 'tree', x, y, size: 16 + rand(909, i) * 14, seed: i * 37 })
  }

  return props.sort((a, b) => a.x + a.y - (b.x + b.y))
}

export const districtById = (id: string) => districts.find((d) => d.id === id)
