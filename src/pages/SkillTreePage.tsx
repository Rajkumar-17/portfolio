import { useBook } from '../book/BookContext'
import { PageHeader } from '../components/page/PageHeader'
import { SkillTree } from '../components/page/SkillTree'
import type { PageId, SkillBranch } from '../data/content'
import { pages } from '../data/content'

interface Props {
  pageId: Extract<PageId, 'skills-core' | 'skills-arcane'>
  title: string
  rootLabel: string
  branches: readonly SkillBranch[]
}

/**
 * Pages 03 and 04 — both skill trees share this shell; only the branch data and
 * the labels differ, and those come from `content.ts`.
 */
export function SkillTreePage({ pageId, title, rootLabel, branches }: Props) {
  const { activeId } = useBook()
  const meta = pages.find((page) => page.id === pageId)
  const active = activeId === pageId

  const total = branches.reduce((sum, branch) => sum + branch.nodes.length, 0)

  return (
    <article className="flex h-full flex-col">
      <PageHeader
        kicker={meta?.kicker ?? 'Skill Tree'}
        title={title}
        subtitle={`${branches.length} branches · ${total} nodes unlocked`}
        active={active}
      />

      <p className="mb-3 shrink-0 font-system text-[0.6rem] uppercase tracking-[0.24em] text-parchment/40">
        Hover or focus a node to inspect it
      </p>

      {/*
        No flex sizing here on purpose: the SVG keeps its natural aspect-driven
        height and the page's own scroll container takes over when a tree is
        taller than the leaf.
      */}
      <div className="pb-2">
        <SkillTree branches={branches} rootLabel={rootLabel} active={active} />
      </div>
    </article>
  )
}
