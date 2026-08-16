import { AnimatePresence } from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SystemToast } from './SystemToast'

interface Toast {
  id: number
  message: string
}

interface ToastApi {
  /**
   * Show a System notification. Pass `dedupeKey` to guarantee it fires at most
   * once per browser session — that is what keeps page-entry toasts from
   * spamming as the reader flips back and forth.
   */
  notify: (message: string, dedupeKey?: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const AUTO_DISMISS_MS = 4200
const MAX_VISIBLE = 3

function alreadyFired(key: string): boolean {
  try {
    const storageKey = `grimoire:toast:${key}`
    if (window.sessionStorage.getItem(storageKey) === '1') return true
    window.sessionStorage.setItem(storageKey, '1')
    return false
  } catch {
    // Private mode / storage disabled: fall back to showing it.
    return false
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (message: string, dedupeKey?: string) => {
      if (dedupeKey && alreadyFired(dedupeKey)) return

      const id = nextId.current
      nextId.current += 1

      setToasts((current) => [...current, { id, message }].slice(-MAX_VISIBLE))
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), AUTO_DISMISS_MS),
      )
    },
    [dismiss],
  )

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => clearTimeout(timer))
      pending.clear()
    }
  }, [])

  const value = useMemo<ToastApi>(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-3 top-3 z-[70] flex flex-col items-end gap-2 sm:right-5 sm:top-5"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <SystemToast key={toast.id} message={toast.message} onDismiss={() => dismiss(toast.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
