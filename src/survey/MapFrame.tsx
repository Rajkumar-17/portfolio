import { profile } from '../data/content'

/**
 * The furniture a survey sheet carries: title, coordinate ticks, north point
 * and a scale bar. None of it is interactive — it is what makes the drawing
 * read as a plan rather than a diagram.
 */
export function MapFrame() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* title */}
      <div className="absolute inset-x-0 top-5 text-center sm:top-7">
        <h1 className="font-display text-xl tracking-[0.22em] text-ink sm:text-3xl" style={{ textTransform: 'uppercase' }}>
          {profile.name}
        </h1>
        <p className="plate-label-sm mt-1.5 text-ink-3">
          {profile.roles.join(' · ')} — {profile.location}
        </p>
      </div>

      {/* north point */}
      <div className="absolute right-6 top-6 flex items-center gap-2 sm:right-9 sm:top-9">
        <svg width="14" height="30" viewBox="0 0 14 30" aria-hidden="true">
          <path d="M7 30 L7 6" stroke="var(--c-ink)" strokeWidth="1" />
          <path d="M7 0 L11 9 L7 6.6 L3 9 Z" fill="var(--c-ink)" />
        </svg>
        <span className="plate-label-sm text-ink-3">N</span>
      </div>

      {/* coordinate ticks along the head of the sheet */}
      <div className="absolute inset-x-0 top-[5.5rem] hidden justify-between px-[6%] sm:flex">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="plate-label-sm text-ink-3/60">
            {i}
          </span>
        ))}
      </div>

      {/* scale bar */}
      <div className="absolute bottom-[5.5rem] left-6 hidden items-center gap-2 sm:left-9 sm:flex">
        <div className="relative h-[3px] w-28 border border-ink/40">
          <span className="absolute inset-y-0 left-0 w-1/4 bg-ink/40" />
          <span className="absolute inset-y-0 left-1/2 w-1/4 bg-ink/40" />
        </div>
        <span className="plate-label-sm text-ink-3">Plan of the works</span>
      </div>
    </div>
  )
}
