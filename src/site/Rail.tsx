import { useEffect, useState } from 'react'
import { Download, Github, Mail } from 'lucide-react'
import { profile } from '../data/content'
import { useActiveSection } from '../hooks/useActiveSection'
import { Item, Stagger } from '../motion/Reveal'
import { WireCube } from '../motion/WireCube'

const links = [
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

const ids = links.map((link) => link.id)

/**
 * The identity column. Sticks for the whole scroll on wide viewports and
 * stacks above the content on narrow ones — this is what the extra width is
 * spent on, rather than on longer lines of text.
 *
 * `start` arrives when the overture lifts, so the name fills and the cube draws
 * as the curtain clears rather than behind it.
 */
export function Rail({ start }: { start: boolean }) {
  const active = useActiveSection(ids)
  const [rendered, setRendered] = useState(false)

  useEffect(() => {
    if (!start) return
    const t = setTimeout(() => setRendered(true), 300)
    return () => clearTimeout(t)
  }, [start])

  return (
    <header
      id="top"
      className="py-16 lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:flex-col lg:justify-between lg:py-20"
    >
      <Stagger delay={0.1}>
        <h1
          className={`wire-type font-display text-display font-bold ${rendered ? 'is-rendered' : ''}`}
        >
          {profile.name}
        </h1>

        <Item className="mt-5 font-display text-lede font-semibold tracking-wide text-accent-2 neon-2">
          {profile.title}
        </Item>

        <Item className="label mt-4 text-ink-3">
          {profile.roles.join(' / ')}
        </Item>
        <Item className="label mt-1.5 flex items-center gap-2 text-ink-3">
          <span className="inline-block h-1.5 w-1.5 shrink-0 bg-alert" aria-hidden="true" />
          {profile.location}
        </Item>

        <Item className="mt-8 max-w-[42ch] leading-relaxed text-ink-2">
          {profile.proposition}
        </Item>

        {/* Section register. The hairline doubles in length on the active row. */}
        <Item as="ul" className="mt-14 hidden lg:block" stagger={0.05}>
          {links.map((link) => {
            const isActive = active === link.id
            return (
              <Item as="li" key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="group flex items-center py-3"
                >
                  <span
                    className={`mr-4 h-px transition-all duration-300 group-hover:w-16 group-hover:bg-accent-2 ${
                      isActive ? 'w-16 bg-accent-2' : 'w-8 bg-ink-3'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`label transition-colors group-hover:text-accent-2 ${
                      isActive ? 'text-accent-2 neon-2' : 'text-ink-3'
                    }`}
                  >
                    {link.label}
                  </span>
                </a>
              </Item>
            )
          })}
        </Item>
      </Stagger>

      <Stagger className="mt-12 flex items-end justify-between gap-8" delay={0.5}>
        <Item className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="notch-sm tube inline-flex items-center gap-2 bg-accent px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-widest text-paper transition-transform duration-300 hover:-translate-y-0.5"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="notch-sm inline-flex h-11 w-11 items-center justify-center border border-line text-ink-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-2 hover:text-accent-2"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={profile.resume}
            aria-label="Résumé"
            className="notch-sm inline-flex h-11 w-11 items-center justify-center border border-line text-ink-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-2 hover:text-accent-2"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </a>
        </Item>

        <WireCube start={start} className="hidden h-24 w-24 shrink-0 lg:block" />
      </Stagger>
    </header>
  )
}
