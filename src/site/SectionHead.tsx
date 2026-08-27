import { Reveal } from '../motion/Reveal'

/** Every section opens the same way: a mono label, a count, and a full-width rule. */
export function SectionHead({ label, count }: { label: string; count?: string }) {
  return (
    <Reveal className="flex items-baseline justify-between gap-6 pb-6">
      <p className="label text-ink">{label}</p>
      {count && <p className="label text-ink-3">{count}</p>}
    </Reveal>
  )
}
