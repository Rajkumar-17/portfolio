interface Props {
  label: string
  /** Stagger index for the entrance animation. */
  index?: number
  active?: boolean
}

/** Small mana-etched tag used for tech stacks. */
export function TechChip({ label, index = 0, active = true }: Props) {
  return (
    <li
      className="inline-flex border border-mana/35 bg-mana/8 px-2.5 py-1 font-system text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ember/90 transition-colors duration-200 hover:border-mana/70 hover:bg-mana/15 hover:text-white"
      style={{
        opacity: active ? 1 : 0,
        animation: active ? `fade-rise 420ms ease-out ${120 + index * 55}ms backwards` : undefined,
      }}
    >
      {label}
    </li>
  )
}
