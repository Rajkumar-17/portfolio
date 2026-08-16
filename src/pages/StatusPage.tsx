import { useBook } from '../book/BookContext'
import { PageHeader } from '../components/page/PageHeader'
import { StatBar } from '../components/page/StatBar'
import { SystemPanel } from '../components/system/SystemPanel'
import { about, hunter, pages, stats } from '../data/content'

const meta = pages[1]

const identity = [
  { key: 'Name', value: hunter.name },
  { key: 'Class', value: hunter.className },
  { key: 'Rank', value: hunter.rank },
  { key: 'Title', value: hunter.title },
  { key: 'Base', value: hunter.location },
] as const

/** Page 02 — the Solo-Leveling-style status window. */
export function StatusPage() {
  const { activeId } = useBook()
  const active = activeId === 'status'

  return (
    <article className="flex h-full flex-col">
      <PageHeader kicker={meta?.kicker ?? 'Status'} title="Status Window" active={active} />

      <SystemPanel heading="Hunter" accent="arcane" scanline bodyClassName="p-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {identity.map((row) => (
            <div key={row.key} className="contents">
              <dt className="font-system text-[0.68rem] font-bold uppercase tracking-[0.24em] text-arcane/70">
                {row.key}
              </dt>
              <dd
                className={`truncate text-right font-system text-[0.82rem] font-semibold tracking-wide ${
                  row.key === 'Rank' ? 'text-gold glow-gold' : 'text-ember'
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </SystemPanel>

      <section aria-labelledby="stat-heading" className="mt-5">
        <h2
          id="stat-heading"
          className="font-system text-[0.66rem] font-bold uppercase tracking-[0.36em] text-mana/80"
        >
          Attributes
        </h2>
        <ul className="mt-3 space-y-3">
          {stats.map((stat, index) => (
            <StatBar key={stat.label} label={stat.label} value={stat.value} active={active} index={index} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-heading" className="mt-5">
        <h2
          id="about-heading"
          className="font-system text-[0.66rem] font-bold uppercase tracking-[0.36em] text-mana/80"
        >
          About
        </h2>
        <div className="mt-2 space-y-2 border-l border-mana/25 pl-3">
          {about.map((line, index) => (
            <p
              key={line}
              className="text-pretty text-[0.8rem] leading-relaxed text-parchment/85"
              style={{
                animation: active ? `fade-rise 480ms ease-out ${420 + index * 120}ms backwards` : undefined,
              }}
            >
              {line}
            </p>
          ))}
        </div>
      </section>
    </article>
  )
}
