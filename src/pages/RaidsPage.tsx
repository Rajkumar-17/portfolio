import { ChevronRight } from 'lucide-react'
import { useBook } from '../book/BookContext'
import { PageHeader } from '../components/page/PageHeader'
import { RankBadge } from '../components/system/RankBadge'
import { experience, pages, raids } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const meta = pages[4]

/** Page 05 — the raid log: every project as a gate you can step through. */
export function RaidsPage() {
  const { activeId, goTo } = useBook()
  const reducedMotion = usePrefersReducedMotion()
  const active = activeId === 'raids'

  return (
    <article className="flex h-full flex-col">
      <PageHeader
        kicker={meta?.kicker ?? 'Raid Log'}
        title={experience.role}
        subtitle={`${experience.company} — ${experience.location} — ${experience.period}`}
        active={active}
      />

      <ul className="space-y-2.5">
        {raids.map((raid, index) => {
          const targetIndex = pages.findIndex((page) => page.id === raid.id)
          return (
            <li
              key={raid.id}
              style={{
                animation:
                  active && !reducedMotion
                    ? `fade-rise 460ms ease-out ${140 + index * 90}ms backwards`
                    : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => goTo(targetIndex)}
                className="group relative flex w-full items-center gap-3 overflow-hidden border border-mana/30 bg-black/30 px-3 py-2.5 text-left transition-all duration-200 hover:border-mana/80 hover:bg-mana/10 hover:shadow-[0_0_26px_-8px_rgba(168,85,247,0.9)]"
              >
                {/* Gate mouth */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-mana to-transparent [animation:gate-shimmer_3.6s_ease-in-out_infinite]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_120%_at_0%_50%,rgba(168,85,247,0.28),transparent_65%)] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                />

                <RankBadge rank={raid.rank} size="sm" />

                <span className="relative min-w-0 flex-1">
                  <span className="block truncate font-display text-[0.86rem] uppercase leading-tight text-white">
                    {raid.name}
                  </span>
                  <span className="block truncate font-system text-[0.66rem] uppercase tracking-[0.18em] text-parchment/55">
                    {raid.subtitle}
                  </span>
                </span>

                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className="relative shrink-0 text-arcane transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 border-t border-mana/15 pt-3 text-pretty text-[0.78rem] leading-relaxed text-parchment/75">
        {experience.collaboration}
      </p>
    </article>
  )
}
