'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const SUBJECTS = ['Admissions Inquiry', 'Fee Structure', 'Campus Visit', 'Prospectus Request', 'Other']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Status = 'idle' | 'sending' | 'ok' | 'error'

// Client island: working contact form posting to /api/contact with honest
// inline success and error states (aria-live).
export function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [serverMsg, setServerMsg] = useState('')

  const validate = () => {
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Please enter your name.'
    if (!EMAIL_RE.test(email.trim())) next.email = 'Please enter a valid email address.'
    if (phone.trim() && !/^[\d+\-\s()]{7,20}$/.test(phone.trim()))
      next.phone = 'Phone must be 7 to 20 characters.'
    if (message.trim().length < 10) next.message = 'Message must be at least 10 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setStatus('sending')
    setServerMsg('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim(), subject, message: message.trim() }),
      })
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || !data.ok) {
        setStatus('error')
        setServerMsg(data.error || 'Sending failed. Please call 0992-390409 instead.')
        return
      }
      setStatus('ok')
      setServerMsg(data.message || 'Message received.')
    } catch {
      setStatus('error')
      setServerMsg('Network error. Please call 0992-390409 instead.')
    }
  }

  if (status === 'ok') {
    return (
      <div className="border border-gold-2/60 bg-cream p-10 text-center md:p-14" role="status" aria-live="polite">
        <svg viewBox="0 0 64 64" fill="none" className="mx-auto h-20 w-20" aria-hidden>
          <circle cx="32" cy="32" r="30" className="stroke-gold" strokeWidth="3" />
          <path d="M20 33.5l8.5 8.5L44 24" className="stroke-gold-3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 className="display-tight mt-8 text-3xl font-semibold text-pine-900">Message received.</h3>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-pine-700">{serverMsg}</p>
        <Button
          type="button"
          onClick={() => {
            setName('')
            setEmail('')
            setPhone('')
            setSubject('')
            setMessage('')
            setErrors({})
            setStatus('idle')
            setServerMsg('')
          }}
          className="mt-8 bg-pine-950 text-cream hover:bg-pine-700"
        >
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {status === 'error' && serverMsg && (
        <p
          role="alert"
          aria-live="assertive"
          className="border border-maroon/40 bg-maroon/5 px-5 py-4 text-sm font-medium text-maroon"
        >
          {serverMsg}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">
            Name <span className="text-maroon">*</span>
          </Label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className="h-11 border-line-light bg-cream focus-visible:border-gold-2"
            placeholder="Your full name"
          />
          {errors.name && (
            <p id="contact-name-error" className="text-xs font-medium text-maroon">
              {errors.name}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">
            Email <span className="text-maroon">*</span>
          </Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className="h-11 border-line-light bg-cream focus-visible:border-gold-2"
            placeholder="you@example.com"
          />
          {errors.email && (
            <p id="contact-email-error" className="text-xs font-medium text-maroon">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-phone">Phone (optional)</Label>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
            className="h-11 border-line-light bg-cream focus-visible:border-gold-2"
            placeholder="03XX XXXXXXX"
          />
          {errors.phone && (
            <p id="contact-phone-error" className="text-xs font-medium text-maroon">
              {errors.phone}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-subject">Subject</Label>
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger
              id="contact-subject"
              aria-label="Subject"
              className="h-11 w-full border-line-light bg-cream focus-visible:border-gold-2"
            >
              <SelectValue placeholder="Choose a subject" />
            </SelectTrigger>
            <SelectContent>
              {SUBJECTS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">
          Message <span className="text-maroon">*</span>
        </Label>
        <Textarea
          id="contact-message"
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className="min-h-32 border-line-light bg-cream focus-visible:border-gold-2"
          placeholder="How can the office help you?"
        />
        {errors.message && (
          <p id="contact-message-error" className="text-xs font-medium text-maroon">
            {errors.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 pt-2">
        <p className="text-xs text-pine-500">Fields marked * are required.</p>
        <Button
          type="submit"
          disabled={status === 'sending'}
          className="h-12 min-h-[44px] bg-gold px-8 text-xs font-bold uppercase tracking-[0.16em] text-pine-950 hover:bg-gold-2 disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending...' : 'Send message'}
        </Button>
      </div>
    </form>
  )
}
