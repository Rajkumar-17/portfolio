import { forwardRef } from 'react'
import type { ReactNode } from 'react'
import { RuneGlyphs } from '../components/fx/RuneGlyphs'
import type { PageMeta } from '../data/content'

interface Props {
  meta: PageMeta
  children: ReactNode
  /** Hard leaves (front and back board) don't bend. */
  hard?: boolean
}

/**
 * One physical leaf.
 *
 * StPageFlip takes the outer element's DOM node and moves it around, so this
 * has to forward its ref and stay a plain block. Everything decorative lives on
 * the inner layers.
 */
export const BookPage = forwardRef<HTMLDivElement, Props>(function BookPage(
  { meta, children, hard = false },
  ref,
) {
  const side = meta.folio % 2 === 0 ? 'grim-page--left' : 'grim-page--right'

  return (
    <div
      ref={ref}
      className={`grim-page ${side}`}
      data-density={hard ? 'hard' : 'soft'}
      role="group"
      aria-roledescription="page"
      aria-label={`Page ${meta.folio}: ${meta.label}`}
    >
      <div className="parchment relative flex h-full w-full flex-col overflow-hidden">
        <RuneGlyphs seed={meta.id} count={hard ? 5 : 7} />

        {/* Gilded inner rule */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[10px] border border-mana/12 sm:inset-3"
        />

        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          <div className="grim-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-5 pb-4 pt-6 sm:px-7 sm:pt-8">
            {children}
          </div>
          {/* Fade at the fold so clipped content reads as "scrolls" not "broken". */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#0b0819] to-transparent"
          />
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none relative z-10 block shrink-0 px-5 pb-3 text-right font-system text-[0.6rem] tracking-[0.4em] text-parchment/25 sm:px-7"
        >
          {String(meta.folio).padStart(2, '0')}
        </span>
      </div>
    </div>
  )
})
