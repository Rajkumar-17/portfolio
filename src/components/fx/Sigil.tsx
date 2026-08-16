import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { GLYPH_VIEWBOX, glyphPaths } from '../../data/glyphs'
import { createRandom, hashString, pickDistinct } from '../../lib/prng'

interface Props {
  seed?: string
  /** CSS size class; the SVG itself is always a 400×400 user-space square. */
  className?: string
  glyphCount?: number
  /** Runs the handwriting draw-on animation instead of showing it complete. */
  draw?: boolean
  drawDuration?: number
  spin?: boolean
  tone?: 'mana' | 'arcane' | 'gold'
  opacity?: number
}

const toneClass = {
  mana: 'text-mana',
  arcane: 'text-arcane',
  gold: 'text-gold',
} as const

const VB = 400
const C = VB / 2
/** Rune glyphs are authored on a 100×100 grid; render them 30 user-units wide. */
const RUNE_SCALE = 0.3

/** `transform-box: view-box` makes `50% 50%` mean the centre of the 400×400 canvas. */
const spinOrigin: CSSProperties = { transformBox: 'view-box', transformOrigin: '50% 50%' }

/**
 * The recurring magic circle: two counter-rotating rings, an invented inner
 * figure and a ring of runes. Used behind the cover title, at the heart of the
 * summoning page, and mid-flight during the intro transformation.
 */
export function Sigil({
  seed = 'sigil',
  className = '',
  glyphCount = 10,
  draw = false,
  drawDuration = 1100,
  spin = true,
  tone = 'mana',
  opacity = 1,
}: Props) {
  const runes = useMemo(() => {
    const rand = createRandom(hashString(seed))
    const chosen = pickDistinct(rand, glyphPaths, glyphCount)
    return Array.from({ length: glyphCount }, (_, index) => {
      const angle = (index / glyphCount) * Math.PI * 2 - Math.PI / 2
      const radius = 152
      return {
        path: chosen[index] ?? glyphPaths[0] ?? '',
        x: C + Math.cos(angle) * radius,
        y: C + Math.sin(angle) * radius,
        rotate: (angle * 180) / Math.PI + 90,
      }
    })
  }, [seed, glyphCount])

  /** Invented inner figure — a 7-point star stepped by 3. */
  const starPoints = useMemo(() => {
    const points: string[] = []
    const n = 7
    const step = 3
    for (let i = 0; i <= n; i += 1) {
      const angle = ((i * step) / n) * Math.PI * 2 - Math.PI / 2
      points.push(`${(C + Math.cos(angle) * 108).toFixed(2)},${(C + Math.sin(angle) * 108).toFixed(2)}`)
    }
    return points.join(' ')
  }, [])

  /** Stroke-dashoffset handwriting: give the path its own length and let it write itself. */
  const drawn = (length: number, delay: number): { style?: CSSProperties } =>
    draw
      ? {
          style: {
            strokeDasharray: length,
            strokeDashoffset: length,
            animation: `grim-draw ${drawDuration}ms cubic-bezier(0.22, 0.9, 0.28, 1) ${delay}ms forwards`,
          },
        }
      : {}

  const ring = (r: number) => 2 * Math.PI * r

  return (
    <svg
      viewBox={`0 0 ${VB} ${VB}`}
      className={`${toneClass[tone]} ${className}`}
      style={{ opacity }}
      aria-hidden="true"
      role="presentation"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx={C} cy={C} r={186} strokeWidth={1} opacity={0.5} {...drawn(ring(186), 0)} />
        <circle
          cx={C}
          cy={C}
          r={172}
          strokeWidth={6}
          opacity={0.26}
          {...(draw ? drawn(ring(172), 120) : { strokeDasharray: '2 14' })}
        />
        <circle cx={C} cy={C} r={130} strokeWidth={1} opacity={0.35} {...drawn(ring(130), 220)} />

        <g style={spin ? { ...spinOrigin, animation: 'slow-spin 32s linear infinite' } : spinOrigin}>
          <polyline points={starPoints} strokeWidth={1.2} opacity={0.6} {...drawn(1700, 340)} />
        </g>

        <circle cx={C} cy={C} r={64} strokeWidth={1} opacity={0.45} {...drawn(ring(64), 620)} />
      </g>

      <g style={spin ? { ...spinOrigin, animation: 'slow-spin-rev 44s linear infinite' } : spinOrigin}>
        {runes.map((rune, index) => (
          <g
            key={index}
            transform={`translate(${rune.x.toFixed(2)} ${rune.y.toFixed(2)}) rotate(${rune.rotate.toFixed(2)}) scale(${RUNE_SCALE}) translate(-50 -50)`}
          >
            <path
              d={rune.path}
              fill="none"
              stroke="currentColor"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.75}
              {...drawn(340, 700 + index * 42)}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}

/** SVG path viewBox re-exported so callers can build matching glyph markup. */
export { GLYPH_VIEWBOX }
