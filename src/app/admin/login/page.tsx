'use client'

// Admin login: centered card on the pine-950 backdrop. Submits the password
// to POST /api/admin/login and follows the ?next= parameter on success.
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [next, setNext] = useState('')

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search)
      const target = params.get('next')
      setNext(target && target.startsWith('/admin') ? target : '')
    })
    return () => cancelAnimationFrame(id)
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy || !password) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data: unknown = await res.json().catch(() => null)
      if (!res.ok) {
        const message =
          data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `Login failed with status ${res.status}.`
        setError(message)
        setBusy(false)
        return
      }
      router.push(next || '/admin')
    } catch {
      setError('Network error. Could not reach the login endpoint.')
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-pine-950 px-4 py-12 text-cream">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center border border-gold/50 bg-pine-900 display-tight text-xl text-gold">
            PH
          </span>
          <h1 className="display-tight mt-6 text-3xl text-cream">Pine Hills Admin</h1>
          <p className="mt-2 text-sm text-cream/60">
            Institute of Nursing &amp; Allied Health Sciences, Abbottabad
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 border border-line-dark bg-pine-900/60 p-6 shadow-2xl"
          aria-label="Admin login"
        >
          <div className="border-t-2 border-gold" aria-hidden="true" />
          <div className="pt-5">
            <Label htmlFor="admin-password" className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/60">
              Password
            </Label>
            <div className="relative mt-2">
              <Input
                id="admin-password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                autoComplete="current-password"
                required
                className="h-11 w-full border-line-dark bg-pine-950/60 pr-11 text-cream placeholder:text-cream/40 focus-visible:ring-gold/60"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center text-cream/60 transition-colors hover:text-gold"
              >
                {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {error ? (
            <p role="alert" className="mt-4 border border-maroon/50 bg-maroon/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={busy || !password}
            className="mt-6 h-11 w-full bg-gold text-pine-950 hover:bg-gold-2 disabled:opacity-60"
          >
            {busy ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.25em] text-cream/40">
          Restricted area · Staff only
        </p>
      </div>
    </div>
  )
}
