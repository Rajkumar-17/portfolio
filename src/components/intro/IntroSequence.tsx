import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSound } from '../../audio/SoundProvider'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { introTiming } from '../../theme'
import { EmberBurst } from './EmberBurst'
import { BOOK_DIMENSIONS, GrimoireBook } from './GrimoireBook'
import { TypeLine } from './TypeLine'

type Phase = 'mundane' | 'transform' | 'system'

interface Props {
  onComplete: () => void
}

const LINE_ONE = 'A dungeon has appeared.'
const LINE_TWO = 'Analyzing...'

function useBookScale(): number {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const measure = () => {
      const byWidth = (window.innerWidth - 48) / BOOK_DIMENSIONS.width
      const byHeight = (window.innerHeight * 0.46) / BOOK_DIMENSIONS.height
      setScale(Math.max(0.42, Math.min(1.15, byWidth, byHeight)))
    }
    measure()
    window.addEventListener('resize', measure, { passive: true })
    return () => window.removeEventListener('resize', measure)
  }, [])

  return scale
}

/**
 * First-visit-only opening sequence: a mundane book is analysed by the System,
 * transformed into the grimoire, and handed to the reader.
 *
 * Under `prefers-reduced-motion` the whole choreography collapses to the final
 * state with a fade — the reader still gets the System window and its CTA.
 */
export function IntroSequence({ onComplete }: Props) {
  const reducedMotion = usePrefersReducedMotion()
  const { play } = useSound()
  const scale = useBookScale()

  const [phase, setPhase] = useState<Phase>(reducedMotion ? 'system' : 'mundane')
  const [showSkip, setShowSkip] = useState(reducedMotion)
  const [exiting, setExiting] = useState(false)
  const ctaRef = useRef<HTMLButtonElement | null>(null)
  const finished = useRef(false)

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    onComplete()
  }, [onComplete])

  const open = useCallback(() => {
    if (exiting || finished.current) return
    play('gate')
    if (reducedMotion) {
      finish()
      return
    }
    setExiting(true)
    window.setTimeout(finish, 700)
  }, [exiting, finish, play, reducedMotion])

  /* ---- Timeline ---- */
  useEffect(() => {
    const timers: number[] = []

    if (reducedMotion) {
      timers.push(window.setTimeout(open, 3200))
      return () => timers.forEach(window.clearTimeout)
    }

    timers.push(window.setTimeout(() => setShowSkip(true), introTiming.skipLinkIn))
    timers.push(
      window.setTimeout(() => {
        setPhase('transform')
        play('unlock')
      }, introTiming.transformStart),
    )
    timers.push(window.setTimeout(() => setPhase('system'), introTiming.windowIn))
    timers.push(window.setTimeout(open, introTiming.autoAdvance))

    return () => timers.forEach(window.clearTimeout)
  }, [open, play, reducedMotion])

  /* ---- Escape skips ---- */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finish])

  useEffect(() => {
    if (phase === 'system') ctaRef.current?.focus()
  }, [phase])

  const opened = phase !== 'mundane'
  const exitScale = Math.max(
    (window.innerWidth * 1.6) / BOOK_DIMENSIONS.width,
    (window.innerHeight * 1.6) / BOOK_DIMENSIONS.height,
  )

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Grimoire opening sequence"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-void px-6"
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: exiting ? 0.55 : 0.2, delay: exiting ? 0.15 : 0 }}
    >
      {/* Screen-space bloom that ramps up as the book turns */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 50% 46%, rgba(168,85,247,0.34), rgba(109,40,217,0.12) 45%, transparent 72%)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0.3 : 1.2 }}
      />

      <div className="relative flex flex-col items-center">
        {/* Book + burst */}
        <motion.div
          className={`relative ${phase === 'transform' && !reducedMotion ? 'grim-chroma' : ''}`}
          animate={exiting ? { scale: exitScale, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.6, 0, 0.9, 0.6] }}
          style={{ transformOrigin: 'center center' }}
        >
          <GrimoireBook opened={opened} reducedMotion={reducedMotion} scale={scale} />
          <EmberBurst active={opened && !reducedMotion} />
        </motion.div>

        {/* System readout under the book */}
        <div className="mt-8 min-h-[3.5rem] text-center font-system text-sm tracking-[0.18em] text-arcane sm:text-base">
          <AnimatePresence mode="wait">
            {phase === 'mundane' ? (
              <motion.div key="lines" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="glow-arcane">
                  <TypeLine text={LINE_ONE} delay={introTiming.systemLineIn} speed={44} />
                </p>
                <p className="mt-1 text-arcane/70">
                  <TypeLine text={LINE_TWO} delay={introTiming.systemLineIn + 1250} speed={64} />
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* System window */}
      <AnimatePresence>
        {phase === 'system' && !exiting ? (
          <motion.div
            key="system-window"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 26, scaleY: 0.6 }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: [0, 1, 0.25, 1], y: [26, -3, 2, 0], scaleY: [0.6, 1.04, 1, 1] }
            }
            transition={reducedMotion ? { duration: 0.3 } : { duration: 0.6, times: [0, 0.4, 0.62, 1] }}
            className="bracket-panel relative mt-9 w-[min(30rem,calc(100vw-2.5rem))] border border-arcane/60 bg-abyss/92 text-arcane shadow-[0_0_50px_-12px_rgba(34,211,238,0.7)] backdrop-blur-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-arcane/12 to-transparent"
            />
            <div className="relative p-5 sm:p-6">
              <p className="font-system text-[0.68rem] font-bold uppercase tracking-[0.5em] text-arcane/80">
                [ System ]
              </p>
              <p className="mt-3 font-system text-base leading-relaxed tracking-wide text-ember sm:text-lg">
                You have acquired the qualifications to be a Player.
              </p>
              <button
                ref={ctaRef}
                type="button"
                onClick={open}
                className="group mt-5 inline-flex w-full items-center gap-2 border border-mana/50 bg-mana/10 px-4 py-3 font-system text-sm font-bold uppercase tracking-[0.28em] text-white transition-all duration-200 hover:border-mana hover:bg-mana/25 hover:shadow-[0_0_28px_-6px_rgba(168,85,247,0.9)] sm:text-base"
              >
                <span aria-hidden="true" className="text-arcane transition-transform group-hover:translate-x-1">
                  &gt;
                </span>
                Open the Grimoire
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Skip */}
      <AnimatePresence>
        {showSkip && !exiting ? (
          <motion.button
            key="skip"
            type="button"
            onClick={finish}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-5 right-5 font-system text-xs uppercase tracking-[0.3em] text-parchment/50 underline-offset-4 transition-colors hover:text-arcane hover:underline sm:bottom-7 sm:right-7"
          >
            Skip intro
          </motion.button>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}
