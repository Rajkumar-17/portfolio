import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * The reveal system. Every section uses these four pieces, so the timing of an
 * entrance is identical everywhere on the page rather than tuned per-component.
 *
 * Under reduced motion the variants collapse to their finished state — nothing
 * branches on the DOM, so markup stays the same either way.
 */

export const EASE = [0.22, 1, 0.36, 1] as const

/** Fire slightly before the element is fully on screen. */
const VIEWPORT = { once: true, margin: '-60px 0px' }

const TAGS = {
  div: motion.div,
  ul: motion.ul,
  li: motion.li,
  dl: motion.dl,
  p: motion.p,
} as const

type Tag = keyof typeof TAGS

type Props = {
  children: ReactNode
  className?: string
  as?: Tag
  delay?: number
}

/** A single block: fades up 8px as it enters. */
export function Reveal({ children, className, as = 'div', delay = 0 }: Props) {
  const reduced = usePrefersReducedMotion()
  const Tag = TAGS[as]

  return (
    <Tag
      className={className}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </Tag>
  )
}

/**
 * Container for a run of `Item`s. Children enter one after another rather than
 * together — the difference between a list appearing and a list being written.
 */
export function Stagger({
  children,
  className,
  as = 'div',
  gap = 0.06,
  delay = 0.05,
}: Props & { gap?: number }) {
  const reduced = usePrefersReducedMotion()
  const Tag = TAGS[as]

  const variants: Variants = {
    hidden: {},
    show: {
      transition: reduced ? {} : { staggerChildren: gap, delayChildren: delay },
    },
  }

  return (
    <Tag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </Tag>
  )
}

/**
 * A child of `Stagger`. Pass `stagger` to make it a nested container too — that
 * is how the stack chips run on after the row they belong to.
 */
export function Item({
  children,
  className,
  as = 'div',
  duration = 0.5,
  stagger,
}: Props & { duration?: number; stagger?: number }) {
  const reduced = usePrefersReducedMotion()
  const Tag = TAGS[as]

  const variants: Variants = reduced
    ? { hidden: { opacity: 1, y: 0 }, show: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 8 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration, ease: EASE, ...(stagger ? { staggerChildren: stagger } : {}) },
        },
      }

  return (
    <Tag className={className} variants={variants}>
      {children}
    </Tag>
  )
}

/** A hairline that draws itself left to right. The section separator. */
export function Rule({ className = '' }: { className?: string }) {
  const reduced = usePrefersReducedMotion()

  return (
    <motion.div
      className={`h-px origin-left bg-line ${className}`}
      initial={reduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.8, ease: EASE }}
    />
  )
}
