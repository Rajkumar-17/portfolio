import { Award, GraduationCap } from 'lucide-react'
import { useBook } from '../book/BookContext'
import { PageHeader } from '../components/page/PageHeader'
import { SystemPanel } from '../components/system/SystemPanel'
import { certifications, education, pages } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const meta = pages[10]

/** Page 11 — education and unlocked achievements. */
export function OriginPage() {
  const { activeId } = useBook()
  const reducedMotion = usePrefersReducedMotion()
  const active = activeId === 'origin'

  return (
    <article className="flex h-full flex-col">
      <PageHeader kicker={meta?.kicker ?? 'Origin'} title="Origin & Achievements" active={active} />

      <div className="grid gap-5 md:grid-cols-1">
        <section aria-labelledby="education-heading">
          <h2
            id="education-heading"
            className="mb-2.5 flex items-center gap-2 font-system text-[0.62rem] font-bold uppercase tracking-[0.34em] text-arcane/70"
          >
            <GraduationCap size={13} aria-hidden="true" />
            Origin
          </h2>

          <SystemPanel accent="arcane" bodyClassName="p-3.5">
            <p className="font-display text-[0.88rem] uppercase leading-snug text-white">
              {education.degree}
            </p>
            <p className="mt-1.5 text-[0.78rem] leading-relaxed text-parchment/80">
              {education.institution}
            </p>
            <p className="mt-1 font-system text-[0.68rem] uppercase tracking-[0.26em] text-mana">
              {education.period}
            </p>
          </SystemPanel>
        </section>

        <section aria-labelledby="certs-heading">
          <h2
            id="certs-heading"
            className="mb-2.5 flex items-center gap-2 font-system text-[0.62rem] font-bold uppercase tracking-[0.34em] text-gold/80"
          >
            <Award size={13} aria-hidden="true" />
            Achievements unlocked
          </h2>

          <ul className="space-y-2.5">
            {certifications.map((cert, index) => (
              <li
                key={cert.name}
                className="group relative flex items-center gap-3 overflow-hidden border border-gold/30 bg-gold/5 px-3 py-2.5 transition-colors duration-200 hover:border-gold/70 hover:bg-gold/10"
                style={{
                  animation:
                    active && !reducedMotion
                      ? `fade-rise 500ms ease-out ${200 + index * 140}ms backwards`
                      : undefined,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_120%_at_0%_50%,rgba(251,191,36,0.22),transparent_60%)]"
                />

                <span
                  aria-hidden="true"
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center border border-gold/60 bg-black/50 text-gold shadow-[0_0_18px_-4px_rgba(251,191,36,0.9)]"
                  style={{ clipPath: 'polygon(50% 0, 100% 26%, 100% 74%, 50% 100%, 0 74%, 0 26%)' }}
                >
                  <Award size={14} />
                </span>

                <span className="relative min-w-0">
                  <span className="block text-[0.82rem] font-semibold leading-tight text-white">
                    {cert.name}
                  </span>
                  <span className="block font-system text-[0.64rem] uppercase tracking-[0.24em] text-gold/80">
                    {cert.issuer}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  )
}
