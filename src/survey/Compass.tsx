/**
 * Compass rose.
 *
 * Drawn the way an engraver would cut one: eight points alternating light and
 * shadowed so the star reads as a raised form under a single light source,
 * with the cardinals long and the ordinals short. Purely decorative furniture,
 * so it is hidden from assistive tech.
 */
export function Compass({ size = 74 }: { size?: number }) {
  const r = 50
  const cardinal = 46
  const ordinal = 26
  const waist = 7

  /** One point of the star, split into a lit and a shadowed half. */
  const point = (angle: number, len: number) => {
    const a = (angle * Math.PI) / 180
    const tip = { x: Math.cos(a) * len, y: Math.sin(a) * len }
    const l = { x: Math.cos(a + Math.PI / 2) * waist, y: Math.sin(a + Math.PI / 2) * waist }
    const rt = { x: Math.cos(a - Math.PI / 2) * waist, y: Math.sin(a - Math.PI / 2) * waist }
    return {
      lit: `M 0 0 L ${f(rt.x)} ${f(rt.y)} L ${f(tip.x)} ${f(tip.y)} Z`,
      shade: `M 0 0 L ${f(l.x)} ${f(l.y)} L ${f(tip.x)} ${f(tip.y)} Z`,
    }
  }

  const cardinals = [270, 0, 90, 180].map((a) => point(a, cardinal))
  const ordinals = [315, 45, 135, 225].map((a) => point(a, ordinal))

  return (
    <svg
      width={size}
      height={size}
      viewBox="-58 -58 116 116"
      aria-hidden="true"
      className="text-ink"
    >
      {/* graduated ring */}
      <circle r={r} fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <circle r={r - 4} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.6" />
      <g stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.7">
        {Array.from({ length: 32 }, (_, i) => {
          const a = (i / 32) * Math.PI * 2
          const long = i % 4 === 0
          const inner = long ? r - 8 : r - 5.5
          return (
            <line
              key={i}
              x1={Math.cos(a) * inner}
              y1={Math.sin(a) * inner}
              x2={Math.cos(a) * (r - 4)}
              y2={Math.sin(a) * (r - 4)}
            />
          )
        })}
      </g>

      {/* ordinals sit under the cardinals */}
      <g stroke="currentColor" strokeWidth="0.7">
        {ordinals.map((p, i) => (
          <g key={`o${i}`}>
            <path d={p.lit} fill="var(--c-paper)" strokeOpacity="0.55" />
            <path d={p.shade} fill="currentColor" fillOpacity="0.28" strokeOpacity="0.55" />
          </g>
        ))}
      </g>

      <g stroke="currentColor" strokeWidth="0.9">
        {cardinals.map((p, i) => (
          <g key={`c${i}`}>
            <path d={p.lit} fill="var(--c-paper)" strokeOpacity="0.8" />
            <path d={p.shade} fill="currentColor" fillOpacity="0.72" strokeOpacity="0.8" />
          </g>
        ))}
      </g>

      {/* north is the only point that gets named and coloured */}
      <circle r={3.4} fill="var(--c-paper)" stroke="currentColor" strokeWidth="0.9" />
      <text
        x={0}
        y={-r + 13}
        textAnchor="middle"
        className="font-display"
        fill="var(--c-seal)"
        fontSize="13"
        letterSpacing="0.06em"
      >
        N
      </text>
    </svg>
  )
}

function f(v: number): number {
  return Math.round(v * 100) / 100
}
