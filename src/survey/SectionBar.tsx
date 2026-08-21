import { sections, type SectionId } from './sections'

type Props = {
  active: SectionId | null
  onPick: (id: SectionId) => void
}

/** The index across the foot of the sheet. Each holding, in reading order. */
export function SectionBar({ active, onPick }: Props) {
  return (
    <nav
      className="px-8 pb-4 pt-1 sm:px-10 sm:pb-5"
      aria-label="Sections"
    >
      <div>
        <div className="burin-rule mb-3" />
        <ul className="flex flex-wrap items-baseline justify-center gap-x-8 gap-y-1 sm:justify-start sm:gap-x-12">
          {sections.map((s) => {
            const on = active === s.id
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onPick(s.id)}
                  aria-current={on ? 'true' : undefined}
                  className={`plate-label transition-colors ${
                    on ? 'text-seal' : 'text-ink-2 hover:text-seal'
                  }`}
                >
                  {s.short}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
