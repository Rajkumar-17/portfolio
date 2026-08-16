import { useState } from 'react'
import type { FormEvent } from 'react'
import { Loader2, Send } from 'lucide-react'

type Status = 'idle' | 'sending' | 'sent' | 'error'

interface Props {
  endpoint: string
}

const fieldClass =
  'w-full border border-mana/30 bg-black/40 px-3 py-2 text-[0.82rem] text-parchment placeholder:text-parchment/35 transition-colors focus:border-mana focus:outline-none'

/**
 * Optional Formspree-backed contact form.
 *
 * Only rendered when VITE_FORMSPREE_ENDPOINT is configured — <ContactPage />
 * falls back to the direct links otherwise, so a missing env var degrades to
 * something useful rather than a dead form.
 */
export function ContactForm({ endpoint }: Props) {
  const [status, setStatus] = useState<Status>('idle')

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    setStatus('sending')

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      })
      if (!response.ok) throw new Error(`Formspree responded ${response.status}`)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-2.5">
      <div>
        <label htmlFor="contact-email" className="sr-only">
          Your email
        </label>
        <input
          id="contact-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Your email"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="sr-only">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={3}
          placeholder="Your message"
          className={`${fieldClass} resize-none`}
        />
      </div>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex w-full items-center justify-center gap-2 border border-mana/50 bg-mana/12 px-4 py-2.5 font-system text-[0.72rem] font-bold uppercase tracking-[0.24em] text-white transition-all duration-200 hover:border-mana hover:bg-mana/25 hover:shadow-[0_0_24px_-6px_rgba(168,85,247,0.9)] disabled:opacity-50"
      >
        {status === 'sending' ? (
          <Loader2 size={14} aria-hidden="true" className="animate-spin" />
        ) : (
          <Send size={14} aria-hidden="true" />
        )}
        {status === 'sending' ? 'Sending' : 'Send transmission'}
      </button>

      <p aria-live="polite" className="min-h-[1.1rem] font-system text-[0.68rem] tracking-wide">
        {status === 'sent' ? <span className="text-arcane">Transmission received.</span> : null}
        {status === 'error' ? (
          <span className="text-ember">Transmission failed — please use email instead.</span>
        ) : null}
      </p>
    </form>
  )
}
