/**
 * Isometric projection and engraving primitives.
 *
 * The reference for this world is a copperplate engraving: everything is line
 * work, tone comes from hatching density, and there is no flat fill anywhere.
 * These helpers generate that vocabulary procedurally so the scene can be
 * composed from data instead of drawn by hand.
 */

export type Pt = { x: number; y: number }
export type Cell = { x: number; y: number; z?: number }

/** Classic 2:1 dimetric. Wide enough to read as aerial, not a flat plan. */
export const TILE_W = 64
export const TILE_H = 32
export const TILE_Z = 26

export function iso(c: Cell): Pt {
  const z = c.z ?? 0
  return {
    x: (c.x - c.y) * (TILE_W / 2),
    y: (c.x + c.y) * (TILE_H / 2) - z * TILE_Z,
  }
}

export function poly(pts: Pt[]): string {
  return pts.map((p) => `${r(p.x)},${r(p.y)}`).join(' ')
}

export function lerp(a: Pt, b: Pt, t: number): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

/** Deterministic noise in [-1,1] so the same world is drawn every visit. */
export function noise(seed: number, i: number): number {
  const v = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453
  return (v - Math.floor(v)) * 2 - 1
}

export function rand(seed: number, i: number): number {
  return (noise(seed, i) + 1) / 2
}

/**
 * Row hatching across a quad — the vineyard-row texture that carries all the
 * tone in an engraving. Rows run parallel to the AB/DC edge pair, so a parcel's
 * hatching follows its own orientation the way ploughed rows follow a field.
 */
export function hatchQuad(
  [a, b, c, d]: [Pt, Pt, Pt, Pt],
  rows: number,
  seed: number,
  jitter = 0.35,
): string {
  let out = ''
  for (let i = 1; i < rows; i++) {
    const t = i / rows
    const p1 = lerp(a, d, t)
    const p2 = lerp(b, c, t)
    // break each row so it reads as a drawn stroke rather than a ruled line
    const gap = 0.04 + rand(seed, i) * 0.05
    const s = gap * jitter
    const q1 = lerp(p1, p2, s)
    const q2 = lerp(p1, p2, 1 - s)
    out += `M ${r(q1.x)} ${r(q1.y)} L ${r(q2.x)} ${r(q2.y)} `
  }
  return out.trim()
}

/** Cross-hatch: a second, sparser pass at the opposite orientation. */
export function crossHatch([a, b, c, d]: [Pt, Pt, Pt, Pt], rows: number): string {
  let out = ''
  for (let i = 1; i < rows; i++) {
    const t = i / rows
    const p1 = lerp(a, b, t)
    const p2 = lerp(d, c, t)
    out += `M ${r(p1.x)} ${r(p1.y)} L ${r(p2.x)} ${r(p2.y)} `
  }
  return out.trim()
}

/** The four corners of a ground parcel, in iso space. */
export function parcelQuad(x: number, y: number, w: number, h: number): [Pt, Pt, Pt, Pt] {
  return [
    iso({ x, y }),
    iso({ x: x + w, y }),
    iso({ x: x + w, y: y + h }),
    iso({ x, y: y + h }),
  ]
}

/** Top and two visible side faces of an isometric box. */
export function box(x: number, y: number, w: number, h: number, height: number) {
  const top: [Pt, Pt, Pt, Pt] = [
    iso({ x, y, z: height }),
    iso({ x: x + w, y, z: height }),
    iso({ x: x + w, y: y + h, z: height }),
    iso({ x, y: y + h, z: height }),
  ]
  const left: [Pt, Pt, Pt, Pt] = [
    iso({ x, y: y + h, z: height }),
    iso({ x: x + w, y: y + h, z: height }),
    iso({ x: x + w, y: y + h }),
    iso({ x, y: y + h }),
  ]
  const right: [Pt, Pt, Pt, Pt] = [
    iso({ x: x + w, y, z: height }),
    iso({ x: x + w, y: y + h, z: height }),
    iso({ x: x + w, y: y + h }),
    iso({ x: x + w, y }),
  ]
  return { top, left, right }
}

/**
 * A tree: an irregular canopy outline plus interior hatch ticks. Drawn small
 * and repeated in clusters, which is what gives an engraved landscape its
 * woodland texture.
 */
export function tree(cx: number, cy: number, size: number, seed: number) {
  const lobes = 7
  const pts: Pt[] = []
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 - Math.PI / 2
    const rr = size * (0.78 + rand(seed, i) * 0.42)
    pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.82 - size * 0.5 })
  }

  let canopy = `M ${r(pts[0].x)} ${r(pts[0].y)}`
  for (let i = 0; i < lobes; i++) {
    const p = pts[i]
    const q = pts[(i + 1) % lobes]
    const mx = (p.x + q.x) / 2 + noise(seed, i + 20) * size * 0.28
    const my = (p.y + q.y) / 2 + noise(seed, i + 40) * size * 0.28
    canopy += ` Q ${r(mx)} ${r(my)} ${r(q.x)} ${r(q.y)}`
  }
  canopy += ' Z'

  let shade = ''
  for (let i = 0; i < 4; i++) {
    const t = 0.25 + i * 0.16
    const y = cy - size * 0.5 + size * (t - 0.4)
    const half = size * 0.55 * (1 - Math.abs(t - 0.5) * 1.1)
    shade += `M ${r(cx - half * 0.1)} ${r(y)} L ${r(cx + half)} ${r(y)} `
  }

  const trunk = `M ${r(cx)} ${r(cy)} L ${r(cx)} ${r(cy - size * 0.45)}`
  return { canopy, shade: shade.trim(), trunk }
}

function r(v: number): number {
  return Math.round(v * 10) / 10
}
