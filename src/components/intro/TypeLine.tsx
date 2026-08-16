import { useEffect, useState } from 'react'

interface Props {
  text: string
  /** ms per character. */
  speed?: number
  /** Delay before the first character lands. */
  delay?: number
  className?: string
  showCaret?: boolean
  /** Skip the animation and render the full string (reduced motion). */
  instant?: boolean
  onDone?: () => void
}

/** Monospace System line that types itself out one character at a time. */
export function TypeLine({
  text,
  speed = 42,
  delay = 0,
  className = '',
  showCaret = true,
  instant = false,
  onDone,
}: Props) {
  const [count, setCount] = useState(instant ? text.length : 0)

  useEffect(() => {
    if (instant) {
      setCount(text.length)
      onDone?.()
      return
    }

    setCount(0)
    let index = 0
    let tick: ReturnType<typeof setInterval> | undefined

    const startTimer = setTimeout(() => {
      tick = setInterval(() => {
        index += 1
        setCount(index)
        if (index >= text.length) {
          if (tick) clearInterval(tick)
          onDone?.()
        }
      }, speed)
    }, delay)

    return () => {
      clearTimeout(startTimer)
      if (tick) clearInterval(tick)
    }
    // `onDone` is intentionally excluded — callers pass inline closures.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed, delay, instant])

  return (
    <span className={className}>
      {text.slice(0, count)}
      {showCaret && count < text.length ? (
        <span aria-hidden="true" className="ml-0.5 inline-block w-[0.55em] animate-pulse bg-arcane align-baseline">
          &nbsp;
        </span>
      ) : null}
    </span>
  )
}
