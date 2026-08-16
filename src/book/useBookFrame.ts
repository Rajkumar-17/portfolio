import { useEffect, useState } from 'react'
import { PAGE_RATIO } from '../theme'

export interface Frame {
  width: number
  height: number
}

/**
 * Space reserved for the persistent chrome above and below the book.
 * These must match the vertical padding on <main> in BookShell, or the page
 * ends up a few pixels taller than the viewport and scrolls.
 */
const VERTICAL_RESERVE = { compact: 144, wide: 160 } as const
const HORIZONTAL_PAD = { compact: 16, wide: 56 } as const
const MAX_SPREAD_WIDTH = 1180

/**
 * Sizes the book so it always fits the viewport without scrolling the page.
 *
 * StPageFlip stretches into whatever box we hand it and clamps its own page
 * height to that box, so getting this right is what makes the book responsive
 * from a 320px phone up to a 2560px display.
 */
export function useBookFrame(compact: boolean): Frame {
  const [frame, setFrame] = useState<Frame>({ width: 320, height: 440 })

  useEffect(() => {
    const measure = () => {
      const reserve = compact ? VERTICAL_RESERVE.compact : VERTICAL_RESERVE.wide
      const pad = compact ? HORIZONTAL_PAD.compact : HORIZONTAL_PAD.wide

      const availableHeight = Math.max(320, window.innerHeight - reserve)
      const availableWidth = Math.max(260, window.innerWidth - pad * 2)

      // Aspect ratio of the whole visible book: one leaf, or a two-leaf spread.
      const bookRatio = compact ? PAGE_RATIO : PAGE_RATIO * 2

      let width = Math.min(availableWidth, compact ? 560 : MAX_SPREAD_WIDTH)
      let height = width / bookRatio

      if (height > availableHeight) {
        height = availableHeight
        width = height * bookRatio
      }

      // Deliberately make the frame one pixel shorter than the width demands.
      //
      // StPageFlip only centres the book vertically when the height it derives
      // from the width *exceeds* the container, so this forces the clamp branch
      // and pins the book's bounds to the top-left of the frame. That matters:
      // flipNext()/flipPrev() aim at a point 1px from the top edge, and with
      // `disableFlipByClick` a non-zero offset would push that point outside
      // the corner hot-zone and silently swallow every arrow-key turn.
      width = Math.floor(width)
      height = Math.floor(width / bookRatio) - 1

      setFrame({ width, height })
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })
    window.addEventListener('orientationchange', measure)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('orientationchange', measure)
    }
  }, [compact])

  return frame
}
