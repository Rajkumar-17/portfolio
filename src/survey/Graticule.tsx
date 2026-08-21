import type { ReactNode } from 'react'

/**
 * The sheet's coordinate frame.
 *
 * A survey sheet is referenced by grid square, so the numbers run along both
 * the head and the foot and the letters down both flanks — a reader tracing a
 * reference never has to look across the drawing to find the other axis. The
 * frame is drawn nearly edge to edge; the gutters hold only the labels.
 */

export const COLS = 8 // 0 – 7
export const ROWS = 4 // A – D

const colLabels = Array.from({ length: COLS }, (_, i) => String(i))
const rowLabels = Array.from({ length: ROWS }, (_, i) => String.fromCharCode(65 + i))

type Props = {
  /** The drawing itself, laid inside the ruled frame. */
  children?: ReactNode
  /** Masthead furniture. */
  title?: ReactNode
  corner?: ReactNode
  north?: ReactNode
  /** The index strip across the foot. */
  footer?: ReactNode
}

export function Graticule({ children, title, corner, north, footer }: Props) {
  return (
    <div className="absolute inset-0 flex flex-col">
      {/* ---- masthead ---- */}
      <div className="relative flex shrink-0 items-start justify-between px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="w-24 shrink-0 sm:w-28">{corner}</div>
        <div className="min-w-0 flex-1 text-center">{title}</div>
        <div className="flex w-24 shrink-0 justify-end sm:w-28">{north}</div>
      </div>

      {/* ---- column reference, head of sheet ---- */}
      <ColumnRule className="mt-3 sm:mt-4" />

      {/* ---- ruled frame ---- */}
      <div className="relative flex min-h-0 flex-1">
        <RowRule side="left" />

        <div className="relative min-w-0 flex-1">
          {/* double rule: a heavier boundary with a hairline inside it */}
          <div className="absolute inset-0 border border-ink/45" aria-hidden="true" />
          <div className="absolute inset-[3px] border border-ink/20" aria-hidden="true" />

          {/* graticule */}
          <svg
            className="absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)]"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <g stroke="var(--c-ink)" strokeOpacity="0.22" strokeWidth="0.12">
              {Array.from({ length: COLS - 1 }, (_, i) => {
                const x = ((i + 1) / COLS) * 100
                return <line key={`v${i}`} x1={x} y1={0} x2={x} y2={100} vectorEffect="non-scaling-stroke" />
              })}
              {Array.from({ length: ROWS - 1 }, (_, i) => {
                const y = ((i + 1) / ROWS) * 100
                return <line key={`h${i}`} x1={0} y1={y} x2={100} y2={y} vectorEffect="non-scaling-stroke" />
              })}
            </g>
          </svg>

          {/* The drawing is held off the neat line. A survey sheet always
              leaves margin inside its border — content butted against the rule
              reads as a screenshot of a map rather than a printed plan. */}
          <div className="absolute inset-[3px] overflow-hidden p-5 sm:p-8 lg:p-10">
            {children}
          </div>
        </div>

        <RowRule side="right" />
      </div>

      {/* ---- column reference, foot of sheet ---- */}
      <ColumnRule className="mb-1" />

      {/* ---- index strip ---- */}
      {footer && <div className="shrink-0">{footer}</div>}
    </div>
  )
}

/**
 * Numbers sit on the grid lines rather than in the middle of each square,
 * matching how a printed sheet is ruled: the label marks the line it names.
 */
function ColumnRule({ className }: { className?: string }) {
  return (
    <div className={`relative h-4 shrink-0 px-8 sm:px-10 ${className ?? ''}`} aria-hidden="true">
      <div className="relative h-full">
        {colLabels.map((n, i) => (
          <span
            key={n}
            className="plate-label-sm absolute top-0 -translate-x-1/2 text-ink-3/70"
            style={{ left: `${(i / (COLS - 1)) * 100}%` }}
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  )
}

function RowRule({ side }: { side: 'left' | 'right' }) {
  return (
    <div className="relative w-8 shrink-0 sm:w-10" aria-hidden="true">
      {rowLabels.map((l, i) => (
        <span
          key={l}
          className={`plate-label-sm absolute -translate-y-1/2 text-ink-3/70 ${
            side === 'left' ? 'left-2.5 sm:left-3.5' : 'right-2.5 sm:right-3.5'
          }`}
          style={{ top: `${((i + 0.5) / ROWS) * 100}%` }}
        >
          {l}
        </span>
      ))}
    </div>
  )
}
