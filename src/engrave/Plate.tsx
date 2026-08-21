import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { iso } from './iso'
import { districts, type District, type Site } from './scene'
import { EngravedWorld } from './EngravedWorld'
import { Crest } from './Crest'
import { useCamera } from './useCamera'
import { Ledger, type Selection } from './Ledger'
import { BoundaryFog } from './BoundaryFog'

/**
 * The plate: one engraved world, panned and zoomed. This is the whole site —
 * there is no page scrolling behind it.
 */
/** Width of the ledger panel at the current breakpoint; 0 while it is a bottom sheet. */
function ledgerWidth(): number {
  if (typeof window === 'undefined') return 0
  const w = window.innerWidth
  if (w >= 1024) return 480
  if (w >= 640) return 416
  return 0
}

export function Plate({ revealed }: { revealed: boolean }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const cam = useCamera(viewportRef)
  const [selection, setSelection] = useState<Selection>(null)

  const activeDistrict = selection?.district.id ?? null
  const activeSite = selection?.type === 'site' ? selection.site.id : null

  const openDistrict = useCallback(
    (district: District) => {
      const p = iso({ x: district.cx, y: district.cy })
      cam.focus(p.x + cam.offset.x, p.y + cam.offset.y, 0.5, ledgerWidth())
      setSelection({ type: 'district', district })
    },
    [cam],
  )

  const openSite = useCallback(
    (site: Site, district: District) => {
      if (cam.wasPanned()) return
      const p = iso({ x: site.x, y: site.y })
      cam.focus(p.x + cam.offset.x, p.y + cam.offset.y, 0.95, ledgerWidth())
      setSelection({ type: 'site', site, district })
    },
    [cam],
  )

  const close = useCallback(() => {
    setSelection(null)
    cam.fitAll()
  }, [cam])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  const showCrests = cam.zoom > 0.26 || selection !== null

  return (
    <>
      <div
        ref={viewportRef}
        className={`fixed inset-0 touch-none overflow-hidden ${
          cam.isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        {...cam.bind}
      >
        <motion.div
          className="absolute left-0 top-0 origin-top-left"
          style={{ x: cam.tx, y: cam.ty, scale: cam.scale }}
        >
          <svg
            width={cam.offset.w}
            height={cam.offset.h}
            className="block select-none"
            aria-label="Map of Rajkumar Gehlot's work"
          >
            <g transform={`translate(${cam.offset.x} ${cam.offset.y})`}>
              <EngravedWorld zoom={cam.zoom} />

              {showCrests &&
                districts.map((d) =>
                  d.sites.map((s) => (
                    <Crest
                      key={s.id}
                      site={s}
                      active={activeSite === s.id}
                      onSelect={() => openSite(s, d)}
                    />
                  )),
                )}

            </g>

            <BoundaryFog w={cam.offset.w} h={cam.offset.h} />
          </svg>
        </motion.div>
      </div>

      {/* ---- chrome ---- */}
      <div
        className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-1000 ${
          revealed ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* district index, top-left */}
        <nav className="pointer-events-auto absolute left-6 top-6 sm:left-9 sm:top-9" aria-label="Districts">
          <p className="plate-label-sm text-ink-3">Districts</p>
          <ul className="mt-3 space-y-1">
            {districts.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => openDistrict(d)}
                  className={`plate-label block text-left transition-colors ${
                    activeDistrict === d.id ? 'text-seal' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {d.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* zoom scale, top-right — a cartographic scale bar, not buttons */}
        <div className="pointer-events-auto absolute right-6 top-6 text-right sm:right-9 sm:top-9">
          <p className="plate-label text-ink">Map</p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => cam.nudgeZoom(1 / 1.35)}
              aria-label="Zoom out"
              className="plate-label text-ink-3 transition-colors hover:text-seal"
            >
              &minus;
            </button>
            <div className="relative h-px w-24 bg-line-strong">
              <span className="absolute -top-1 left-0 h-2 w-px bg-line-strong" />
              <span className="absolute -top-1 right-0 h-2 w-px bg-line-strong" />
              <motion.span
                className="absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-seal"
                animate={{ left: `${Math.min(100, Math.max(0, ((cam.zoom - 0.16) / (1.5 - 0.16)) * 100))}%` }}
                transition={{ duration: 0.25 }}
                style={{ marginLeft: -3 }}
              />
            </div>
            <button
              type="button"
              onClick={() => cam.nudgeZoom(1.35)}
              aria-label="Zoom in"
              className="plate-label text-ink-3 transition-colors hover:text-seal"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={close}
            className="plate-label-sm mt-3 text-ink-3 transition-colors hover:text-seal"
          >
            Whole plate
          </button>
        </div>

        {/* legend, bottom-left */}
        <p className="plate-label-sm pointer-events-none absolute bottom-6 left-6 text-ink-3 sm:bottom-9 sm:left-9">
          Drag to travel · scroll to zoom
        </p>
      </div>

      <Ledger selection={selection} onClose={close} />
    </>
  )
}
