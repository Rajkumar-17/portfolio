import type { Rank } from '../../data/content'
import { GlowHeading } from '../system/GlowHeading'
import { RankBadge } from '../system/RankBadge'

interface Props {
  kicker: string
  title: string
  rank?: Rank
  subtitle?: string
  /**
   * All twelve leaves live in the DOM at once, so only the leaf the reader is
   * actually on may claim the <h1>. The rest demote to <h2> to keep a single
   * top-level heading per route.
   */
  active?: boolean
}

/** Consistent masthead for every interior page. */
export function PageHeader({ kicker, title, rank, subtitle, active = false }: Props) {
  return (
    <header className="mb-4 shrink-0">
      <div className="flex items-start justify-between gap-3">
        <GlowHeading as={active ? 'h1' : 'h2'} kicker={kicker} className="min-w-0">
          <span className="block text-balance text-[clamp(1.1rem,3.4vw,1.7rem)] leading-tight">
            {title}
          </span>
        </GlowHeading>
        {rank ? <RankBadge rank={rank} size="md" /> : null}
      </div>

      {subtitle ? (
        <p className="mt-1.5 font-system text-[0.72rem] uppercase tracking-[0.22em] text-parchment/55">
          {subtitle}
        </p>
      ) : null}

      <span
        aria-hidden="true"
        className="mt-3 block h-px w-full bg-gradient-to-r from-mana/70 via-mana/20 to-transparent"
      />
    </header>
  )
}
