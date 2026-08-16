import { useMemo } from 'react'
import { GLYPH_VIEWBOX, glyphPaths } from '../../data/glyphs'
import { createRandom, hashString, pickDistinct } from '../../lib/prng'

interface Props {
  /** Any stable string — the page id works well. Same seed, same scatter. */
  seed: string
  count?: number
  className?: string
}

interface Placement {
  path: string
  top: number
  left: number
  size: number
  rotate: number
  delay: number
  duration: number
}

/**
 * Faint invented runes scattered into a page's margins, each on its own slow
 * opacity pulse. Purely decorative, so the layer is hidden from the a11y tree.
 */
export function RuneGlyphs({ seed, count = 7, className = '' }: Props) {
  const placements = useMemo<Placement[]>(() => {
    const rand = createRandom(hashString(seed))
    const chosen = pickDistinct(rand, glyphPaths, count)
    const items: Placement[] = []

    for (let i = 0; i < count; i += 1) {
      // Keep runes out of the central text column: bias to the outer 26%.
      const onLeft = rand() < 0.5
      const left = onLeft ? rand() * 16 : 84 + rand() * 13
      items.push({
        path: chosen[i] ?? glyphPaths[0] ?? '',
        top: 4 + rand() * 88,
        left,
        size: 26 + rand() * 40,
        rotate: rand() * 360,
        delay: rand() * 6,
        duration: 6 + rand() * 5,
      })
    }
    return items
  }, [seed, count])

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {placements.map((rune, index) => (
        <svg
          key={`${seed}-${index}`}
          viewBox={GLYPH_VIEWBOX}
          width={rune.size}
          height={rune.size}
          className="absolute text-mana"
          style={{
            top: `${rune.top}%`,
            left: `${rune.left}%`,
            transform: `translate(-50%, -50%) rotate(${rune.rotate}deg)`,
            animation: `rune-pulse ${rune.duration}s ease-in-out ${rune.delay}s infinite`,
            opacity: 0.1,
          }}
        >
          <path
            d={rune.path}
            fill="none"
            stroke="currentColor"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  )
}
