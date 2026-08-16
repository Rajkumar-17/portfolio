import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { RankBadge } from '../components/system/RankBadge'
import { pages } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useBook } from './BookContext'

interface Props {
  open: boolean
  onClose: () => void
}

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

/** Table of contents as a grid of gate portals. */
export function QuickTravel({ open, onClose }: Props) {
  const { activeIndex, goTo } = useBook()
  const reducedMotion = usePrefersReducedMotion()
  const panelRef = useRef<HTMLDivElement | null>(null)
  const returnFocusTo = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    returnFocusTo.current = document.activeElement as HTMLElement | null

    const panel = panelRef.current
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel) return

      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      returnFocusTo.current?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.12 : 0.24 }}
        >
          <button
            type="button"
            aria-label="Close quick travel"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-void/85 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-travel-title"
            initial={reducedMotion ? false : { scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.28, ease: [0.22, 0.9, 0.28, 1] }}
            className="bracket-panel relative max-h-[86vh] w-full max-w-3xl overflow-y-auto border border-mana/50 bg-abyss/95 p-5 text-mana shadow-[0_0_70px_-18px_rgba(168,85,247,0.9)] sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-system text-[0.65rem] font-bold uppercase tracking-[0.42em] text-arcane/70">
                  [ System ]
                </p>
                <h2
                  id="quick-travel-title"
                  className="mt-1 font-display text-xl uppercase text-white glow-display sm:text-2xl"
                >
                  Quick Travel
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick travel"
                className="shrink-0 border border-mana/40 p-2 text-parchment transition-colors hover:border-mana hover:text-white"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {pages.map((page, index) => {
                const isActive = index === activeIndex
                return (
                  <li key={page.id}>
                    <button
                      type="button"
                      onClick={() => {
                        goTo(index)
                        onClose()
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group relative flex h-full w-full flex-col items-start gap-1.5 overflow-hidden border p-3 text-left transition-all duration-200 ${
                        isActive
                          ? 'border-arcane bg-arcane/12 shadow-[0_0_26px_-8px_rgba(34,211,238,0.9)]'
                          : 'border-mana/30 bg-mana/5 hover:border-mana/80 hover:bg-mana/12'
                      }`}
                    >
                      {/* Gate shimmer */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-mana/25 to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-90"
                      />
                      <span className="relative flex w-full items-center justify-between gap-2">
                        <span className="font-system text-[0.62rem] font-bold uppercase tracking-[0.3em] text-arcane/80">
                          {String(page.folio).padStart(2, '0')}
                        </span>
                        {page.rank ? <RankBadge rank={page.rank} size="sm" /> : null}
                      </span>
                      <span className="relative font-display text-[0.82rem] uppercase leading-tight text-white">
                        {page.label}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
