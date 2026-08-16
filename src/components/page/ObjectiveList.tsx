import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface Props {
  objectives: readonly string[]
  active: boolean
  /** Extra delay so a second panel on the same page staggers after the first. */
  offset?: number
}

/** Résumé achievements rendered as cleared quest objectives. */
export function ObjectiveList({ objectives, active, offset = 0 }: Props) {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <ul className="space-y-3">
      {objectives.map((objective, index) => {
        const delay = offset + 180 + index * 130

        return (
          <li
            key={objective}
            className="flex gap-2.5"
            style={{
              opacity: active ? 1 : 0,
              animation:
                active && !reducedMotion
                  ? `fade-rise 460ms ease-out ${delay}ms backwards`
                  : undefined,
            }}
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-arcane/50 bg-arcane/10"
              style={{
                animation:
                  active && !reducedMotion
                    ? `check-pop 420ms cubic-bezier(0.2,1.4,0.4,1) ${delay + 90}ms backwards`
                    : undefined,
              }}
            >
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-arcane" focusable="false">
                <path
                  d="M4 12.5 L9.5 18 L20 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={
                    active && !reducedMotion
                      ? {
                          strokeDasharray: 32,
                          strokeDashoffset: 32,
                          animation: `grim-draw 380ms ease-out ${delay + 180}ms forwards`,
                        }
                      : undefined
                  }
                />
              </svg>
            </span>

            <p className="text-pretty text-[0.82rem] leading-relaxed text-parchment/85">{objective}</p>
          </li>
        )
      })}
    </ul>
  )
}
