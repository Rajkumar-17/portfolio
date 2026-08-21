import { sections, type SectionId } from './sections'

type Props = {
  active: SectionId | null
  onPick: (id: SectionId) => void
}

/** The index across the foot of the sheet. Each holding, in reading order. */
export function SectionBar({ active, onPick }: Props) {
  return (
    <nav
      className="pointer-events-auto absolute inset-x-0 bottom-0 px-4 pb-5 sm:px-9 sm:pb-7"
      aria-label="Sections"
    >
      <div className="mx-auto max-w-4xl">
        <div className="burin-rule mb-3" />
        <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 sm:justify-between">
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
