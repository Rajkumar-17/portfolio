import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface Props {
  message: string
  onDismiss: () => void
}

/**
 * A single System notification. Glitches in from the right, holds, and is
 * removed by its owner. Purely presentational — the queue lives in ToastHost.
 */
export function SystemToast({ message, onDismiss }: Props) {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <motion.div
      layout
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 40, skewX: -10 }}
      animate={
        reducedMotion
          ? { opacity: 1 }
          : { opacity: [0, 1, 0.3, 1], x: [40, -5, 3, 0], skewX: [-10, 3, 0, 0] }
      }
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 30, transition: { duration: 0.25 } }}
      transition={reducedMotion ? { duration: 0.18 } : { duration: 0.52, times: [0, 0.35, 0.55, 1] }}
      className="bracket-panel pointer-events-auto relative w-[min(19rem,calc(100vw-9.5rem))] border border-arcane/50 bg-abyss/95 text-arcane shadow-[0_0_34px_-10px_rgba(34,211,238,0.7)] backdrop-blur-sm"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-arcane/10 to-transparent"
      />
      <button
        type="button"
        onClick={onDismiss}
        className="relative flex w-full items-start gap-2.5 p-3 text-left"
      >
        <Zap size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
        <span className="min-w-0">
          <span className="block font-system text-[0.6rem] font-bold uppercase tracking-[0.34em] text-arcane/70">
            System
          </span>
          <span className="mt-0.5 block font-system text-sm font-semibold tracking-wide text-ember">
            {message}
          </span>
        </span>
        <span className="sr-only">Dismiss notification</span>
      </button>
    </motion.div>
  )
}
