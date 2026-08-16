import { TOTAL_PAGES, pages } from '../data/content'

/**
 * Spread arithmetic.
 *
 * With `showCover`, StPageFlip groups the leaves as [0] [1,2] [3,4] … [11],
 * and reports the *left* leaf of the visible spread as the current page. These
 * helpers translate between that and the route the reader is actually on.
 */

/** Resolve a pathname to a page index; unknown paths fall back to the cover. */
export function indexForPath(pathname: string): number {
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  const index = pages.findIndex((page) => page.path === clean)
  return index === -1 ? 0 : index
}

/** The left-hand leaf of the spread that contains `index`. */
export function leftOfSpread(index: number, compact: boolean): number {
  if (compact) return index
  if (index <= 0) return 0
  if (index >= TOTAL_PAGES - 1) return TOTAL_PAGES - 1
  return index % 2 === 1 ? index : index - 1
}

/** Is `target` visible while the book sits on the spread starting at `leftIndex`? */
export function spreadContains(leftIndex: number, target: number, compact: boolean): boolean {
  if (compact) return leftIndex === target
  return leftOfSpread(leftIndex, false) === leftOfSpread(target, false)
}

/** Index to route to when turning forward, or null at the back cover. */
export function nextIndex(current: number, compact: boolean): number | null {
  if (compact) return current < TOTAL_PAGES - 1 ? current + 1 : null

  const left = leftOfSpread(current, false)
  if (left >= TOTAL_PAGES - 1) return null
  if (left === 0) return 1
  return left + 2 >= TOTAL_PAGES ? TOTAL_PAGES - 1 : left + 2
}

/** Index to route to when turning back, or null at the cover. */
export function prevIndex(current: number, compact: boolean): number | null {
  if (compact) return current > 0 ? current - 1 : null

  const left = leftOfSpread(current, false)
  if (left === 0) return null
  if (left === 1) return 0
  return left - 2
}
