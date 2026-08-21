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
export function EngravedWorld({ zoom }: { zoom: number }) {
  const fields = useMemo(buildFields, [])
  const props = useMemo(buildProps, [])

  /**
   * Level of detail. Every stroke scales with the camera transform, so without
   * this the hatching collapses into grey mush when zoomed out and the burin
   * lines fatten into slabs when zoomed in. Line weight is therefore divided
   * back out by the zoom (clamped, so it never disappears), and the finest
   * passes drop out entirely below the zoom where they stop being readable.
   */
  const k = Math.min(3.2, Math.max(0.75, 1 / Math.max(zoom, 0.001)))
  const showHatch = zoom > 0.3
  const showTrees = zoom > 0.24
  const showDetail = zoom > 0.52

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
                strokeWidth={1.1 * k}
              />
              {showHatch && (
                <path
                  d={
                    f.orient === 0
                      ? hatchQuad(q, Math.round(rows), f.seed)
                      : crossHatch(q, Math.round(rows))
                  }
                  strokeOpacity={f.tone === 2 ? 0.72 : f.tone === 1 ? 0.5 : 0.3}
                  strokeWidth={0.85 * k}
                />
              )}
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
              <path d={d} strokeWidth={11 * k} stroke="var(--c-paper)" strokeOpacity="0.95" />
              <path d={d} strokeWidth={1.4 * k} strokeDasharray={`${2 * k} ${7 * k}`} />
            </g>
          )
        })}
      </g>

      {/* --- settlements and woodland, painted back to front --- */}
      <g strokeLinejoin="round" strokeLinecap="round">
        {props.map((p, i) =>
          p.kind === 'building' ? (
            <BuildingMark key={`p-${i}`} {...p} k={k} detail={showDetail} />
          ) : showTrees ? (
            <TreeMark key={`p-${i}`} {...p} k={k} detail={showDetail} />
          ) : null,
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
  mast,
  age,
  k,
  detail,
}: {
  x: number
  y: number
  w: number
  h: number
  height: number
  seed: number
  roof: boolean
  mast: boolean
  age: number
  k: number
  detail: boolean
}) {
  const { top, left, right } = box(x, y, w, h, height)
  // Storeys read as glazing bands; a tower gets more of them than a cottage.
  const storeys = Math.max(3, Math.round(height * 2.4))
  const apex = iso({ x: x + w / 2, y: y + h / 2, z: height })

  return (
    <g stroke="var(--c-ink)" strokeWidth={1.15 * k}>
      {/* shadowed faces carry heavier hatching than the lit roof */}
      <polygon points={poly(left)} fill="var(--c-paper)" strokeOpacity="0.95" />
      {detail && (
        <path
          d={hatchQuad(left, age > 0.55 ? storeys : 7, seed)}
          strokeOpacity="0.7"
          strokeWidth={0.8 * k}
        />
      )}
      <polygon points={poly(right)} fill="var(--c-paper)" strokeOpacity="0.95" />
      {detail && (
        <path
          d={hatchQuad(right, age > 0.55 ? storeys : 5, seed + 3)}
          strokeOpacity="0.42"
          strokeWidth={0.8 * k}
        />
      )}
      <polygon points={poly(top)} fill="var(--c-paper)" strokeOpacity="0.95" />
      {roof && detail && <path d={crossHatch(top, 5)} strokeOpacity="0.5" strokeWidth={0.8 * k} />}

      {/* aerials and masts — the skyline tell of the newer districts */}
      {mast && (
        <g strokeOpacity="0.8" strokeWidth={1 * k}>
          <path d={`M ${apex.x} ${apex.y} L ${apex.x} ${apex.y - 26 - age * 22}`} />
          {detail && (
            <path
              d={`M ${apex.x - 5} ${apex.y - 20 - age * 16} L ${apex.x + 5} ${apex.y - 20 - age * 16}`}
              strokeOpacity="0.6"
            />
          )}
        </g>
      )}
    </g>
  )
}

function TreeMark({
  x,
  y,
  size,
  seed,
  k,
  detail,
}: {
  x: number
  y: number
  size: number
  seed: number
  k: number
  detail: boolean
}) {
  const p = iso({ x, y })
  const t = treeShape(p.x, p.y, size, seed)

  return (
    <g stroke="var(--c-ink)" strokeWidth={1 * k}>
      {detail && <path d={t.trunk} strokeOpacity="0.85" />}
      <path d={t.canopy} fill="var(--c-field)" fillOpacity="0.5" strokeOpacity="0.9" />
      {/* the shade pass is what stops a canopy reading as a blank disc, so it
          survives even at the coarsest level of detail */}
      <path d={t.shade} strokeOpacity={detail ? 0.55 : 0.4} strokeWidth={0.75 * k} />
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
