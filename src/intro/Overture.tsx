import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { WireCube } from '../motion/WireCube'

/**
 * The overture. A cold boot: the sign strikes on a black field, the frame
 * brackets close around it, then the curtain lifts to leave the page beneath.
 *
 * The page is already mounted and painted behind this, so nothing is being
 * waited on — this is a curtain, not a loading screen, and it can be skipped at
 * any point without losing anything. Under reduced motion it never shows.
 */
export function Overture({ onDone }: { onDone: () => void }) {
  const reduced = usePrefersReducedMotion()
  const [open, setOpen] = useState(reduced)

  /* The page below waits on this to start its own entrance, so the name and
     the cube resolve as the curtain clears rather than behind it. */
  useEffect(() => {
    if (open) onDone()
  }, [open, onDone])

  useEffect(() => {
    if (reduced) {
      setOpen(true)
      return
    }
    const t = setTimeout(() => setOpen(true), 1400)
    return () => clearTimeout(t)
  }, [reduced])

  /* Hold the page still underneath so a stray scroll doesn't move what the
     curtain is covering. Released the moment it lifts. */
  useEffect(() => {
    if (open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          className="fixed inset-0 z-50 cursor-pointer bg-paper"
          onClick={() => setOpen(true)}
          role="button"
          tabIndex={0}
          aria-label="Skip intro"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') setOpen(true)
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* The frame closes around the plate, inset from the bezel. */}
          <motion.div
            className="hud pointer-events-none absolute inset-6 md:inset-10"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.75 }}
          />

          <div className="gutter relative flex h-full flex-col items-center justify-center py-10 text-center">
            <WireCube start className="mb-8 h-16 w-16" />

            <motion.p
              className="label text-ink-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              {profile.location}
            </motion.p>

            {/* The sign strikes: it lands out of register, then pulls in. */}
            <motion.p
              className="font-display text-display mt-5 font-bold text-ink"
              initial={{ opacity: 0, y: 10, textShadow: '0.12em 0 #ff2e88, -0.12em 0 #22e0ff' }}
              animate={{ opacity: 1, y: 0, textShadow: '0.03em 0 #ff2e8899, -0.03em 0 #22e0ff99' }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              {profile.name}
            </motion.p>

            <motion.div
              className="mt-7 h-px w-full max-w-xs origin-center bg-gradient-to-r from-transparent via-accent to-transparent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />

            <motion.p
              className="font-display mt-7 text-sm font-semibold uppercase tracking-[0.2em] text-accent-2 neon-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              {profile.title}
            </motion.p>

            <motion.p
              className="label absolute bottom-12 text-ink-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.95 }}
            >
              Scroll
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
