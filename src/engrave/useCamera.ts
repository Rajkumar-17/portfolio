import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValue, useSpring, type MotionValue } from 'framer-motion'
import { worldBounds } from './EngravedWorld'

const MIN_Z = 0.16
const MAX_Z = 1.5

export type Camera = {
  tx: MotionValue<number>
  ty: MotionValue<number>
  scale: MotionValue<number>
  zoom: number
  /** Plate-space offset applied to the drawing so nothing sits at negative x. */
  offset: { x: number; y: number; w: number; h: number }
  focus: (x: number, y: number, z?: number, insetRight?: number) => void
  fitAll: () => void
  nudgeZoom: (factor: number, ox?: number, oy?: number) => void
  bind: {
    onPointerDown: (e: React.PointerEvent) => void
    onWheel: (e: React.WheelEvent) => void
  }
  isDragging: boolean
  /** True if the pointer travelled far enough that the gesture was a pan, not a click. */
  wasPanned: () => boolean
}

/**
 * Pan-and-zoom over the plate.
 *
 * Targets are written directly and read through springs, so a programmatic
 * fly-to and a hand drag drive the same transform without fighting: the drag
 * sets the target and the spring simply catches up.
 */
export function useCamera(viewportRef: React.RefObject<HTMLElement | null>): Camera {
  const b = worldBounds()
  const offset = {
    x: -b.minX,
    y: -b.minY,
    w: b.maxX - b.minX,
    h: b.maxY - b.minY,
  }

  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const scale = useMotionValue(0.3)

  const stx = useSpring(tx, { stiffness: 95, damping: 24, mass: 0.8 })
  const sty = useSpring(ty, { stiffness: 95, damping: 24, mass: 0.8 })
  const sScale = useSpring(scale, { stiffness: 95, damping: 24, mass: 0.8 })

  const [zoom, setZoom] = useState(0.3)
  const [isDragging, setDragging] = useState(false)
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number } | null>(null)
  // A pan and a click start identically; only travel distinguishes them.
  const panned = useRef(false)

  const size = useCallback(() => {
    const el = viewportRef.current
    return { w: el?.clientWidth ?? 1280, h: el?.clientHeight ?? 800 }
  }, [viewportRef])

  const apply = useCallback(
    (x: number, y: number, z: number) => {
      const cz = Math.max(MIN_Z, Math.min(MAX_Z, z))
      const { w, h } = size()
      const ww = offset.w * cz
      const wh = offset.h * cz
      // never let the plate drift off screen
      const nx = ww < w ? (w - ww) / 2 : Math.max(Math.min(0, w - ww), Math.min(0, x))
      const ny = wh < h ? (h - wh) / 2 : Math.max(Math.min(0, h - wh), Math.min(0, y))
      tx.set(nx)
      ty.set(ny)
      scale.set(cz)
      setZoom(cz)
    },
    [offset.w, offset.h, scale, size, tx, ty],
  )

  /**
   * Centre a plate-space point on screen. `insetRight` is the width of any
   * panel covering the right edge, so the target lands in the middle of what
   * the visitor can actually see rather than behind the ledger.
   */
  const focus = useCallback(
    (px: number, py: number, z = 0.72, insetRight = 0) => {
      const { w, h } = size()
      apply((w - insetRight) / 2 - px * z, h / 2 - py * z, z)
    },
    [apply, size],
  )

  const fitAll = useCallback(() => {
    const { w, h } = size()
    const z = Math.max(MIN_Z, Math.min(w / offset.w, h / offset.h) * 0.96)
    apply((w - offset.w * z) / 2, (h - offset.h * z) / 2, z)
  }, [apply, offset.w, offset.h, size])

  const nudgeZoom = useCallback(
    (factor: number, ox?: number, oy?: number) => {
      const { w, h } = size()
      const z0 = scale.get()
      const z1 = Math.max(MIN_Z, Math.min(MAX_Z, z0 * factor))
      const px = ox ?? w / 2
      const py = oy ?? h / 2
      apply(px - ((px - tx.get()) / z0) * z1, py - ((py - ty.get()) / z0) * z1, z1)
    },
    [apply, scale, size, tx, ty],
  )

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) return
      // Deliberately no setPointerCapture: capturing here would swallow the
      // click events that the crests on the plate depend on.
      drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: tx.get(), oy: ty.get() }
      panned.current = false
      setDragging(true)
    },
    [tx, ty],
  )

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      const dx = e.clientX - d.sx
      const dy = e.clientY - d.sy
      if (Math.hypot(dx, dy) > 4) panned.current = true
      apply(d.ox + dx, d.oy + dy, scale.get())
    }
    const up = () => {
      drag.current = null
      setDragging(false)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [apply, scale])

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      const rect = viewportRef.current?.getBoundingClientRect()
      nudgeZoom(e.deltaY < 0 ? 1.14 : 1 / 1.14, e.clientX - (rect?.left ?? 0), e.clientY - (rect?.top ?? 0))
    },
    [nudgeZoom, viewportRef],
  )

  useEffect(() => {
    fitAll()
    window.addEventListener('resize', fitAll)
    return () => window.removeEventListener('resize', fitAll)
  }, [fitAll])

  return {
    tx: stx,
    ty: sty,
    scale: sScale,
    zoom,
    offset,
    focus,
    fitAll,
    nudgeZoom,
    bind: { onPointerDown, onWheel },
    isDragging,
    wasPanned: () => panned.current,
  }
}
