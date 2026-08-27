import { toolset } from '../data/content'
import { Item, Stagger } from '../motion/Reveal'
import { SectionHead } from './SectionHead'

/** The toolset, grouped by domain. A typographic list — never logos, never bars. */
export function Skills() {
  return (
    <section id="skills" className="py-16 lg:py-24">
      <SectionHead label="Toolset" count={`${toolset.length} groups`} />

      <Stagger as="dl" gap={0.07}>
        {toolset.map((group) => (
          <Item
            key={group.group}
            className="grid grid-cols-1 gap-x-8 gap-y-1 border-t border-line py-5 lg:grid-cols-12"
          >
            <dt className="label text-ink-3 lg:col-span-3">{group.group}</dt>
            <dd className="max-w-prose leading-relaxed text-ink-2 lg:col-span-9">
              {group.items.join(' · ')}
            </dd>
          </Item>
        ))}
      </Stagger>

      <div className="h-px w-full bg-line" />
    </section>
  )
}
