import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * All audio is synthesised with the Web Audio API — no sample files, nothing
 * downloaded, nothing copyrighted. Muted by default; the AudioContext is only
 * created after the user unmutes, so autoplay policies are never tripped.
 */

export type SoundName = 'unlock' | 'pageTurn' | 'blip' | 'gate'

interface SoundApi {
  muted: boolean
  toggleMuted: () => void
  play: (name: SoundName) => void
}

const SoundContext = createContext<SoundApi | null>(null)

const STORAGE_KEY = 'grimoire:muted'

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState<boolean>(readMuted)
  const ctxRef = useRef<AudioContext | null>(null)

  const getContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null
    if (!ctxRef.current) {
      const Ctor = window.AudioContext
      if (!Ctor) return null
      ctxRef.current = new Ctor()
    }
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume()
    return ctxRef.current
  }, [])

  const play = useCallback(
    (name: SoundName) => {
      if (muted) return
      const ctx = getContext()
      if (!ctx) return

      const now = ctx.currentTime
      const master = ctx.createGain()
      master.connect(ctx.destination)

      if (name === 'unlock') {
        // Sharp bass hit: a fast down-swept sine plus a noise transient.
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(180, now)
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.55)
        master.gain.setValueAtTime(0.0001, now)
        master.gain.exponentialRampToValueAtTime(0.42, now + 0.012)
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.85)
        osc.connect(master)
        osc.start(now)
        osc.stop(now + 0.9)

        const click = ctx.createOscillator()
        const clickGain = ctx.createGain()
        click.type = 'triangle'
        click.frequency.setValueAtTime(1400, now)
        click.frequency.exponentialRampToValueAtTime(240, now + 0.09)
        clickGain.gain.setValueAtTime(0.14, now)
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
        click.connect(clickGain).connect(ctx.destination)
        click.start(now)
        click.stop(now + 0.16)
        return
      }

      if (name === 'pageTurn') {
        // Filtered noise burst — a paper whoosh.
        const length = Math.floor(ctx.sampleRate * 0.34)
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < length; i += 1) {
          const decay = 1 - i / length
          data[i] = (Math.random() * 2 - 1) * decay * decay
        }
        const source = ctx.createBufferSource()
        source.buffer = buffer
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.setValueAtTime(900, now)
        filter.frequency.exponentialRampToValueAtTime(2600, now + 0.3)
        filter.Q.value = 0.8
        master.gain.setValueAtTime(0.16, now)
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)
        source.connect(filter).connect(master)
        source.start(now)
        return
      }

      // 'blip' and 'gate' — short System UI tones.
      const osc = ctx.createOscillator()
      osc.type = name === 'gate' ? 'sawtooth' : 'square'
      const base = name === 'gate' ? 320 : 880
      osc.frequency.setValueAtTime(base, now)
      osc.frequency.exponentialRampToValueAtTime(base * (name === 'gate' ? 2.2 : 1.5), now + 0.1)
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 3200
      master.gain.setValueAtTime(0.0001, now)
      master.gain.exponentialRampToValueAtTime(name === 'gate' ? 0.1 : 0.05, now + 0.01)
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      osc.connect(filter).connect(master)
      osc.start(now)
      osc.stop(now + 0.24)
    },
    [getContext, muted],
  )

  const toggleMuted = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next))
      } catch {
        /* storage unavailable — keep the in-memory value */
      }
      if (!next) getContext()
      return next
    })
  }, [getContext])

  useEffect(() => {
    return () => {
      void ctxRef.current?.close()
      ctxRef.current = null
    }
  }, [])

  const value = useMemo<SoundApi>(() => ({ muted, toggleMuted, play }), [muted, toggleMuted, play])

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound(): SoundApi {
  const ctx = useContext(SoundContext)
  if (!ctx) throw new Error('useSound must be used inside <SoundProvider>')
  return ctx
}
