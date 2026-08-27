import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { WireCube } from '../motion/WireCube'

/**
 * The overture. Name on a bare field, then the curtain lifts to leave the page
 * beneath.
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
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <WireCube start className="mb-8 h-16 w-16" />

            <motion.p
              className="label text-ink-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              {profile.location}
            </motion.p>

            <motion.p
              className="text-display mt-5 font-bold text-ink"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              {profile.name}
            </motion.p>

            <motion.div
              className="mt-7 h-px w-full max-w-xs origin-center bg-line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />

            <motion.p
              className="mt-7 text-sm text-ink-2"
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
