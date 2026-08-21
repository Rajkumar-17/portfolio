import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * The overture. Title on bare paper, then the sheet lifts away to leave the
 * plate beneath.
 *
 * The map is already mounted and painted behind this, so nothing is being
 * waited on — this is a curtain, not a loading screen, and it can be skipped
 * at any point without losing anything.
 */
export function Overture({ onOpen }: { onOpen: () => void }) {
  const reduced = usePrefersReducedMotion()
  const [open, setOpen] = useState(reduced)

  useEffect(() => {
    if (reduced) {
      onOpen()
      return
    }
    const t = setTimeout(() => {
      setOpen(true)
      onOpen()
    }, 3400)
    return () => clearTimeout(t)
  }, [reduced, onOpen])

  const skip = () => {
    setOpen(true)
    onOpen()
  }

  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          className="paper-grain fixed inset-0 z-[60] cursor-pointer bg-paper"
          onClick={skip}
          exit={{ opacity: 0, filter: 'blur(3px)' }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="laid-lines flex h-full flex-col items-center justify-center px-8 text-center">
            <motion.p
              className="plate-label-sm text-ink-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.15 }}
            >
              {profile.location}
            </motion.p>

            <motion.h1
              className="mt-7 font-display text-[clamp(2.5rem,7.5vw,5.5rem)] leading-[1.02] tracking-[0.04em] text-ink"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ textTransform: 'uppercase' }}
            >
              {profile.name}
            </motion.h1>

            <motion.div
              className="burin-rule mt-8 w-full max-w-md"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.6, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />

            <motion.p
              className="plate-label mt-8 text-ink-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2, delay: 1.25 }}
            >
              {profile.roles.join(' · ')}
            </motion.p>

            <motion.p
              className="plate-label-sm absolute bottom-12 text-ink-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0.45, 1] }}
              transition={{ duration: 2.4, delay: 1.9, times: [0, 0.3, 0.65, 1] }}
            >
              Enter the map
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
