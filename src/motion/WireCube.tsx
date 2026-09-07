import { useId } from 'react'
import { motion, type Variants } from 'motion/react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { EASE } from './Reveal'

/**
 * Blender's default cube, in isometric projection — now lit like a hologram.
 *
 * Nine visible edges stroke on one at a time, the corner vertices pop, then two
 * faces resolve to a translucent fill — the wireframe-to-rendered idea the rest
 * of the page borrows. Edges run cyan, vertices magenta, and both sit under an
 * SVG blur bloom so the thing reads as projected light rather than as line art.
 * Purely decorative, so it is hidden from assistive tech.
 *
 * Geometry: a regular hexagon (the silhouette) plus the three-spoke Y where the
 * near corner projects onto the centre.
 */

const T = [100, 50] // top
const UR = [143.3, 75] // upper right
const LR = [143.3, 125] // lower right
const B = [100, 150] // bottom
const LL = [56.7, 125] // lower left
const UL = [56.7, 75] // upper left
const C = [100, 100] // near corner, projected to the centre

const EDGES = [
  [T, UR],
  [UR, LR],
  [LR, B],
  [B, LL],
  [LL, UL],
  [UL, T],
  [C, T],
  [C, LR],
  [C, LL],
]

const VERTICES = [T, UR, LR, B, LL, UL, C]

/** The two faces that get filled — right and left. The bottom stays open. */
const FACES = [
  [C, T, UR, LR],
  [C, LL, UL, T],
]

const poly = (pts: number[][]) => pts.map(([x, y]) => `${x},${y}`).join(' ')

const edgeVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 0.5, ease: EASE }, opacity: { duration: 0.1 } },
  },
}

export function WireCube({ start, className }: { start: boolean; className?: string }) {
  const reduced = usePrefersReducedMotion()
  /* Two cubes are on the page at once (overture and rail), so the filter needs
     an id of its own in each or the second one references the first's. */
  const uid = useId().replace(/:/g, '')
  const show = reduced || start

  return (
    <motion.div
      className={className}
      aria-hidden="true"
      animate={reduced ? undefined : { y: [0, -8, 0], rotate: [0, 1.5, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 200 200" fill="none" className="h-full w-full">
        <defs>
          {/* The bloom. Blur a copy of the stroke and lay the crisp line back
              over it — one filter, applied to the whole lit group. */}
          <filter id={`${uid}-bloom`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Faces last in paint order would cover the edges, so they go first. */}
        {FACES.map((face, i) => (
          <motion.polygon
            key={`face-${i}`}
            points={poly(face)}
            fill={i === 0 ? 'var(--c-accent)' : 'var(--c-accent-2)'}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: show ? (i === 0 ? 0.16 : 0.09) : 0 }}
            transition={{ duration: 0.9, delay: reduced ? 0 : 1.15, ease: EASE }}
          />
        ))}

        <motion.g
          variants={{ show: { transition: { staggerChildren: reduced ? 0 : 0.09 } } }}
          initial="hidden"
          animate={show ? 'show' : 'hidden'}
          stroke="var(--c-accent-2)"
          strokeWidth={1.5}
          strokeLinecap="round"
          filter={`url(#${uid}-bloom)`}
        >
          {EDGES.map(([[x1, y1], [x2, y2]], i) => (
            <motion.line
              key={`edge-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              variants={reduced ? undefined : edgeVariants}
              opacity={0.85}
            />
          ))}
        </motion.g>

        {/* Corner vertices, the way an unlit viewport exposes them. */}
        {VERTICES.map(([cx, cy], i) => (
          <motion.circle
            key={`vert-${i}`}
            cx={cx}
            cy={cy}
            r={2.5}
            fill="var(--c-accent)"
            filter={`url(#${uid}-bloom)`}
            initial={reduced ? false : { opacity: 0, scale: 0 }}
            animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0 }}
            transition={{
              duration: 0.4,
              delay: reduced ? 0 : 1.05 + i * 0.05,
              ease: EASE,
            }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
          />
        ))}
      </svg>
    </motion.div>
  )
}
