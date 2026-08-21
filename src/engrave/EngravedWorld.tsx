import { useMemo } from 'react'
import {
  box,
  crossHatch,
  hatchQuad,
  iso,
  parcelQuad,
  poly,
  rand,
  tree as treeShape,
} from './iso'
import { buildFields, buildProps, districts, districtById, GRID, roads } from './scene'

/**
 * The land, drawn as a copperplate engraving.
 *
 * Every element is line work — there are no flat fills. Tone comes entirely
 * from hatching density, which is what separates an engraved landscape from a
 * flat vector illustration.
 */
export function EngravedWorld() {
  const fields = useMemo(buildFields, [])
  const props = useMemo(buildProps, [])

  return (
    <g className="engraving">
      {/* --- ground: patchwork of hatched parcels --- */}
      <g stroke="var(--c-ink)" fill="none" strokeLinecap="round">
        {fields.map((f, i) => {
          const q = parcelQuad(f.x, f.y, f.w, f.h)
          const rows = f.rows * (f.tone === 2 ? 2 : f.tone === 1 ? 1.4 : 0.7)
          return (
            <g key={`f-${i}`}>
              <polygon
                points={poly(q)}
                fill="var(--c-field)"
                fillOpacity={f.tone === 2 ? 0.62 : f.tone === 1 ? 0.36 : 0.15}
                stroke="var(--c-ink)"
                strokeOpacity="0.62"
                strokeWidth="1.3"
              />
              <path
                d={
                  f.orient === 0
                    ? hatchQuad(q, Math.round(rows), f.seed)
                    : crossHatch(q, Math.round(rows))
                }
                strokeOpacity={f.tone === 2 ? 0.72 : f.tone === 1 ? 0.5 : 0.3}
                strokeWidth="1.05"
              />
            </g>
          )
        })}
      </g>

      {/* --- roads between settlements --- */}
      <g fill="none" stroke="var(--c-ink)" strokeOpacity="0.6" strokeLinecap="round">
        {roads.map(([a, b], i) => {
          const da = districtById(a)
          const db = districtById(b)
          if (!da || !db) return null
          const pa = iso({ x: da.cx, y: da.cy })
          const pb = iso({ x: db.cx, y: db.cy })
          const mid = {
            x: (pa.x + pb.x) / 2 + (rand(i * 7, 3) - 0.5) * 180,
            y: (pa.y + pb.y) / 2 + (rand(i * 7, 9) - 0.5) * 90,
          }
          const d = `M ${pa.x} ${pa.y} Q ${mid.x} ${mid.y} ${pb.x} ${pb.y}`
          return (
            <g key={`r-${i}`}>
              <path d={d} strokeWidth="13" stroke="var(--c-paper)" strokeOpacity="0.95" />
              <path d={d} strokeWidth="1.6" strokeDasharray="2 7" />
            </g>
          )
        })}
      </g>

      {/* --- settlements and woodland, painted back to front --- */}
      <g strokeLinejoin="round" strokeLinecap="round">
        {props.map((p, i) =>
          p.kind === 'building' ? (
            <BuildingMark key={`p-${i}`} {...p} />
          ) : (
            <TreeMark key={`p-${i}`} {...p} />
          ),
        )}
      </g>

      {/* --- district names, engraved into the plate --- */}
      <g>
        {districts.map((d) => {
          const p = iso({ x: d.cx, y: d.cy })
          return (
            <g key={`n-${d.id}`} style={{ pointerEvents: 'none' }}>
              <text
                x={p.x}
                y={p.y - 210}
                textAnchor="middle"
                fill="var(--c-ink)"
                fontSize={34}
                letterSpacing="0.24em"
                className="font-display"
                style={{ textTransform: 'uppercase' }}
              >
                {d.name}
              </text>
              <text
                x={p.x}
                y={p.y - 184}
                textAnchor="middle"
                fill="var(--c-ink)"
                fillOpacity="0.62"
                fontSize={16}
                letterSpacing="0.3em"
                className="font-display"
                style={{ textTransform: 'uppercase' }}
              >
                {d.tag}
              </text>
            </g>
          )
        })}
      </g>
    </g>
  )
}

function BuildingMark({
  x,
  y,
  w,
  h,
  height,
  seed,
  roof,
}: {
  x: number
  y: number
  w: number
  h: number
  height: number
  seed: number
  roof: boolean
}) {
  const { top, left, right } = box(x, y, w, h, height)

  return (
    <g stroke="var(--c-ink)" strokeWidth="1.35">
      {/* shadowed faces carry heavier hatching than the lit roof */}
      <polygon points={poly(left)} fill="var(--c-paper)" strokeOpacity="0.95" />
      <path d={hatchQuad(left, 7, seed)} strokeOpacity="0.7" strokeWidth="0.9" />
      <polygon points={poly(right)} fill="var(--c-paper)" strokeOpacity="0.95" />
      <path d={hatchQuad(right, 5, seed + 3)} strokeOpacity="0.42" strokeWidth="0.9" />
      <polygon points={poly(top)} fill="var(--c-paper)" strokeOpacity="0.95" />
      {roof && <path d={crossHatch(top, 5)} strokeOpacity="0.5" strokeWidth="0.85" />}
    </g>
  )
}

function TreeMark({ x, y, size, seed }: { x: number; y: number; size: number; seed: number }) {
  const p = iso({ x, y })
  const t = treeShape(p.x, p.y, size, seed)

  return (
    <g stroke="var(--c-ink)" strokeWidth="1.2">
      <path d={t.trunk} strokeOpacity="0.85" />
      <path d={t.canopy} fill="var(--c-paper)" strokeOpacity="0.9" />
      <path d={t.shade} strokeOpacity="0.55" strokeWidth="0.85" />
    </g>
  )
}

/** Bounding box of the whole plate, for the camera to fit against. */
export function worldBounds() {
  const corners = [
    iso({ x: 0, y: 0 }),
    iso({ x: GRID, y: 0 }),
    iso({ x: GRID, y: GRID }),
    iso({ x: 0, y: GRID }),
  ]
  const xs = corners.map((c) => c.x)
  const ys = corners.map((c) => c.y)
  const pad = 130
  return {
    minX: Math.min(...xs) - pad,
    maxX: Math.max(...xs) + pad,
    minY: Math.min(...ys) - pad,
    maxY: Math.max(...ys) + pad,
  }
}
