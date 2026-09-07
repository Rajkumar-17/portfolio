import { motion, useScroll, useSpring } from 'motion/react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/** One lit rail across the top. No counter, no percentage — just position. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const reduced = usePrefersReducedMotion()
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 })

  if (reduced) return null

  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-gradient-to-r from-accent to-accent-2"
      style={{ scaleX, boxShadow: '0 0 10px var(--c-glow), 0 0 20px var(--c-glow-2)' }}
      aria-hidden="true"
    />
  )
}
