import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { about, profile } from '../data/content'
import { Sprite } from '../components/game/Sprite'
import type { District, Site } from './scene'

export type Selection =
  | { type: 'district'; district: District }
  | { type: 'site'; site: Site; district: District }
  | null

/**
 * The ledger: the printed sheet that slides over the plate when a place is
 * chosen. All long-form content lives here so the map itself stays readable.
 */
export function Ledger({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  return (
    <AnimatePresence mode="wait">
      {selection && (
        <motion.aside
          key={selection.type === 'site' ? selection.site.id : selection.district.id}
          className="paper-grain fixed inset-x-0 bottom-0 z-40 max-h-[64svh] overflow-y-auto bg-paper-2 shadow-[0_-8px_40px_-20px_rgba(58,52,39,0.5)] sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[26rem] sm:shadow-[-8px_0_40px_-20px_rgba(58,52,39,0.5)] lg:w-[30rem]"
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

            {selection.type === 'district' ? (
              <DistrictSheet district={selection.district} />
            ) : (
              <SiteSheet site={selection.site} district={selection.district} />
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function Plate({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="px-7 pb-6 pt-9">
      <p className="plate-label-sm text-seal">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl leading-tight text-ink">{title}</h2>
      <div className="burin-rule mt-5" />
    </header>
  )
}

function DistrictSheet({ district }: { district: District }) {
  return (
    <>
      <Plate eyebrow={district.tag} title={district.name} />
      <div className="px-7 pb-10">
        <p className="text-[1.05rem] leading-relaxed text-ink-2">{district.blurb}</p>

        <p className="plate-label-sm mt-8 text-ink-3">
          {district.id === 'market' ? 'Stalls' : 'Places'}
        </p>
        <ul className="mt-3">
          {district.sites.map((s) => (
            <li
              key={s.id}
              className="flex items-center gap-3 py-2.5 shadow-[inset_0_-1px_0_var(--c-line)]"
            >
              <span className="block h-1.5 w-1.5 rotate-45 bg-seal" aria-hidden="true" />
              <span className="text-[0.95rem] text-ink">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function SiteSheet({ site, district }: { site: Site; district: District }) {
  const p = site.project

  if (p) {
    return (
      <>
        <Plate eyebrow={p.kind} title={p.name} />
        <div className="px-7 pb-10">
          {p.id === 'monster-chase' && (
            <div className="mb-6 flex items-end gap-5 bg-paper px-5 py-4 shadow-[inset_0_0_0_1px_var(--c-line)]">
              <Sprite sheet="player" row={0} height={72} />
              <Sprite sheet="enemy" row={1} height={72} speed={0.95} flip />
              <p className="plate-label-sm ml-auto text-ink-3">From the build</p>
            </div>
          )}

          <p className="text-[1.05rem] leading-relaxed text-ink-2">{p.headline}</p>

          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1">
            {p.stack.map((t) => (
              <li key={t} className="plate-label-sm text-ink-3">
                {t}
              </li>
            ))}
          </ul>

          {p.href && (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer noopener"
              className="plate-label mt-6 inline-flex items-center gap-1.5 text-seal"
            >
              {p.hrefLabel ?? 'View'}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          <p className="plate-label-sm mt-9 text-ink-3">Responsible for</p>
          <ul className="mt-4 space-y-4">
            {p.callouts.map((c, i) => (
              <li key={c.label} className="flex gap-4">
                <span className="plate-label-sm shrink-0 pt-[0.2rem] text-seal">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="plate-label block text-ink">{c.label}</span>
                  <span className="mt-1.5 block text-[0.95rem] leading-relaxed text-ink-2">
                    {c.detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {p.privateWork && (
            <p className="plate-label-sm mt-8 text-ink-3">Closed source — described, not linked</p>
          )}
        </div>
      </>
    )
  }

  if (site.items) {
    return (
      <>
        <Plate eyebrow="Market stall" title={site.label} />
        <div className="px-7 pb-10">
          <ul>
            {site.items.map((i) => (
              <li
                key={i}
                className="py-2.5 text-[1.05rem] text-ink shadow-[inset_0_-1px_0_var(--c-line)]"
              >
                {i}
              </li>
            ))}
          </ul>
        </div>
      </>
    )
  }

  if (site.id === 'about') return <AboutSheet />
  if (site.id === 'contact') return <ContactSheet />
  return <PlaceSheet site={site} district={district} />
}

function PlaceSheet({ site, district }: { site: Site; district: District }) {
  const href =
    site.id === 'cgtrader'
      ? profile.cgtrader
      : site.id === 'behance'
        ? profile.behance
        : site.id === 'basic-scene'
          ? 'https://github.com/Rajkumar-17/Basic-Scene'
          : null

  const copy: Record<string, string> = {
    cgtrader: 'Two models published as commercial assets on CGTrader.',
    behance: 'The Blender portfolio — renders, studies and finished pieces.',
    'basic-scene': 'A Three.js experiment: modelled work brought into the browser.',
    ocr: 'OCR-based document parsing across loan files. Extraction workflows that took manual review out of internal processing entirely.',
    n8n: 'Workflow automation with n8n, plus cron jobs and backend schedulers running recurring operations unattended.',
  }

  return (
    <>
      <Plate eyebrow={district.tag} title={site.label} />
      <div className="px-7 pb-10">
        <p className="text-[1.05rem] leading-relaxed text-ink-2">
          {copy[site.id] ?? district.blurb}
        </p>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="plate-label mt-6 inline-flex items-center gap-1.5 text-seal"
          >
            Open {site.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          (site.id === 'cgtrader' || site.id === 'behance') && (
            <p className="plate-label-sm mt-6 text-seal">Link pending</p>
          )
        )}
      </div>
    </>
  )
}

function AboutSheet() {
  return (
    <>
      <Plate eyebrow="About" title={profile.name} />
      <div className="px-7 pb-10">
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
      </div>
    </>
  )
}

function ContactSheet() {
  const rows = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { label: 'Phone', value: profile.phone, href: profile.phoneHref },
    { label: 'GitHub', value: profile.githubHandle, href: profile.github, ext: true },
    { label: 'LinkedIn', value: 'Link pending', href: profile.linkedin, ext: true },
    { label: 'Résumé', value: 'Download PDF', href: profile.resume, dl: true },
  ]

  return (
    <>
      <Plate eyebrow="Contact" title="Get in touch" />
      <div className="px-7 pb-10">
        <p className="text-[1.05rem] leading-relaxed text-ink-2">
          {profile.availability}. {profile.responseTime}. Tell me what you&rsquo;re building.
        </p>
        <ul className="mt-7">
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
      </div>
    </>
  )
}
