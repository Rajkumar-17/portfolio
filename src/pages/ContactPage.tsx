import { FileDown, Github, Mail, Phone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useBook } from '../book/BookContext'
import { ContactForm } from '../components/page/ContactForm'
import { PageHeader } from '../components/page/PageHeader'
import { Sigil } from '../components/fx/Sigil'
import type { ContactLink } from '../data/content'
import { contactClosing, contactLinks, pages } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const meta = pages[11]

const icons: Record<ContactLink['icon'], LucideIcon> = {
  mail: Mail,
  phone: Phone,
  github: Github,
  file: FileDown,
}

const formEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT?.trim()

/** Page 12 — the summoning circle and every way to reach the hunter. */
export function ContactPage() {
  const { activeId } = useBook()
  const reducedMotion = usePrefersReducedMotion()
  const active = activeId === 'contact'

  return (
    <article className="flex h-full flex-col">
      <PageHeader kicker={meta?.kicker ?? 'Summon'} title="Summon" active={active} />

      <div className="relative mx-auto mb-5 flex h-32 w-32 shrink-0 items-center justify-center sm:h-36 sm:w-36">
        <Sigil
          seed="summon-circle"
          className="absolute inset-0 h-full w-full"
          glyphCount={12}
          spin={!reducedMotion}
          opacity={0.9}
        />
        <span
          aria-hidden="true"
          className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.35),transparent_70%)] blur-md"
        />
        <span className="relative font-display text-[0.92rem] font-bold uppercase tracking-[0.34em] text-white glow-display animate-[sigil-breathe_2.8s_ease-in-out_infinite]">
          Arise
        </span>
      </div>

      <ul className="space-y-2">
        {contactLinks.map((link, index) => {
          const Icon = icons[link.icon]
          const externalProps = link.external
            ? { target: '_blank' as const, rel: 'noopener noreferrer' }
            : {}

          return (
            <li
              key={link.id}
              style={{
                animation:
                  active && !reducedMotion
                    ? `fade-rise 460ms ease-out ${180 + index * 100}ms backwards`
                    : undefined,
              }}
            >
              <a
                href={link.href}
                {...externalProps}
                className="group relative flex items-center gap-3 overflow-hidden border border-mana/30 bg-black/30 px-3 py-2.5 transition-all duration-200 hover:border-mana/80 hover:bg-mana/10 hover:shadow-[0_0_24px_-8px_rgba(168,85,247,0.9)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-arcane to-transparent opacity-60 transition-opacity group-hover:opacity-100"
                />
                <Icon size={15} aria-hidden="true" className="shrink-0 text-arcane" />
                <span className="min-w-0 flex-1">
                  <span className="block font-system text-[0.6rem] uppercase tracking-[0.28em] text-parchment/50">
                    {link.label}
                  </span>
                  <span className="block truncate text-[0.8rem] text-white">{link.value}</span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      {formEndpoint ? <ContactForm endpoint={formEndpoint} /> : null}

      <p className="mt-auto pt-6 text-center font-system text-[0.68rem] uppercase tracking-[0.26em] text-mana/70">
        {contactClosing}
      </p>
    </article>
  )
}
