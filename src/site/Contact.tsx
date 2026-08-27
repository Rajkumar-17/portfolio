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
 * The closing band. Breaks the shell and inverts — one colour inversion is
 * worth more than a page of extra motion, and it gives the scroll a floor.
 */
export function Contact() {
  return (
    <section id="contact" className="bg-ink text-paper">
      <div className="gutter mx-auto max-w-shell py-20 lg:py-28">
        <Reveal as="p" className="label text-paper/50">
          Contact
        </Reveal>

        <Reveal className="mt-6" delay={0.08}>
          <p className="text-section max-w-prose font-semibold">
            {profile.title} in {profile.location}.
          </p>
          <p className="mt-3 text-lede text-paper/60">{profile.responseTime}.</p>
        </Reveal>

        <Stagger as="ul" className="mt-14 border-t border-paper/15" gap={0.06}>
          {rows.map(({ label, value, href, Icon }) => (
            <Item as="li" key={label} className="border-b border-paper/15">
              <a
                href={href}
                {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="group grid grid-cols-1 items-center gap-x-8 gap-y-1 py-5 lg:grid-cols-12"
              >
                <span className="label flex items-center gap-2.5 text-paper/50 lg:col-span-3">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </span>
                <span className="flex items-center gap-2 text-lede transition-transform duration-300 group-hover:translate-x-1 lg:col-span-9">
                  {value}
                  <ArrowUpRight
                    className="h-4 w-4 text-paper/40 transition-colors group-hover:text-paper"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </Item>
          ))}
        </Stagger>

        <Reveal as="p" className="label mt-20 text-paper/40">
          © {new Date().getFullYear()} {profile.name}
        </Reveal>
      </div>
    </section>
  )
}
