import { motion, useScroll, useSpring } from 'motion/react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/** One hairline across the top. No counter, no percentage — just position. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const reduced = usePrefersReducedMotion()
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 })

  if (reduced) return null

  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-40 h-px origin-left bg-accent"
      style={{ scaleX }}
      aria-hidden="true"
    />
  )
}
