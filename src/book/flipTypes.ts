/**
 * Hand-written types for StPageFlip's imperative handle.
 *
 * react-pageflip exposes its ref as `any`; these declarations wrap that hole so
 * nothing downstream has to. Mirrors the public API of page-flip@2.
 */

export type PageOrientation = 'portrait' | 'landscape'
export type FlipCorner = 'top' | 'bottom'
export type FlipState = 'user_fold' | 'fold_corner' | 'flipping' | 'read'

export interface PageFlipInstance {
  getState(): FlipState
  flip(page: number, corner?: FlipCorner): void
  flipNext(corner?: FlipCorner): void
  flipPrev(corner?: FlipCorner): void
  turnToPage(page: number): void
  getCurrentPageIndex(): number
  getPageCount(): number
  getOrientation(): PageOrientation
  update(): void
}

export interface FlipBookHandle {
  pageFlip(): PageFlipInstance | undefined
}

/** `onFlip` payload — `data` is the index of the new left-hand (or only) page. */
export interface FlipEvent {
  data: number
}

/** `onChangeOrientation` payload. */
export interface OrientationEvent {
  data: PageOrientation
}

/** `onChangeState` payload. */
export interface StateEvent {
  data: FlipState
}
