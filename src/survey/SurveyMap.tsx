import { useMemo, useState } from 'react'
import { buildParcels, holdingCentroid, rowLines, toPath, PLAN } from './parcels'
import { sections, type SectionId } from './sections'

type Props = {
  active: SectionId | null
  onOpen: (id: SectionId) => void
}

/**
 * The estate plan. One static drawing — no camera, no zoom — so the whole
 * holding is legible at a glance and hovering is the only interaction that
 * needs explaining.
 */
export function SurveyMap({ active, onOpen }: Props) {
  const parcels = useMemo(() => buildParcels(), [])
  const [hover, setHover] = useState<SectionId | null>(null)
  const lit = hover ?? active

  const seats = useMemo(
    () => sections.map((s) => ({ ...s, seat: holdingCentroid(parcels, s.id) })),
    [parcels],
  )

  return (
    <svg
      viewBox={`-3 -4 ${PLAN.w + 6} ${PLAN.h + 8}`}
      className="h-full w-full"
      // Fill the ruled frame rather than letterbox inside it. Slicing crops
      // the outermost parcels, which is what a sheet does at its neat line;
      // stretching instead would drag the lettering out of shape.
      preserveAspectRatio="xMidYMid slice"
      // Hover is cleared at the sheet edge as well as per parcel: a pointer
      // that leaves the window mid-parcel never fires the parcel's own
      // mouseleave, which would otherwise strand the highlight on the wrong
      // holding and overrule the open section.
      onMouseLeave={() => setHover(null)}
      role="img"
      aria-label="Plan of Rajkumar Gehlot's work, divided into five holdings"
    >
      <defs>
        {parcels.map((p) => (
          <clipPath key={`c-${p.id}`} id={`clip-${p.id}`}>
            <path d={toPath(p.points)} />
          </clipPath>
        ))}
      </defs>

      {/* --- survey grid, drawn under the land --- */}
      <g stroke="var(--c-ink)" strokeOpacity="0.16" strokeWidth="0.14">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`gv-${i}`} x1={(i / 8) * PLAN.w} y1={-4} x2={(i / 8) * PLAN.w} y2={PLAN.h + 4} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`gh-${i}`} x1={-3} y1={(i / 6) * PLAN.h} x2={PLAN.w + 3} y2={(i / 6) * PLAN.h} />
        ))}
      </g>

      {/* --- parcels --- */}
      <g>
        {parcels.map((p) => {
          const on = lit === p.owner
          return (
            <g
              key={p.id}
              onMouseEnter={() => setHover(p.owner)}
              onMouseLeave={() => setHover((h) => (h === p.owner ? null : h))}
              onClick={() => onOpen(p.owner)}
              className="cursor-pointer"
            >
              <path
                d={toPath(p.points)}
                fill={on ? 'var(--c-seal)' : 'var(--c-field)'}
                fillOpacity={on ? 0.2 : 0.15}
                stroke={on ? 'var(--c-seal)' : 'var(--c-ink)'}
                strokeOpacity={on ? 0.85 : 0.5}
                strokeWidth={on ? 0.34 : 0.2}
                style={{ transition: 'fill 220ms ease, stroke 220ms ease, fill-opacity 220ms ease' }}
              />
              <path
                d={rowLines(p)}
                clipPath={`url(#clip-${p.id})`}
                stroke={on ? 'var(--c-seal)' : 'var(--c-ink)'}
                strokeOpacity={on ? 0.55 : 0.3}
                strokeWidth={on ? 0.14 : 0.11}
                fill="none"
                style={{ transition: 'stroke 220ms ease, stroke-opacity 220ms ease' }}
              />
            </g>
          )
        })}
      </g>

      {/* --- holding names, lettered across the land --- */}
      <g style={{ pointerEvents: 'none' }}>
        {seats.map((s) => {
          const on = lit === s.id
          return (
            <g key={s.id} style={{ transition: 'opacity 220ms ease' }}>
              <text
                x={s.seat.x}
                y={s.seat.y}
                textAnchor="middle"
                className="font-display"
                fill={on ? 'var(--c-seal)' : 'var(--c-ink)'}
                fontSize={on ? 3.9 : 3.5}
                letterSpacing="0.24"
                style={{
                  textTransform: 'uppercase',
                  paintOrder: 'stroke fill',
                  stroke: 'var(--c-paper)',
                  strokeWidth: 1.1,
                  strokeLinejoin: 'round',
                  transition: 'fill 220ms ease, font-size 220ms ease',
                }}
              >
                {s.name}
              </text>
              <text
                x={s.seat.x}
                y={s.seat.y + 3.1}
                textAnchor="middle"
                className="font-display"
                fill={on ? 'var(--c-seal)' : 'var(--c-ink)'}
                fillOpacity={on ? 0.85 : 0.5}
                fontSize={1.85}
                letterSpacing="0.3"
                style={{
                  textTransform: 'uppercase',
                  fontStyle: 'italic',
                  paintOrder: 'stroke fill',
                  stroke: 'var(--c-paper)',
                  strokeWidth: 0.9,
                  strokeLinejoin: 'round',
                }}
              >
                {s.tag}
              </text>
            </g>
          )
        })}
      </g>

      {/* --- marker ring on the open holding, as a surveyor would circle it --- */}
      {active &&
        (() => {
          const s = seats.find((x) => x.id === active)
          if (!s) return null
          return (
            <g style={{ pointerEvents: 'none' }}>
              <circle
                cx={s.seat.x}
                cy={s.seat.y - 1}
                r={7.5}
                fill="none"
                stroke="var(--c-seal)"
                strokeWidth="0.4"
              />
              <circle cx={s.seat.x + 6.6} cy={s.seat.y - 4.5} r={0.55} fill="var(--c-seal)" />
            </g>
          )
        })()}
    </svg>
  )
}
