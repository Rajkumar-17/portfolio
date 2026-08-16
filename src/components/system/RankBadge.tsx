import type { Rank } from '../../data/content'

interface Props {
  rank: Rank
  size?: 'sm' | 'md' | 'lg'
  /** Adds the slow pulse used by the persistent chrome badge. */
  pulse?: boolean
  label?: string
}

const rankTone: Record<Rank, { ring: string; text: string; glow: string }> = {
  S: { ring: 'border-gold/70', text: 'text-gold', glow: 'shadow-[0_0_20px_-4px_rgba(251,191,36,0.75)]' },
  A: { ring: 'border-mana/70', text: 'text-mana', glow: 'shadow-[0_0_20px_-4px_rgba(168,85,247,0.75)]' },
  B: { ring: 'border-arcane/70', text: 'text-arcane', glow: 'shadow-[0_0_20px_-4px_rgba(34,211,238,0.7)]' },
  C: { ring: 'border-parchment/50', text: 'text-parchment', glow: '' },
}

const sizing: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-7 min-w-7 px-1.5 text-[0.7rem]',
  md: 'h-9 min-w-9 px-2 text-sm',
  lg: 'h-12 min-w-12 px-3 text-lg',
}

/** Diamond-cut hunter rank marker. */
export function RankBadge({ rank, size = 'md', pulse = false, label }: Props) {
  const tone = rankTone[rank]

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${label ? '' : 'justify-center'}`}
      title={label ?? `Rank ${rank}`}
    >
      <span
        className={`relative inline-flex items-center justify-center border bg-black/50 font-display font-bold leading-none ${tone.ring} ${tone.text} ${tone.glow} ${sizing[size]}`}
        style={{ clipPath: 'polygon(22% 0, 100% 0, 78% 100%, 0 100%)' }}
      >
        {pulse ? (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-current opacity-10 [animation:sigil-breathe_3.4s_ease-in-out_infinite]"
          />
        ) : null}
        <span className="relative">{rank}</span>
      </span>
      {label ? (
        <span className={`font-system text-[0.68rem] font-bold uppercase tracking-[0.28em] ${tone.text}`}>
          {label}
        </span>
      ) : null}
    </span>
  )
}
