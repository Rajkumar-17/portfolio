import { createContext, useContext } from 'react'
import type { PageId, PageMeta } from '../data/content'

export interface BookApi {
  /** The page the URL currently points at. */
  activeIndex: number
  activeId: PageId
  activePage: PageMeta
  /** True when the book is in single-page (portrait) mode. */
  compact: boolean
  goTo: (index: number) => void
  next: () => void
  prev: () => void
  canPrev: boolean
  canNext: boolean
}

export const BookContext = createContext<BookApi | null>(null)

export function useBook(): BookApi {
  const ctx = useContext(BookContext)
  if (!ctx) throw new Error('useBook must be used inside <BookShell>')
  return ctx
}

/** Convenience: is this page the one the reader is currently on? */
export function useIsActivePage(id: PageId): boolean {
  return useBook().activeId === id
}
