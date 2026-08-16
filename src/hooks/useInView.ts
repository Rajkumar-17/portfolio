import { useEffect, useRef, useState } from 'react'

interface Options {
  /** Once true, stay true. Defaults to true — reveal animations shouldn't replay. */
  once?: boolean
  threshold?: number
  rootMargin?: string
}

/**
 * Reveal-on-scroll helper. Falls back to "visible" when IntersectionObserver
 * is unavailable so content is never trapped behind an animation gate.
 */
export function useInView<T extends Element>(
  options: Options = {},
): [React.RefObject<T | null>, boolean] {
  const { once = true, threshold = 0.25, rootMargin = '0px 0px -8% 0px' } = options
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once, threshold, rootMargin])

  return [ref, inView]
}
