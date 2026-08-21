/**
 * Fog closing in where the surveyed land runs out.
 *
 * Old plates stop at the edge of what the cartographer actually walked, and
 * the unknown is drawn as weather rather than as a hard border. Two passes:
 * a soft radial wash that dissolves the rim into the paper, and a bank of
 * drawn cloud lobes so the boundary still reads as ink rather than a CSS
 * gradient laid over the top.
 */
export function BoundaryFog({ w, h }: { w: number; h: number }) {
  const lobes = 96
  const cx = w / 2
  const cy = h / 2
  // Follow the plate's diamond rather than a circle, so fog hugs the coast.
  const rx = w * 0.44
  const ry = h * 0.44

  return (
    <g style={{ pointerEvents: 'none' }} aria-hidden="true">
      <defs>
        <radialGradient id="fog-wash" cx="50%" cy="50%" r="50%">
          <stop offset="40%" stopColor="var(--c-paper)" stopOpacity="0" />
          <stop offset="62%" stopColor="var(--c-paper)" stopOpacity="0.5" />
          <stop offset="80%" stopColor="var(--c-paper)" stopOpacity="0.92" />
          <stop offset="100%" stopColor="var(--c-paper)" stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* drawn cloud bank around the rim */}
      <g fill="var(--c-paper)" stroke="var(--c-ink)" strokeOpacity="0.16" strokeWidth="1.4">
        {Array.from({ length: lobes }, (_, i) => {
          const a = (i / lobes) * Math.PI * 2
          // deterministic wobble so the bank never looks like a ring of circles
          const n = Math.sin(i * 12.9898) * 43758.5453
          const j = (n - Math.floor(n)) * 2 - 1
          const n2 = Math.sin(i * 78.233) * 12345.6789
          const j2 = (n2 - Math.floor(n2)) * 2 - 1

          const r = 1 + j * 0.035
          return (
            <ellipse
              key={i}
              cx={cx + Math.cos(a) * rx * r}
              cy={cy + Math.sin(a) * ry * r}
              rx={w * (0.075 + j2 * 0.022)}
              ry={h * (0.085 + j * 0.025)}
              fillOpacity={0.92}
            />
          )
        })}
      </g>

      {/* wash that dissolves whatever the bank did not cover */}
      <rect x="0" y="0" width={w} height={h} fill="url(#fog-wash)" />
    </g>
  )
}
