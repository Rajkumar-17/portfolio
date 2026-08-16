import { useBook } from '../book/BookContext'
import { Sigil } from '../components/fx/Sigil'
import { hunter, pages } from '../data/content'

const meta = pages[0]

/** Page 01 — the cover. */
export function CoverPage() {
  const { activeId } = useBook()
  const active = activeId === 'cover'
  const Title = active ? 'h1' : 'h2'

  return (
    <article className="relative flex h-full flex-col items-center justify-center text-center">
      <Sigil
        seed="cover-sigil"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(104%,22rem)] w-[min(104%,22rem)] -translate-x-1/2 -translate-y-1/2"
        glyphCount={12}
        opacity={0.22}
      />

      <div className="relative flex flex-col items-center gap-3">
        <p className="font-system text-[0.62rem] font-semibold uppercase tracking-[0.5em] text-arcane/70">
          {meta?.kicker}
        </p>

        {/* Only the leaf in view may own the page's <h1>; see PageHeader. */}
        <Title
          className="text-balance font-display text-[clamp(1.5rem,7.2vw,2.9rem)] font-bold uppercase leading-[1.08] tracking-[0.06em] text-white glow-display"
          style={{ animation: active ? 'fade-rise 700ms ease-out 80ms backwards' : undefined }}
        >
          {hunter.name}
        </Title>

        <span
          aria-hidden="true"
          className="block h-px w-24 bg-gradient-to-r from-transparent via-mana to-transparent"
        />

        <p className="font-system text-[clamp(0.72rem,2.6vw,0.95rem)] font-semibold uppercase tracking-[0.28em] text-ember">
          {hunter.role}
        </p>

        <p className="font-system text-[0.72rem] uppercase tracking-[0.34em] text-parchment/55">
          {hunter.location}
        </p>
      </div>

      <p className="relative mt-auto pt-8 font-system text-[0.68rem] uppercase tracking-[0.24em] text-arcane/70 animate-[drift_9s_ease-in-out_infinite]">
        {hunter.coverHint}
      </p>
    </article>
  )
}
