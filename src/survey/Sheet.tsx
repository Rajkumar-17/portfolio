import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { about, profile } from '../data/content'
import { projectsFor, sectionById, skillGroups, type SectionId } from './sections'

/** The printed sheet that slides in when a holding is opened. */
export function Sheet({ id, onClose }: { id: SectionId | null; onClose: () => void }) {
  const section = id ? sectionById(id) : null

  return (
    <AnimatePresence mode="wait">
      {section && (
        <motion.aside
          key={section.id}
          className="paper-grain fixed inset-x-0 bottom-0 z-40 max-h-[66svh] overflow-y-auto bg-paper-2 shadow-[0_-8px_40px_-20px_rgba(58,52,39,0.5)] sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[27rem] sm:shadow-[-8px_0_40px_-20px_rgba(58,52,39,0.5)] lg:w-[31rem]"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 30 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="laid-lines min-h-full">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-5 top-5 z-10 text-ink-3 transition-colors hover:text-seal"
            >
              <X className="h-4 w-4" />
            </button>

            <header className="px-7 pb-6 pt-9">
              <p className="plate-label-sm italic text-seal">{section.tag}</p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-ink">{section.name}</h2>
              <div className="burin-rule mt-5" />
              <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2">{section.blurb}</p>
            </header>

            <div className="px-7 pb-12">
              {section.id === 'about' && <AboutBody />}
              {section.id === 'skills' && <SkillsBody />}
              {(section.id === 'projects' || section.id === 'craft') && <WorkBody id={section.id} />}
              {section.id === 'contact' && <ContactBody />}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function AboutBody() {
  return (
    <>
      {about.paragraphs.map((t, i) => (
        <p key={i} className="mb-4 text-[1.05rem] leading-relaxed text-ink-2">
          {t}
        </p>
      ))}

      <p className="plate-label-sm mt-8 text-ink-3">Education</p>
      <p className="mt-2 text-[1.05rem] text-ink">{about.education.degree}</p>
      <p className="text-[0.95rem] text-ink-2">{about.education.school}</p>
      <p className="plate-label-sm mt-1 text-ink-3">{about.education.period}</p>

      <p className="plate-label-sm mt-8 text-ink-3">Certifications</p>
      <ul className="mt-3">
        {about.certifications.map((c) => (
          <li
            key={c.name}
            className="flex items-baseline justify-between gap-4 py-2 shadow-[inset_0_-1px_0_var(--c-line)]"
          >
            <span className="text-[0.95rem] text-ink-2">{c.name}</span>
            <span className="plate-label-sm shrink-0 text-ink-3">{c.issuer}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function SkillsBody() {
  return (
    <dl>
      {skillGroups.map((g) => (
        <div key={g.group} className="py-4 shadow-[inset_0_-1px_0_var(--c-line)]">
          <dt className="plate-label-sm text-seal">{g.group}</dt>
          <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {g.items.map((i) => (
              <span key={i} className="text-[0.95rem] text-ink">
                {i}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function WorkBody({ id }: { id: SectionId }) {
  const items = projectsFor(id)

  return (
    <ul className="space-y-9">
      {items.map((p) => (
        <li key={p.id}>
          <p className="plate-label-sm text-seal">{p.kind}</p>
          <h3 className="mt-1.5 font-display text-xl leading-tight text-ink">{p.name}</h3>
          <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">{p.headline}</p>

          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
            {p.stack.map((t) => (
              <li key={t} className="plate-label-sm text-ink-3">
                {t}
              </li>
            ))}
          </ul>

          <ul className="mt-4 space-y-3">
            {p.callouts.map((c, i) => (
              <li key={c.label} className="flex gap-3">
                <span className="plate-label-sm shrink-0 pt-[0.15rem] text-seal">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="plate-label block text-ink">{c.label}</span>
                  <span className="mt-1 block text-[0.92rem] leading-relaxed text-ink-2">
                    {c.detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {p.href ? (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer noopener"
              className="plate-label mt-4 inline-flex items-center gap-1.5 text-seal"
            >
              {p.hrefLabel ?? 'View'}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            p.privateWork && (
              <p className="plate-label-sm mt-4 text-ink-3">Closed source — described, not linked</p>
            )
          )}
        </li>
      ))}

      {id === 'craft' && (
        <li>
          <p className="plate-label-sm text-seal">3D</p>
          <h3 className="mt-1.5 font-display text-xl leading-tight text-ink">Blender</h3>
          <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">
            Two models published as commercial assets on CGTrader, and a portfolio of renders and
            studies on Behance.
          </p>
          <ul className="mt-4">
            {[
              { label: 'CGTrader', href: profile.cgtrader },
              { label: 'Behance', href: profile.behance },
            ].map((l) => (
              <li
                key={l.label}
                className="flex items-baseline justify-between gap-4 py-2.5 shadow-[inset_0_-1px_0_var(--c-line)]"
              >
                <span className="text-[0.95rem] text-ink">{l.label}</span>
                {l.href ? (
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="plate-label-sm inline-flex items-center gap-1 text-seal"
                  >
                    Open
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="plate-label-sm text-ink-3">Link pending</span>
                )}
              </li>
            ))}
          </ul>
        </li>
      )}
    </ul>
  )
}

function ContactBody() {
  const rows = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { label: 'Phone', value: profile.phone, href: profile.phoneHref },
    { label: 'GitHub', value: profile.githubHandle, href: profile.github, ext: true },
    { label: 'LinkedIn', value: 'Link pending', href: profile.linkedin, ext: true },
    { label: 'Résumé', value: 'Download PDF', href: profile.resume, dl: true },
  ]

  return (
    <ul>
      {rows.map((r) => (
        <li key={r.label} className="shadow-[inset_0_-1px_0_var(--c-line)]">
          {r.href ? (
            <a
              href={r.href}
              {...(r.ext ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
              {...(r.dl ? { download: true } : {})}
              className="flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-seal"
            >
              <span className="plate-label-sm text-ink-3">{r.label}</span>
              <span className="truncate text-[0.95rem] text-ink">{r.value}</span>
            </a>
          ) : (
            <div className="flex items-baseline justify-between gap-4 py-3 opacity-55">
              <span className="plate-label-sm text-ink-3">{r.label}</span>
              <span className="text-[0.95rem] text-ink">{r.value}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
