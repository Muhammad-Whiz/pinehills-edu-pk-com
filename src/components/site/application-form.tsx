'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type ProgramOption = {
  slug: string
  title: string
  department: string
  level: string
  duration: string
}

type FormState = {
  fullName: string
  email: string
  phone: string
  gender: string
  dob: string
  cnic: string
  program: string
  guardianName: string
  guardianPhone: string
  address: string
  city: string
  prevSchool: string
  prevQualification: string
  prevMarks: string
  remarks: string
}

const EMPTY: FormState = {
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  dob: '',
  cnic: '',
  program: '',
  guardianName: '',
  guardianPhone: '',
  address: '',
  city: '',
  prevSchool: '',
  prevQualification: '',
  prevMarks: '',
  remarks: '',
}

const STEPS = [
  { n: 1, label: 'Personal Details' },
  { n: 2, label: 'Program & Guardian' },
  { n: 3, label: 'Academic Background' },
  { n: 4, label: 'Review & Submit' },
]

const QUALIFICATIONS = ['Matric', 'F.Sc Pre-Medical', 'F.Sc Pre-Engineering', 'Diploma in General Nursing', 'Other']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[\d+\-\s()]{7,20}$/
const MARKS_RE = /^\d{1,3}(\.\d{1,2})?$/

const inputCls = 'h-11 border-line-light bg-white focus-visible:border-gold-2'
const areaCls = 'border-line-light bg-white focus-visible:border-gold-2'

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-xs font-medium text-maroon">
      {message}
    </p>
  )
}

