import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface Props {
  label: string
  value: number
  /** Bars only fill once the reader is actually on the page. */
  active: boolean
  index?: number
}

const COUNT_MS = 900

/** Status-window stat: a mana bar that fills with a counting number. */
export function StatBar({ label, value, active, index = 0 }: Props) {
  const reducedMotion = usePrefersReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!active) {
      setShown(0)
      return
    }
    if (reducedMotion) {
      setShown(value)
      return
    }

    let raf = 0
    let start: number | null = null
    const delay = 180 + index * 110

    const tick = (now: number) => {
      if (start === null) start = now
      const elapsed = now - start - delay

      if (elapsed < 0) {
        raf = requestAnimationFrame(tick)
        return
      }

      const progress = Math.min(elapsed / COUNT_MS, 1)
      // easeOutCubic — fast lift, soft landing
      const eased = 1 - Math.pow(1 - progress, 3)
      setShown(Math.round(value * eased))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, index, reducedMotion, value])

  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
      <span className="font-system text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-parchment/80">
        {label}
      </span>
      <span className="font-display text-sm font-bold tabular-nums text-arcane glow-arcane">{shown}</span>

      <span
        aria-hidden="true"
        className="col-span-2 relative block h-[7px] overflow-hidden border border-mana/25 bg-black/50"
      >
        <span
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-mana-deep via-mana to-ember shadow-[0_0_12px_rgba(168,85,247,0.9)]"
          style={{
            width: `${shown}%`,
            transition: reducedMotion ? 'none' : 'width 120ms linear',
          }}
        />
        {active && !reducedMotion ? (
          <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent [animation:bar-shine_2.6s_ease-in-out_infinite]" />
        ) : null}
      </span>
    </li>
  )
}
