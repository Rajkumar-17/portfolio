import { sections, type SectionId } from './sections'

/**
 * The sheet is landscape, matching the window it is drawn into, so the holding
 * fills the page instead of being letterboxed into a square in the middle.
 */
export const PLAN = { w: 160, h: 100 }

export type Pt = { x: number; y: number }

export type Parcel = {
  id: string
  owner: SectionId
  /** Closed polygon in plan units. */
  points: Pt[]
  centroid: Pt
  /** Row direction in degrees — planted rows follow the parcel, never the page. */
  angle: number
  rows: number
  /** 0 fallow — left blank; 1 light planting; 2 dense. */
  tone: 0 | 1 | 2
  seed: number
}

function noise(seed: number, i: number): number {
  const v = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453
  return (v - Math.floor(v)) * 2 - 1
}
const rand = (seed: number, i: number) => (noise(seed, i) + 1) / 2

/**
 * Field boundaries.
 *
 * A jittered lattice is walked cell by cell and each cell is emitted as a
 * quadrilateral whose corners are shared with its neighbours, so parcels tile
 * without gaps while no two edges are parallel — which is what stops a
 * generated plan reading as graph paper. Ownership is decided by which
 * holding's seat is nearest, weighted by its size, giving each holding a
 * ragged border rather than a drawn line.
 */
export function buildParcels(cols = 21, rows = 13): Parcel[] {
  const lattice: Pt[][] = []
  for (let r = 0; r <= rows; r++) {
    const row: Pt[] = []
    for (let c = 0; c <= cols; c++) {
      const edge = r === 0 || c === 0 || r === rows || c === cols
      const jx = edge ? 0 : noise(11, r * 97 + c) * (PLAN.w / cols) * 0.34
      const jy = edge ? 0 : noise(29, r * 53 + c) * (PLAN.h / rows) * 0.34
      row.push({ x: (c / cols) * PLAN.w + jx, y: (r / rows) * PLAN.h + jy })
    }
    lattice.push(row)
  }

  const parcels: Parcel[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const pts = [lattice[r][c], lattice[r][c + 1], lattice[r + 1][c + 1], lattice[r + 1][c]]
      const centroid = {
        x: pts.reduce((s, p) => s + p.x, 0) / 4,
        y: pts.reduce((s, p) => s + p.y, 0) / 4,
      }

      // nearest holding, weighted so the bigger ones claim more ground
      let owner: SectionId = sections[0].id
      let best = Infinity
      for (const s of sections) {
        const d = Math.hypot(s.cx - centroid.x, s.cy - centroid.y) / s.weight
        if (d < best) {
          best = d
          owner = s.id
        }
      }

      const seed = r * 131 + c
      // Leaving a good share of the plan fallow is what lets the planted
      // parcels read as parcels; hatching everything just makes grey.
      const t = rand(23, seed)
      parcels.push({
        id: `p-${r}-${c}`,
        owner,
        points: pts,
        centroid,
        angle: rand(7, seed) * 180,
        rows: 3 + Math.round(rand(13, seed) * 4),
        tone: t > 0.72 ? 2 : t > 0.38 ? 1 : 0,
        seed,
      })
    }
  }
  return parcels
}

export function toPath(points: Pt[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${r2(p.x)} ${r2(p.y)}`).join(' ') + ' Z'
}

/**
 * Planted rows clipped to the parcel. Lines are generated across the parcel's
 * bounding box at the parcel's own angle and rely on an SVG clipPath, which is
 * far cheaper than solving the polygon intersection per row.
 */
export function rowLines(p: Parcel): string {
  const xs = p.points.map((q) => q.x)
  const ys = p.points.map((q) => q.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const reach = Math.hypot(maxX - minX, maxY - minY) / 2

  const a = (p.angle * Math.PI) / 180
  const dx = Math.cos(a)
  const dy = Math.sin(a)
  // step perpendicular to the row direction
  const px = -dy
  const py = dx

  if (p.tone === 0) return ''

  const n = p.tone === 2 ? p.rows * 2 : p.rows
  let d = ''
  for (let i = 0; i <= n; i++) {
    // spread the rows across the parcel's full perpendicular extent
    const t = (i / n - 0.5) * 2 * reach
    const ox = cx + px * t
    const oy = cy + py * t
    d += `M ${r2(ox - dx * reach)} ${r2(oy - dy * reach)} L ${r2(ox + dx * reach)} ${r2(oy + dy * reach)} `
  }
  return d.trim()
}

/** Outer boundary of one holding, for the hover wash and the label anchor. */
export function holdingCentroid(parcels: Parcel[], owner: SectionId): Pt {
  const own = parcels.filter((p) => p.owner === owner)
  if (own.length === 0) return { x: 50, y: 50 }
  return {
    x: own.reduce((s, p) => s + p.centroid.x, 0) / own.length,
    y: own.reduce((s, p) => s + p.centroid.y, 0) / own.length,
  }
}

function r2(v: number): number {
  return Math.round(v * 100) / 100
}