// Linear-crisp application island: 3 validated steps, review gate, honest
// API error surfacing, gold success panel with reference number. Print-safe.
export function ApplicationForm({
  programs,
  initialProgram,
}: {
  programs: ProgramOption[]
  initialProgram?: string
}) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormState>({ ...EMPTY, program: initialProgram || '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState<{ ref: string; message: string } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const set = (key: keyof FormState) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => {
      if (!e[key]) return e
      const next = { ...e }
      delete next[key]
      return next
    })
  }

  const groupedPrograms = useMemo(() => {
    const order = ['Nursing', 'Allied Health Sciences', 'Diplomas']
    const map = new Map<string, ProgramOption[]>()
    for (const p of programs) {
      const key = order.includes(p.department) ? p.department : 'Other Programs'
      const list = map.get(key) || []
      list.push(p)
      map.set(key, list)
    }
    const keys = order.filter((k) => map.has(k))
    if (map.has('Other Programs')) keys.push('Other Programs')
    return keys.map((k) => ({ name: k, items: map.get(k) as ProgramOption[] }))
  }, [programs])

  const selectedProgram = programs.find((p) => p.slug === form.program)

  const scrollTop = () => {
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const validateStep = (n: number): Record<string, string> => {
    const e: Record<string, string> = {}
    if (n === 1) {
      if (form.fullName.trim().length < 3) e.fullName = 'Enter your full name (at least 3 characters).'
      if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.'
      if (!PHONE_RE.test(form.phone.trim())) e.phone = 'Enter a valid phone number (7 to 20 characters).'
      if (!form.gender) e.gender = 'Select your gender.'
      if (form.cnic.trim().length < 5) e.cnic = 'Enter your CNIC or Form-B number.'
    }
    if (n === 2) {
      if (!form.program) e.program = 'Select the program you are applying for.'
      if (form.guardianName.trim().length < 3) e.guardianName = 'Enter your guardian or father name.'
      if (form.address.trim().length < 5) e.address = 'Enter your postal address.'
      if (form.guardianPhone.trim() && !PHONE_RE.test(form.guardianPhone.trim()))
        e.guardianPhone = 'Enter a valid phone number (7 to 20 characters).'
    }
    if (n === 3) {
      if (form.prevSchool.trim().length < 2) e.prevSchool = 'Enter the name of your previous school or college.'
      if (!form.prevQualification) e.prevQualification = 'Select your highest qualification.'
      if (!MARKS_RE.test(form.prevMarks.trim()) || Number(form.prevMarks) > 100)
        e.prevMarks = 'Enter your percentage, for example 72 or 72.5.'
    }
    return e
  }

  const goNext = () => {
    const e = validateStep(step)
    setErrors(e)
    if (Object.keys(e).length === 0) {
      setStep((s) => Math.min(4, s + 1))
      scrollTop()
    }
  }

  const goBack = () => {
    setErrors({})
    setStep((s) => Math.max(1, s - 1))
    scrollTop()
  }

  const submit = async () => {
    const combined = { ...validateStep(1), ...validateStep(2), ...validateStep(3) }
    setErrors(combined)
    const firstBad = [1, 2, 3].find((n) => Object.keys(validateStep(n)).length > 0)
    if (firstBad) {
      setStep(firstBad)
      scrollTop()
      return
    }
    setSending(true)
    setApiError('')
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          cnic: form.cnic.trim(),
          guardianName: form.guardianName.trim(),
          guardianPhone: form.guardianPhone.trim() || undefined,
          address: form.address.trim(),
          city: form.city.trim() || undefined,
          prevSchool: form.prevSchool.trim(),
          prevMarks: form.prevMarks.trim(),
          remarks: form.remarks.trim() || undefined,
          program: selectedProgram ? selectedProgram.title : form.program,
        }),
      })
      const data = (await res.json()) as { ok?: boolean; ref?: string; message?: string; error?: string }
      if (!res.ok || !data.ok || !data.ref) {
        setApiError(data.error || 'Submission failed. Please try again or call the admission office.')
        return
      }
      setSuccess({ ref: data.ref, message: data.message || '' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setApiError('Network error. Please try again, or submit the paper form at the admission office.')
    } finally {
      setSending(false)
    }
  }

  const resetAll = () => {
    setForm({ ...EMPTY })
    setErrors({})
    setApiError('')
    setSuccess(null)
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ---------------- Success panel ----------------
  if (success) {
    return (
      <div className="mx-auto max-w-3xl px-1 print:max-w-none print:px-0">
        <div className="border border-gold-2/60 bg-cream p-8 text-center shadow-[0_30px_80px_-40px_rgba(16,42,35,0.4)] md:p-14">
          <svg viewBox="0 0 64 64" fill="none" className="mx-auto h-24 w-24" aria-hidden>
            <circle cx="32" cy="32" r="30" className="stroke-gold" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="24" className="stroke-gold/40" strokeWidth="1" strokeDasharray="3 4" />
            <path d="M20 33.5l8.5 8.5L44 24" className="stroke-gold-3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.3em] text-gold-3">
            Fall 2026 · Application submitted
          </p>
          <h2 className="display-tight mt-4 text-4xl font-semibold text-pine-900 md:text-5xl">
            Application received.
          </h2>
          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.24em] text-pine-500">Your reference number</p>
          <p className="mt-2 font-mono text-3xl font-bold tracking-wide text-pine-950 md:text-4xl">{success.ref}</p>
          {success.message && (
            <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-pine-700">{success.message}</p>
          )}

          <div className="mx-auto mt-10 max-w-xl border border-line-light bg-white text-left">
            <p className="border-b border-line-light px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-pine-900">
              What happens next
            </p>
            <ol className="divide-y divide-line-light">
              {[
                'Our admissions office reviews your application within working hours Mon-Sat 8 AM to 3 PM.',
                'You will be contacted on the phone number provided.',
                'Bring attested documents: CNIC/Form-B, Matric & Intermediate certificates, domicile, passport size photographs.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4 px-6 py-4">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border border-gold-2/60 text-[11px] font-bold text-gold-3">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-pine-800">{item}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 print:hidden">
            <Button
              type="button"
              onClick={resetAll}
              className="h-12 min-h-[44px] bg-gold px-8 text-xs font-bold uppercase tracking-[0.16em] text-pine-950 hover:bg-gold-2"
            >
              Submit another application
            </Button>
            <Link
              href="/"
              className="inline-flex h-12 min-h-[44px] items-center border border-pine-900 px-8 text-xs font-bold uppercase tracking-[0.16em] text-pine-900 transition-colors hover:bg-pine-900 hover:text-cream"
            >
              Back to home
            </Link>
          </div>
          <p className="mt-8 text-xs text-pine-500">
            Write down or print this page. Quote reference {success.ref} in every call or email.
          </p>
        </div>
      </div>
    )
  }

  // ---------------- Form ----------------
  return (
    <div className="mx-auto max-w-3xl px-1 print:max-w-none print:px-0">
      {/* API error surfacing (verbatim above the form) */}
      {apiError && (
        <p
          role="alert"
          className="mb-6 border border-maroon/50 bg-maroon/5 px-6 py-4 text-sm font-medium leading-relaxed text-maroon"
        >
          {apiError}
        </p>
      )}

      {/* Progress indicator */}
      <ol className="flex items-center" aria-label="Application progress">
        {STEPS.map((s, i) => {
          const done = step > s.n
          const current = step === s.n
          return (
            <li key={s.n} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`} aria-current={current ? 'step' : undefined}>
              <div className="flex flex-col items-center gap-2">
                <span
                  className={`flex h-10 w-10 items-center justify-center border text-xs font-bold transition-colors duration-300 ${
                    done
                      ? 'border-gold bg-gold text-pine-950'
                      : current
                        ? 'border-gold bg-cream text-gold-3'
                        : 'border-line-light bg-cream text-pine-400'
                  }`}
                >
                  {done ? (
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden>
                      <path d="M4.5 10.5l3.5 3.5L15.5 6.5" className="stroke-pine-950" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    s.n
                  )}
                </span>
                <span
                  className={`hidden text-[10px] font-bold uppercase tracking-[0.14em] sm:block ${
                    current || done ? 'text-pine-900' : 'text-pine-400'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <span className={`mx-2 mb-0 h-px flex-1 sm:mb-6 ${done ? 'bg-gold' : 'bg-line-light'}`} aria-hidden />
              )}
            </li>
          )
        })}
      </ol>

      {/* Card */}
      <div ref={cardRef} className="mt-8 scroll-mt-32 border border-line-light bg-cream shadow-[0_30px_80px_-40px_rgba(16,42,35,0.35)]">
        <header className="flex items-center justify-between border-b border-line-light px-6 py-5 md:px-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-3">
            Step {step} of 4 · {STEPS[step - 1].label}
          </p>
          <p className="hidden text-[11px] uppercase tracking-[0.18em] text-pine-400 md:block">
            Fall 2026 · Admissions open
          </p>
        </header>

        <div className="px-6 py-8 md:px-10 md:py-10">
          {/* STEP 1 · Personal details */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="fullName">
                    Full name <span className="text-maroon">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    value={form.fullName}
                    onChange={(e) => set('fullName')(e.target.value)}
                    autoComplete="name"
                    aria-invalid={!!errors.fullName}
                    aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                    className={inputCls}
                    placeholder="As printed on your CNIC"
                  />
                  <FieldError id="err-fullName" message={errors.fullName} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-maroon">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => set('email')(e.target.value)}
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                    className={inputCls}
                    placeholder="you@example.com"
                  />
                  <FieldError id="err-email" message={errors.email} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">
                    Phone <span className="text-maroon">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => set('phone')(e.target.value)}
                    autoComplete="tel"
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                    className={inputCls}
                    placeholder="03XX XXXXXXX"
                  />
                  <FieldError id="err-phone" message={errors.phone} />
                </div>
              </div>

              <div className="space-y-2">
                <Label aria-label="Gender">Gender <span className="text-maroon">*</span></Label>
                <RadioGroup
                  value={form.gender}
                  onValueChange={set('gender')}
                  className="flex flex-row gap-8 pt-1"
                >
                  {['Male', 'Female'].map((g) => (
                    <div key={g} className="flex items-center gap-3">
                      <RadioGroupItem value={g} id={`gender-${g}`} className="border-pine-600 text-gold-3" />
                      <Label htmlFor={`gender-${g}`} className="cursor-pointer font-normal">
                        {g}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                <FieldError id="err-gender" message={errors.gender} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of birth (optional)</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={form.dob}
                    onChange={(e) => set('dob')(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cnic">
                    CNIC / Form-B <span className="text-maroon">*</span>
                  </Label>
                  <Input
                    id="cnic"
                    value={form.cnic}
                    onChange={(e) => set('cnic')(e.target.value)}
                    aria-invalid={!!errors.cnic}
                    aria-describedby={errors.cnic ? 'err-cnic' : undefined}
                    className={inputCls}
                    placeholder="13-digit CNIC or Form-B number"
                  />
                  <FieldError id="err-cnic" message={errors.cnic} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 · Program & guardian */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="program">
                  Program <span className="text-maroon">*</span>
                </Label>
                <Select value={form.program} onValueChange={set('program')}>
                  <SelectTrigger
                    id="program"
                    aria-label="Select program"
                    aria-invalid={!!errors.program}
                    className="h-11 w-full border-line-light bg-white focus-visible:border-gold-2"
                  >
                    <SelectValue placeholder="Choose your program" />
                  </SelectTrigger>
                  <SelectContent>
                    {groupedPrograms.map((group) => (
                      <SelectGroup key={group.name}>
                        <SelectLabel>{group.name}</SelectLabel>
                        {group.items.map((p) => (
                          <SelectItem key={p.slug} value={p.slug}>
                            {p.title} · {p.duration}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                {selectedProgram && (
                  <p className="text-xs text-pine-500">
                    {selectedProgram.level} · {selectedProgram.department} · {selectedProgram.duration}
                  </p>
                )}
                <FieldError id="err-program" message={errors.program} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="guardianName">
                    Guardian / Father name <span className="text-maroon">*</span>
                  </Label>
                  <Input
                    id="guardianName"
                    value={form.guardianName}
                    onChange={(e) => set('guardianName')(e.target.value)}
                    aria-invalid={!!errors.guardianName}
                    aria-describedby={errors.guardianName ? 'err-guardianName' : undefined}
                    className={inputCls}
                    placeholder="Guardian full name"
                  />
                  <FieldError id="err-guardianName" message={errors.guardianName} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guardianPhone">Guardian phone (optional)</Label>
                  <Input
                    id="guardianPhone"
                    type="tel"
                    value={form.guardianPhone}
                    onChange={(e) => set('guardianPhone')(e.target.value)}
                    aria-invalid={!!errors.guardianPhone}
                    aria-describedby={errors.guardianPhone ? 'err-guardianPhone' : undefined}
                    className={inputCls}
                    placeholder="03XX XXXXXXX"
                  />
                  <FieldError id="err-guardianPhone" message={errors.guardianPhone} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">
                  Postal address <span className="text-maroon">*</span>
                </Label>
                <Textarea
                  id="address"
                  value={form.address}
                  onChange={(e) => set('address')(e.target.value)}
                  aria-invalid={!!errors.address}
                  aria-describedby={errors.address ? 'err-address' : undefined}
                  className={areaCls}
                  placeholder="House, street, area"
                />
                <FieldError id="err-address" message={errors.address} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City / Tehsil (optional)</Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(e) => set('city')(e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Abbottabad"
                />
              </div>
            </div>
          )}

          {/* STEP 3 · Academic background */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="prevSchool">
                  Previous school / college <span className="text-maroon">*</span>
                </Label>
                <Input
                  id="prevSchool"
                  value={form.prevSchool}
                  onChange={(e) => set('prevSchool')(e.target.value)}
                  aria-invalid={!!errors.prevSchool}
                  aria-describedby={errors.prevSchool ? 'err-prevSchool' : undefined}
                  className={inputCls}
                  placeholder="Name of your last institution"
                />
                <FieldError id="err-prevSchool" message={errors.prevSchool} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="prevQualification">
                    Highest qualification <span className="text-maroon">*</span>
                  </Label>
                  <Select value={form.prevQualification} onValueChange={set('prevQualification')}>
                    <SelectTrigger
                      id="prevQualification"
                      aria-label="Select qualification"
                      aria-invalid={!!errors.prevQualification}
                      className="h-11 w-full border-line-light bg-white focus-visible:border-gold-2"
                    >
                      <SelectValue placeholder="Select qualification" />
                    </SelectTrigger>
                    <SelectContent>
                      {QUALIFICATIONS.map((q) => (
                        <SelectItem key={q} value={q}>
                          {q}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError id="err-prevQualification" message={errors.prevQualification} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prevMarks">
                    Percentage obtained <span className="text-maroon">*</span>
                  </Label>
                  <Input
                    id="prevMarks"
                    inputMode="decimal"
                    value={form.prevMarks}
                    onChange={(e) => set('prevMarks')(e.target.value)}
                    aria-invalid={!!errors.prevMarks}
                    aria-describedby={errors.prevMarks ? 'err-prevMarks' : undefined}
                    className={inputCls}
                    placeholder="e.g. 72.5"
                  />
                  <FieldError id="err-prevMarks" message={errors.prevMarks} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks (optional)</Label>
                <Textarea
                  id="remarks"
                  value={form.remarks}
                  onChange={(e) => set('remarks')(e.target.value)}
                  className={areaCls}
                  placeholder="Anything the admissions office should know"
                />
              </div>
            </div>
          )}

          {/* STEP 4 · Review & submit */}
          {step === 4 && (
            <div className="space-y-8">
              {[
                {
                  title: 'Personal Details',
                  stepIndex: 1,
                  rows: [
                    ['Full name', form.fullName],
                    ['Email', form.email],
                    ['Phone', form.phone],
                    ['Gender', form.gender],
                    ['Date of birth', form.dob || 'Not provided'],
                    ['CNIC / Form-B', form.cnic],
                  ],
                },
                {
                  title: 'Program & Guardian',
                  stepIndex: 2,
                  rows: [
                    ['Program', selectedProgram ? `${selectedProgram.title} · ${selectedProgram.department}` : form.program],
                    ['Guardian / Father name', form.guardianName],
                    ['Guardian phone', form.guardianPhone || 'Not provided'],
                    ['Postal address', form.address],
                    ['City / Tehsil', form.city || 'Not provided'],
                  ],
                },
                {
                  title: 'Academic Background',
                  stepIndex: 3,
                  rows: [
                    ['Previous school / college', form.prevSchool],
                    ['Highest qualification', form.prevQualification],
                    ['Percentage obtained', `${form.prevMarks}%`],
                    ['Remarks', form.remarks || 'None'],
                  ],
                },
              ].map((section) => (
                <div key={section.title}>
                  <div className="flex items-center justify-between border-b border-line-light pb-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pine-900">{section.title}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(section.stepIndex)
                        scrollTop()
                      }}
                      className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-3 underline-offset-4 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {section.rows.map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-pine-500">{label}</dt>
                        <dd className="mt-1 break-words text-sm font-medium text-pine-900">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}

              <p className="border border-gold-2/40 bg-gold/10 px-5 py-4 text-xs leading-relaxed text-pine-800">
                By submitting, you confirm the information above is accurate to the best of your knowledge. The
                admission processing fee is non-refundable. Seats are confirmed only after fee submission following the
                merit list.
              </p>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-line-light px-6 py-5 md:px-10 print:hidden">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={goBack}
              disabled={sending}
              className="h-12 min-h-[44px] border-pine-900 bg-transparent px-7 text-xs font-bold uppercase tracking-[0.16em] text-pine-900 hover:bg-pine-900 hover:text-cream"
            >
              ← Back
            </Button>
          ) : (
            <p className="text-xs text-pine-500">Step 1 of 4</p>
          )}
          {step < 4 ? (
            <Button
              type="button"
              onClick={goNext}
              className="h-12 min-h-[44px] bg-pine-950 px-8 text-xs font-bold uppercase tracking-[0.16em] text-cream hover:bg-pine-700"
            >
              Continue →
            </Button>
          ) : (
            <Button
              type="button"
              onClick={submit}
              disabled={sending}
              className="h-12 min-h-[44px] bg-gold px-8 text-xs font-bold uppercase tracking-[0.16em] text-pine-950 hover:bg-gold-2 disabled:opacity-60"
            >
              {sending ? 'Submitting...' : 'Submit application'}
            </Button>
          )}
        </footer>
      </div>

      <p className="mt-6 text-center text-xs text-pine-500">
        Prefer paper? Collect the prospectus and form at the admission office, Kalapul, Murree Road, Abbottabad, Mon-Sat 8 AM to 3 PM.
      </p>
    </div>
  )
}
