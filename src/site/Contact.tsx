import { ArrowUpRight, Download, Github, Mail, Phone } from 'lucide-react'
import { profile } from '../data/content'
import { Item, Reveal, Stagger } from '../motion/Reveal'

const rows = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, Icon: Mail },
  { label: 'Phone', value: profile.phone, href: profile.phoneHref, Icon: Phone },
  { label: 'GitHub', value: profile.githubHandle, href: profile.github, Icon: Github },
  { label: 'Résumé', value: 'Download PDF', href: profile.resume, Icon: Download },
]

/**
 * The closing band. On the night plate there is nothing left to invert to, so
 * the floor is made of light instead: a magenta rule across the top, a wash
 * bleeding up from the bottom edge, and HUD brackets around the whole block.
 */
export function Contact() {
  return (
    <section
      id="contact"
      className="relative border-t border-accent overflow-hidden bg-raised text-ink"
    >
      {/* The glow off the sign above, spilling onto the floor. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-accent/12 to-transparent"
        aria-hidden="true"
      />

      <div className="hud gutter relative mx-auto max-w-shell py-20 lg:py-28">
        <Reveal as="p" className="label text-accent neon">
          Contact
        </Reveal>

        <Reveal className="mt-6" delay={0.08}>
          <p className="font-display text-section max-w-prose font-semibold text-ink">
            {profile.title} in {profile.location}.
          </p>
          <p className="mt-3 text-lede text-ink-2">{profile.responseTime}.</p>
        </Reveal>

        <Stagger as="ul" className="mt-14 border-t border-line" gap={0.06}>
          {rows.map(({ label, value, href, Icon }) => (
            <Item as="li" key={label} className="border-b border-line transition-colors hover:border-accent-2/60">
              <a
                href={href}
                {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="group grid grid-cols-1 items-center gap-x-8 gap-y-1 py-5 lg:grid-cols-12"
              >
                <span className="label flex items-center gap-2.5 text-ink-3 transition-colors group-hover:text-accent-2 lg:col-span-3">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </span>
                <span className="flex items-center gap-2 text-lede transition-transform duration-300 group-hover:translate-x-1 lg:col-span-9">
                  {value}
                  <ArrowUpRight
                    className="h-4 w-4 text-ink-3 transition-colors group-hover:text-accent"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </Item>
          ))}
        </Stagger>

        <Reveal as="p" className="label mt-20 text-ink-3">
          © {new Date().getFullYear()} {profile.name}
        </Reveal>
      </div>
    </section>
  )
}
