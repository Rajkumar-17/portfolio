import { useEffect, useState } from 'react'

/**
 * Which section is currently under the header. Drives the sliding underline in
 * the nav. Uses one observer for all sections and picks the topmost visible
 * one, so overlapping intersections resolve in document order.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const visible = new Set<string>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        setActive(ids.find((id) => visible.has(id)) ?? null)
      },
      /* A band across the upper third of the viewport. A section is active
         while it occupies the part of the screen the reader is looking at. */
      { rootMargin: '-10% 0px -65% 0px' },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [ids])

  return active
}
