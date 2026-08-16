/**
 * Single source of truth for the grimoire's design tokens.
 *
 * These values are mirrored in `src/index.css` inside the Tailwind `@theme`
 * block (so `bg-void`, `text-mana`, … resolve). Import from here whenever a
 * colour is needed in TypeScript — canvas painting, inline SVG fills, meta
 * tags — so the two never drift apart silently.
 */

export const palette = {
  void: '#05030F',
  abyss: '#0D0A1F',
  mana: '#A855F7',
  manaDeep: '#6D28D9',
  arcane: '#22D3EE',
  ember: '#F0ABFC',
  gold: '#FBBF24',
  parchment: '#C4B5D8',
} as const

export type PaletteKey = keyof typeof palette

export const fonts = {
  display: '"Cinzel", "Iowan Old Style", Georgia, serif',
  system: '"Rajdhani", "SF Mono", ui-monospace, monospace',
  body: '"Inter", system-ui, -apple-system, sans-serif',
} as const

/** Timing (ms) for the intro sequence beats. Shared by the component and its tests. */
export const introTiming = {
  systemLineIn: 400,
  transformStart: 2000,
  transformDuration: 1200,
  windowIn: 3400,
  autoAdvance: 7000,
  skipLinkIn: 500,
} as const

/** Page aspect ratio (width / height) of a single leaf of the book. */
export const PAGE_RATIO = 0.72

export const SITE = {
  url: 'https://rajkumar-grimoire.vercel.app',
  ogImage: '/og.svg',
  title: "Rajkumar Gehlot — The Hunter's Grimoire",
} as const
