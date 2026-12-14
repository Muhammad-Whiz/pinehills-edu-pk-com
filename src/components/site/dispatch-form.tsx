'use client'

import { useState } from 'react'

// The Pine Hills Dispatch subscribe form (client island).
export function DispatchForm() {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) {
      setNote('Please enter a valid email address.')
      return
    }
    setBusy(true)
    setNote('')
    fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email }),
    })
      .then(async (r) => {
        const data = await r.json()
        setNote(r.ok ? data.message || 'Subscribed. Watch your inbox.' : data.error || 'Subscription failed.')
        if (r.ok) setEmail('')
      })
      .catch(() => setNote('Network error. Please try again.'))
      .finally(() => setBusy(false))
  }

  return (
    <div className="w-full max-w-md md:ml-auto">
      <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          aria-label="Email address"
          required
          className="h-14 flex-1 border-2 border-pine-950/30 bg-transparent px-5 text-sm font-medium text-pine-950 placeholder:text-pine-800/60 focus:border-pine-950 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="h-14 bg-pine-950 px-8 text-sm font-bold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-pine-800 disabled:opacity-60"
        >
          {busy ? 'Sending...' : 'Subscribe'}
        </button>
      </form>
      <p className="mt-3 min-h-5 text-xs font-medium text-pine-800" aria-live="polite">
        {note}
      </p>
    </div>
  )
}
