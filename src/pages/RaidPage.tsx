import { useBook } from '../book/BookContext'
import { ObjectiveList } from '../components/page/ObjectiveList'
import { PageHeader } from '../components/page/PageHeader'
import { SystemPanel } from '../components/system/SystemPanel'
import { TechChip } from '../components/system/TechChip'
import type { PageId } from '../data/content'
import { pages, raids } from '../data/content'

interface Props {
  raidId: PageId
}

/**
 * Pages 06–10 — one gate per project. The security raid carries a second
 * sub-panel, which is why `secondary` is part of the raid shape.
 */
export function RaidPage({ raidId }: Props) {
  const { activeId } = useBook()
  const raid = raids.find((entry) => entry.id === raidId)
  const meta = pages.find((page) => page.id === raidId)
  const active = activeId === raidId

  if (!raid) return null

  const secondaryOffset = 220 + raid.objectives.length * 130

  return (
    <article className="flex h-full flex-col">
      <PageHeader
        kicker={meta?.kicker ?? 'Raid'}
        title={raid.name}
        subtitle={raid.subtitle}
        rank={raid.rank}
        active={active}
      />

      <section aria-label="Objectives cleared">
        <h2 className="mb-2.5 font-system text-[0.62rem] font-bold uppercase tracking-[0.34em] text-arcane/70">
          Objectives cleared
        </h2>
        <ObjectiveList objectives={raid.objectives} active={active} />
      </section>

      {raid.secondary ? (
        <section aria-label={raid.secondary.name} className="mt-5">
          <SystemPanel heading={raid.secondary.name} accent="mana" bodyClassName="p-3.5 pt-4">
            <p className="mb-2.5 font-system text-[0.62rem] uppercase tracking-[0.24em] text-parchment/50">
              {raid.secondary.subtitle}
            </p>
            <ObjectiveList
              objectives={raid.secondary.objectives}
              active={active}
              offset={secondaryOffset}
            />
          </SystemPanel>
        </section>
      ) : null}

      <section aria-label="Tech used" className="mt-auto pt-5">
        <h2 className="mb-2 font-system text-[0.62rem] font-bold uppercase tracking-[0.34em] text-mana/70">
          Loadout
        </h2>
        <ul className="flex flex-wrap gap-1.5">
          {raid.tech.map((tech, index) => (
            <TechChip key={tech} label={tech} index={index} active={active} />
          ))}
        </ul>
      </section>
    </article>
  )
}
