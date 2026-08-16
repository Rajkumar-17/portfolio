import type { ReactNode } from 'react'

type Accent = 'arcane' | 'mana' | 'gold' | 'ember'

interface Props {
  children: ReactNode
  /** Rendered in the top-left notch of the frame, System-window style. */
  heading?: string
  accent?: Accent
  className?: string
  bodyClassName?: string
  /** Adds the animated scanline sheen. Off for dense text panels. */
  scanline?: boolean
  as?: 'div' | 'section' | 'article' | 'aside'
}

const accentRing: Record<Accent, string> = {
  arcane: 'border-arcane/45 text-arcane shadow-[0_0_28px_-14px_rgba(34,211,238,0.85)]',
  mana: 'border-mana/45 text-mana shadow-[0_0_28px_-14px_rgba(168,85,247,0.85)]',
  gold: 'border-gold/45 text-gold shadow-[0_0_28px_-14px_rgba(251,191,36,0.85)]',
  ember: 'border-ember/45 text-ember shadow-[0_0_28px_-14px_rgba(240,171,252,0.85)]',
}

const accentWash: Record<Accent, string> = {
  arcane: 'from-arcane/8',
  mana: 'from-mana/8',
  gold: 'from-gold/8',
  ember: 'from-ember/8',
}

/**
 * The System window frame: 1px accent border, corner brackets, a faint inner
 * wash and an optional scanline. Every framed surface in the book uses it.
 */
export function SystemPanel({
  children,
  heading,
  accent = 'arcane',
  className = '',
  bodyClassName = '',
  scanline = false,
  as = 'div',
}: Props) {
  const Tag = as

  return (
    <Tag
      className={`bracket-panel relative border bg-black/25 backdrop-blur-[1px] ${accentRing[accent]} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${accentWash[accent]} to-transparent`}
      />
      {scanline ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-current to-transparent opacity-[0.07] [animation:scanline_5.5s_linear_infinite]" />
        </span>
      ) : null}

      {heading ? (
        <span className="absolute -top-[9px] left-4 bg-abyss px-2 font-system text-[0.65rem] font-bold uppercase tracking-[0.32em]">
          {heading}
        </span>
      ) : null}

      <div className={`relative ${bodyClassName || 'p-4 sm:p-5'}`}>{children}</div>
    </Tag>
  )
}
