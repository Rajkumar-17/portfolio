import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { palette } from '../../theme'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
  hue: 0 | 1 | 2
  phase: number
}

const COLORS = [palette.mana, palette.ember, palette.arcane] as const

/**
 * Module-level handle so the book shell can nudge the field when a page turns
 * without threading a ref through the tree.
 */
let disturbHandler: ((direction: number) => void) | null = null

/** Push the ember field sideways — called on every page turn. `direction` is -1 or 1. */
export function disturbParticles(direction: number): void {
  disturbHandler?.(direction)
}

/**
 * One shared canvas of drifting embers for the whole app.
 *
 * Density scales with viewport area, the loop parks itself when the tab is
 * hidden, and the whole thing is skipped under `prefers-reduced-motion`.
 */
export function ManaParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let particles: Particle[] = []
    let frame = 0
    let running = true
    let last = performance.now()

    const spawn = (initial: boolean): Particle => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + Math.random() * 40,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(0.12 + Math.random() * 0.34),
      r: 0.7 + Math.random() * 1.9,
      alpha: 0.12 + Math.random() * 0.36,
      hue: (Math.random() < 0.62 ? 0 : Math.random() < 0.7 ? 1 : 2) as 0 | 1 | 2,
      phase: Math.random() * Math.PI * 2,
    })

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // ~1 ember per 13k px², clamped so phones stay cheap and 4K stays sane.
      const target = Math.round(Math.min(Math.max((width * height) / 13000, 26), 96))
      if (particles.length > target) particles.length = target
      while (particles.length < target) particles.push(spawn(true))
    }

    const step = (now: number) => {
      if (!running) return
      // Normalise to 60fps so drift speed is frame-rate independent.
      const dt = Math.min((now - last) / 16.667, 3)
      last = now

      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        if (!p) continue
        p.phase += 0.011 * dt
        p.x += (p.vx + Math.sin(p.phase) * 0.16) * dt
        p.y += p.vy * dt
        p.vx *= 0.995

        if (p.y < -12 || p.x < -30 || p.x > width + 30) {
          particles[i] = spawn(false)
          continue
        }

        const twinkle = 0.72 + Math.sin(p.phase * 1.7) * 0.28
        ctx.globalAlpha = p.alpha * twinkle
        ctx.fillStyle = COLORS[p.hue] ?? palette.mana
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      frame = requestAnimationFrame(step)
    }

    const start = () => {
      if (running) return
      running = true
      last = performance.now()
      frame = requestAnimationFrame(step)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    disturbHandler = (direction: number) => {
      for (const p of particles) {
        p.vx += direction * (0.5 + Math.random() * 1.1)
        p.vy -= Math.random() * 0.45
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    frame = requestAnimationFrame(step)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      disturbHandler = null
      particles = []
    }
  }, [reducedMotion])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
