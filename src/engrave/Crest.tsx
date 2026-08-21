import { iso } from './iso'
import type { Site } from './scene'

type Props = {
  site: Site
  active: boolean
  onSelect: () => void
}

/**
 * A crest pinned to a settlement. Filled solid so it reads as an applied
 * marker sitting on top of the plate rather than part of the engraving.
 */
export function Crest({ site, active, onSelect }: Props) {
  const p = iso({ x: site.x, y: site.y })
  const shield = 'M -13 -15 L 13 -15 L 13 3 Q 13 15 0 21 Q -13 15 -13 3 Z'

  const glyph = {
    project: <rect x={-4} y={-8} width={8} height={8} transform="rotate(45 0 -4)" />,
    stall: <path d="M -5 -1 L 0 -9 L 5 -1 Z" />,
    place: <circle cx={0} cy={-5} r={4} />,
    home: <path d="M -5 -1 L -5 -5 L 0 -10 L 5 -5 L 5 -1 Z" />,
  }[site.kind]

  return (
    <g
      transform={`translate(${p.x} ${p.y - 26})`}
      className="cursor-pointer"
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      {/* Generous invisible hit target: the crest itself is only ~26px wide,
          which is well under a comfortable tap target at map zoom. */}
      <circle cx={0} cy={6} r={30} fill="transparent" />

      {/* stake into the ground */}
      <path d="M 0 21 L 0 30" stroke="var(--c-ink)" strokeWidth="1.2" strokeOpacity="0.55" />

      <path
        d={shield}
        fill={active ? 'var(--c-seal)' : 'var(--c-ink)'}
        stroke="var(--c-paper)"
        strokeWidth="1.5"
      />
      <g fill="var(--c-paper)" fillOpacity="0.92">{glyph}</g>

      <text
        y={44}
        textAnchor="middle"
        className="font-display"
        fill="var(--c-ink)"
        fillOpacity={active ? 1 : 0.78}
        fontSize={15}
        letterSpacing="0.16em"
        style={{ textTransform: 'uppercase', pointerEvents: 'none' }}
      >
        {site.label}
      </text>
    </g>
  )
}
