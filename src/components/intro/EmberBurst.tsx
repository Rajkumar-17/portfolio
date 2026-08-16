import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { createRandom } from '../../lib/prng'
import { palette } from '../../theme'

interface Props {
  /** Flip to true at the moment of transformation. */
  active: boolean
  count?: number
}

/**
 * The one-shot ember explosion at the instant the book turns. The ambient
 * upward drift afterwards is handled by the shared <ManaParticles /> canvas —
 * this only covers the burst.
 */
export function EmberBurst({ active, count = 26 }: Props) {
  const sparks = useMemo(() => {
    const rand = createRandom(0x9e37)
    return Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2 + rand() * 0.5
      const distance = 90 + rand() * 190
      return {
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance * 0.8 - 40 - rand() * 60,
        size: 2 + rand() * 4,
        delay: rand() * 0.16,
        duration: 1.1 + rand() * 0.9,
        color: rand() < 0.6 ? palette.mana : rand() < 0.6 ? palette.ember : palette.arcane,
      }
    })
  }, [count])

  if (!active) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0">
      {sparks.map((spark, index) => (
        <motion.span
          key={index}
          className="absolute rounded-full"
          style={{
            width: spark.size,
            height: spark.size,
            background: spark.color,
            boxShadow: `0 0 ${spark.size * 3}px ${spark.color}`,
          }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
          animate={{ x: spark.dx, y: spark.dy, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
          transition={{ duration: spark.duration, delay: spark.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}
