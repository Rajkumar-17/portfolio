import { Reveal } from '../motion/Reveal'

/** Every section opens the same way: a lit mono label, a count, and a rule. */
export function SectionHead({ label, count }: { label: string; count?: string }) {
  return (
    <Reveal className="flex items-baseline justify-between gap-6 border-b border-line pb-4">
      <p className="label text-accent-2 neon-2">{label}</p>
      {count && <p className="label text-ink-3">{count}</p>}
    </Reveal>
  )
}
