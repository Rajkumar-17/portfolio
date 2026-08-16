import type { ElementType, ReactNode } from 'react'

type Tone = 'mana' | 'arcane' | 'gold'

interface Props {
  as?: ElementType
  tone?: Tone
  kicker?: string
  children: ReactNode
  className?: string
  id?: string
}

const toneClass: Record<Tone, string> = {
  mana: 'text-white glow-display',
  arcane: 'text-arcane glow-arcane',
  gold: 'text-gold glow-gold',
}

/** Display heading with the grimoire's two-layer outer glow and optional kicker. */
export function GlowHeading({ as, tone = 'mana', kicker, children, className = '', id }: Props) {
  const Tag = (as ?? 'h2') as ElementType

  return (
    <div className={className}>
      {kicker ? (
        <p className="font-system text-[0.7rem] font-semibold uppercase tracking-[0.42em] text-arcane/70">
          {kicker}
        </p>
      ) : null}
      <Tag id={id} className={`mt-1 font-display uppercase ${toneClass[tone]}`}>
        {children}
      </Tag>
    </div>
  )
}
