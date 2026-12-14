'use client'

// CMS editor for site content. Values from the SiteContent table fall back to
// CONTENT_DEFAULTS. Only changed entries are sent on save (PUT).
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Save } from 'lucide-react'
import { CONTENT_DEFAULTS } from '@/lib/site'
import { apiJson, formatDateTime, type ContentRow } from '@/lib/admin-client'
import { ErrorNote, PageHeader, SkeletonRows } from '@/components/admin/kit'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const GROUPS: { title: string; keys: string[] }[] = [
  { title: 'Announcement Ticker', keys: ['ticker.items'] },
  { title: 'Homepage Hero', keys: ['hero.kicker', 'hero.title', 'hero.sub'] },
  { title: 'About & Mission', keys: ['about.statement', 'about.body', 'mission', 'vision'] },
  {
    title: 'Contact Details',
    keys: ['contact.phone1', 'contact.phone2', 'contact.email', 'contact.address', 'contact.hours', 'contact.maps', 'social.facebook'],
  },
  { title: 'Admissions CTA', keys: ['cta.deadline', 'intake.spring', 'intake.fall', 'scholarships.note'] },
  { title: 'Footer', keys: ['footer.credit'] },
]

const MULTILINE = new Set([
  'ticker.items',
  'hero.sub',
  'about.body',
  'mission',
  'vision',
  'scholarships.note',
  'contact.address',
  'intake.spring',
  'intake.fall',
])

const LABELS: Record<string, string> = {
  'ticker.items': 'Ticker items (separate with ·)',
  'hero.kicker': 'Kicker line',
  'hero.title': 'Headline',
  'hero.sub': 'Subheadline',
  'about.statement': 'Statement',
  'about.body': 'Body copy',
  mission: 'Mission',
  vision: 'Vision',
  'contact.phone1': 'Phone (primary)',
  'contact.phone2': 'Phone (secondary)',
  'contact.email': 'Email',
  'contact.address': 'Address',
  'contact.hours': 'Office hours',
  'contact.maps': 'Google Maps link',
  'social.facebook': 'Facebook URL',
  'scholarships.note': 'Scholarships note',
  'cta.deadline': 'Deadline line',
  'intake.spring': 'Spring intake timeline',
  'intake.fall': 'Fall intake timeline',
  'footer.credit': 'Footer credit',
}

export default function AdminContentPage() {
  const { toast } = useToast()

  const [initial, setInitial] = useState<Record<string, string> | null>(null)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: ContentRow[] }>('/api/admin/content')
      const values: Record<string, string> = { ...CONTENT_DEFAULTS }
      let latest: string | null = null
      for (const row of res.items) {
        values[row.key] = row.value
        if (!latest || row.updatedAt > latest) latest = row.updatedAt
      }
      setInitial(values)
      setDraft(values)
      setLastUpdated(latest)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Any CMS key beyond the known defaults still gets an editor group.
  const groups = useMemo(() => {
    if (!initial) return []
    const known = new Set(GROUPS.flatMap((g) => g.keys))
    const extras = Object.keys(initial)
      .filter((k) => !known.has(k))
      .sort()
    const all = [...GROUPS]
    if (extras.length) all.push({ title: 'Other Keys', keys: extras })
    return all
  }, [initial])

  const changedKeys = useMemo(() => {
    if (!initial) return []
    return Object.keys(draft).filter((k) => draft[k] !== initial[k])
  }, [draft, initial])

  async function save() {
    if (!initial || saving || changedKeys.length === 0) return
    setSaving(true)
    try {
      const entries = changedKeys.map((key) => ({ key, value: draft[key] }))
      const res = await apiJson<{ updated: number; message: string }>('/api/admin/content', {
        method: 'PUT',
        body: JSON.stringify({ entries }),
      })
      toast({ title: 'Content saved', description: res.message })
      setInitial({ ...initial, ...Object.fromEntries(entries.map((e) => [e.key, e.value])) })
      await load()
    } catch (e) {
      toast({
        title: 'Save failed',
        description: e instanceof Error ? e.message : 'Unknown error',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Site Content"
        sub="Every text on the public site can be edited here. Changes go live immediately after saving."
        action={
          <Button
            type="button"
            onClick={save}
            disabled={saving || changedKeys.length === 0 || loading}
            className="bg-gold text-pine-950 hover:bg-gold-2 disabled:opacity-50"
          >
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {saving
              ? 'Saving...'
              : changedKeys.length > 0
                ? `Save ${changedKeys.length} change${changedKeys.length === 1 ? '' : 's'}`
                : 'No changes'}
          </Button>
        }
      />

      {lastUpdated ? (
        <p className="mb-6 text-xs text-pine-600">Last updated {formatDateTime(lastUpdated)}</p>
      ) : null}

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonRows rows={8} />
      ) : initial ? (
        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.title} aria-label={group.title} className="border border-line-light bg-white">
              <div className="flex items-center justify-between border-b border-line-light bg-sand/50 px-5 py-3">
                <h2 className="display-tight text-lg text-pine-950">{group.title}</h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pine-500">
                  {group.keys.length} field{group.keys.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="grid gap-5 p-5 md:grid-cols-2">
                {group.keys.map((key) => {
                  const changed = draft[key] !== initial[key]
                  const multiline = MULTILINE.has(key)
                  return (
                    <div key={key} className={multiline ? 'md:col-span-2' : undefined}>
                      <div className="flex items-baseline justify-between gap-2">
                        <Label htmlFor={`field-${key}`} className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">
                          {LABELS[key] ?? key}
                        </Label>
                        {changed ? <span className="text-[10px] font-semibold uppercase tracking-wide text-gold-3">Modified</span> : null}
                      </div>
                      {multiline ? (
                        <Textarea
                          id={`field-${key}`}
                          value={draft[key] ?? ''}
                          onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                          rows={3}
                          className="mt-1.5 border-pine-700/40 bg-cream/50"
                        />
                      ) : (
                        <Input
                          id={`field-${key}`}
                          value={draft[key] ?? ''}
                          onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                          className="mt-1.5 border-pine-700/40 bg-cream/50"
                        />
                      )}
                      <p className="mt-1 font-mono text-[10px] text-pine-500">{key}</p>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  )
}
