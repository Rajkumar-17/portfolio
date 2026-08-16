import type { ComponentType } from 'react'
import { arcaneBranches, coreBranches } from '../data/content'
import type { PageId } from '../data/content'
import { ContactPage } from '../pages/ContactPage'
import { CoverPage } from '../pages/CoverPage'
import { OriginPage } from '../pages/OriginPage'
import { RaidPage } from '../pages/RaidPage'
import { RaidsPage } from '../pages/RaidsPage'
import { SkillTreePage } from '../pages/SkillTreePage'
import { StatusPage } from '../pages/StatusPage'

/**
 * PageId → component. The book renders in the order of `pages` in content.ts;
 * this map is only responsible for *what* sits on each leaf.
 *
 * The skill-tree and raid pages are one component each, bound to their data
 * here, so adding a project means editing content.ts and nothing else.
 */
export const pageComponents: Record<PageId, ComponentType> = {
  cover: CoverPage,
  status: StatusPage,

  'skills-core': function SkillsCorePage() {
    return (
      <SkillTreePage
        pageId="skills-core"
        title="Core Branch"
        rootLabel="Core"
        branches={coreBranches}
      />
    )
  },

  'skills-arcane': function SkillsArcanePage() {
    return (
      <SkillTreePage
        pageId="skills-arcane"
        title="Arcane Branch"
        rootLabel="Arcane"
        branches={arcaneBranches}
      />
    )
  },

  raids: RaidsPage,

  'raid-lms': function RaidLmsPage() {
    return <RaidPage raidId="raid-lms" />
  },
  'raid-ascend-staff': function RaidAscendStaffPage() {
    return <RaidPage raidId="raid-ascend-staff" />
  },
  'raid-partners': function RaidPartnersPage() {
    return <RaidPage raidId="raid-partners" />
  },
  'raid-hr-portal': function RaidHrPortalPage() {
    return <RaidPage raidId="raid-hr-portal" />
  },
  'raid-security': function RaidSecurityPage() {
    return <RaidPage raidId="raid-security" />
  },

  origin: OriginPage,
  contact: ContactPage,
}
