import { useEffect, useState } from 'react'

/** Live-updating media query match. Safe to call before hydration. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const list = window.matchMedia(query)
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches)
    list.addEventListener('change', onChange)
    setMatches(list.matches)
    return () => list.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/** True below the 768px book breakpoint — single-page swipe mode. */
export function useIsCompact(): boolean {
  return useMediaQuery('(max-width: 767px)')
}
