import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Lock, Plus } from 'lucide-react'
import { projects, type Project } from '../data/content'
import { Item, Stagger } from '../motion/Reveal'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { SectionHead } from './SectionHead'
import { EASE } from '../motion/Reveal'

/**
 * The project index. Rows span the shell; inside each, a 12-column grid keeps
 * metadata narrow on the left and prose capped at 62ch — which is how the extra
 * width gets used without producing an unreadable line.
 *
 * Most of this work is private and has no screenshots to show, so the payload
 * behind a row is not an image: it is the first-person account of what he built,
 * which is the thing reviewers actually cannot infer from a stack list.
 */
export function Work() {
  return (
    <section id="work" className="py-16 lg:py-24">
      <SectionHead label="Selected work" count={`${projects.length} projects`} />

      {/* Hovering one row dims the rest — the cheapest signal of intent there is. */}
      <ul className="group/list">
        {projects.map((project) => (
          <Row key={project.id} project={project} />
        ))}
      </ul>

    </section>
  )
}

function Row({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const reduced = usePrefersReducedMotion()
  const panelId = `${project.id}-detail`

  return (
    <li className="group relative border-b border-line transition-opacity duration-300 lg:group-hover/list:opacity-40 lg:hover:!opacity-100">
      {/* The scan bar: a magenta edge that runs down the row under the cursor. */}
      <span
        className="absolute inset-y-0 left-0 w-px origin-top scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100"
        aria-hidden="true"
      />
      <Stagger className="grid grid-cols-1 gap-x-8 gap-y-4 py-8 lg:grid-cols-12 lg:py-10">
        {/* Metadata rail — mono, so it reads as a readout rather than as prose. */}
        <Item className="lg:col-span-3">
          <p className="label text-ink-3">
            <span className="text-accent-2">[{project.no}]</span> {project.context}
          </p>
          {project.privateWork && (
            <p className="notch-sm label mt-2 inline-flex items-center gap-1.5 border border-alert/40 px-2 py-1 text-alert">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Private
            </p>
          )}
        </Item>

        <div className="lg:col-span-9">
          <Item>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={panelId}
              className="flex w-full items-start gap-3 text-left"
            >
              <span className="font-display text-section font-semibold text-ink transition-colors group-hover:text-accent group-hover:neon">
                {project.name}
              </span>
              <Plus
                className={`mt-1.5 h-4 w-4 shrink-0 text-ink-3 transition-transform duration-300 ${
                  open ? 'rotate-45' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </Item>

          <Item className="mt-1 text-sm text-ink-3">{project.kind}</Item>

          <Item className="mt-3 max-w-prose leading-relaxed text-ink-2">{project.headline}</Item>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={panelId}
                className="overflow-hidden"
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <dl className="mt-6 max-w-prose space-y-4 border-l border-accent-2/40 pl-5">
                  {project.callouts.map((callout) => (
                    <div key={callout.label}>
                      <dt className="label text-accent-2">{callout.label}</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-ink-2">
                        {callout.detail}
                      </dd>
                    </div>
                  ))}
                </dl>

                {project.href && (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noreferrer"
                    className="label mt-6 inline-flex items-center gap-1.5 text-ink transition-colors hover:text-accent"
                  >
                    {project.hrefLabel ?? 'View source'}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <Item as="ul" stagger={0.03} className="mt-5 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <Item
                as="li"
                key={tech}
                duration={0.3}
                className="notch-sm label border border-accent/30 bg-accent/10 px-3 py-1 !normal-case !tracking-normal text-accent"
              >
                {tech}
              </Item>
            ))}
          </Item>
        </div>
      </Stagger>
    </li>
  )
}
