import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

/**
 * Sprite sheets lifted straight out of the Monster Chase Unity project.
 * Frames are addressed by percentage rather than pixels so the walk cycle
 * stays seam-free at any rendered size.
 */
export const SHEETS = {
  player: { src: '/game/Players.png', cols: 8, rows: 2, ratio: 1103 / 8 / (494 / 2) },
  enemy: { src: '/game/Enemies.png', cols: 7, rows: 3, ratio: 1175 / 7 / (735 / 3) },
} as const

export type SheetName = keyof typeof SHEETS

type Props = {
  sheet: SheetName
  /** Which character on the sheet. 0-indexed row. */
  row?: number
  /** Rendered height in px; width follows the frame aspect ratio. */
  height?: number
  /** Seconds for one full walk cycle. */
  speed?: number
  flip?: boolean
  className?: string
  /** Hold a single frame instead of animating. */
  frame?: number
}

export function Sprite({
  sheet,
  row = 0,
  height = 120,
  speed = 0.75,
  flip = false,
  className,
  frame,
}: Props) {
  const reduced = usePrefersReducedMotion()
  const { src, cols, rows, ratio } = SHEETS[sheet]

  const still = frame !== undefined || reduced
  const heldFrame = frame ?? 1

  return (
    <div
      className={className}
      style={{
        width: height * ratio,
        height,
        backgroundImage: `url(${src})`,
        backgroundSize: `${cols * 100}% ${rows * 100}%`,
        backgroundPositionY: rows > 1 ? `${(row / (rows - 1)) * 100}%` : '0%',
        backgroundPositionX: still ? `${(heldFrame / (cols - 1)) * 100}%` : undefined,
        backgroundRepeat: 'no-repeat',
        transform: flip ? 'scaleX(-1)' : undefined,
        animation: still ? undefined : `sprite-walk-${cols} ${speed}s steps(${cols}, jump-none) infinite`,
      }}
      aria-hidden="true"
    />
  )
}
