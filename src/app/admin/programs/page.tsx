'use client'

// Programs manager: table with inline publish toggles, create/edit dialog and safe delete.
import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { apiJson, formatMoney, type ProgramRow } from '@/lib/admin-client'
import { EmptyState, ErrorNote, PageHeader, SkeletonRows } from '@/components/admin/kit'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'

const DEPARTMENTS = ['Nursing', 'Allied Health Sciences', 'Diplomas'] as const

interface ProgramForm {
  slug: string
  title: string
  department: string
  level: string
  duration: string
  eligibility: string
  ageLimit: string
  intakes: string
  feeTotal: string
  feeNote: string
  description: string
  careers: string
  image: string
  order: string
  published: boolean
}

const EMPTY_FORM: ProgramForm = {
  slug: '',
  title: '',
  department: 'Nursing',
  level: '',
  duration: '',
  eligibility: '',
  ageLimit: '',
  intakes: '',
  feeTotal: '',
  feeNote: '',
  description: '',
  careers: '',
  image: '',
  order: '0',
  published: true,
}

function toForm(p: ProgramRow): ProgramForm {
  return {
    slug: p.slug,
    title: p.title,
    department: DEPARTMENTS.includes(p.department as (typeof DEPARTMENTS)[number]) ? p.department : 'Nursing',
    level: p.level,
    duration: p.duration,
    eligibility: p.eligibility,
    ageLimit: p.ageLimit ?? '',
    intakes: p.intakes ?? '',
    feeTotal: p.feeTotal === null ? '' : String(p.feeTotal),
    feeNote: p.feeNote ?? '',
    description: p.description,
    careers: p.careers ?? '',
    image: p.image,
    order: String(p.order),
    published: p.published,
  }
}

function toPayload(f: ProgramForm) {
  const fee = f.feeTotal.trim()
  return {
    slug: f.slug.trim(),
    title: f.title.trim(),
    department: f.department,
    level: f.level.trim(),
    duration: f.duration.trim(),
    eligibility: f.eligibility.trim(),
    ageLimit: f.ageLimit.trim() || null,
    intakes: f.intakes.trim() || null,
    feeTotal: fee === '' ? null : Number(fee),
    feeNote: f.feeNote.trim() || null,
    description: f.description.trim(),
    careers: f.careers.trim() || null,
    image: f.image.trim(),
    order: Number(f.order.trim() || '0'),
    published: f.published,
  }
}

export default function AdminProgramsPage() {
  const { toast } = useToast()

  const [items, setItems] = useState<ProgramRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editor, setEditor] = useState<'new' | ProgramRow | null>(null)
  const [form, setForm] = useState<ProgramForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<ProgramRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: ProgramRow[] }>('/api/admin/programs')
      setItems(res.items)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function openNew() {
    setForm(EMPTY_FORM)
    setEditor('new')
  }

  function openEdit(p: ProgramRow) {
    setForm(toForm(p))
    setEditor(p)
  }

  async function save() {
    if (editor === null || saving) return
    setSaving(true)
    try {
      const payload = JSON.stringify(toPayload(form))
      const res =
        editor === 'new'
          ? await apiJson<{ message: string }>('/api/admin/programs', { method: 'POST', body: payload })
          : await apiJson<{ message: string }>(`/api/admin/programs/${editor.id}`, { method: 'PATCH', body: payload })
      toast({ title: editor === 'new' ? 'Program created' : 'Program updated', description: res.message })
      setEditor(null)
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

  async function togglePublished(p: ProgramRow, published: boolean) {
    setBusyId(p.id)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/programs/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published }),
      })
      toast({ title: published ? 'Program published' : 'Program unpublished', description: res.message })
      await load()
    } catch (e) {
      toast({
        title: 'Update failed',
        description: e instanceof Error ? e.message : 'Unknown error',
        variant: 'destructive',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function remove() {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/programs/${deleteTarget.id}`, { method: 'DELETE' })
      toast({ title: 'Program deleted', description: res.message })
      setDeleteTarget(null)
      await load()
    } catch (e) {
      toast({
        title: 'Delete failed',
        description: e instanceof Error ? e.message : 'Unknown error',
        variant: 'destructive',
      })
    } finally {
      setDeleting(false)
    }
  }

  const editing = editor !== null

  return (
    <div>
      <PageHeader
        title="Programs"
        sub="Degrees, diplomas and their public listing details shown on the academics pages."
        action={
          <Button type="button" onClick={openNew} className="bg-gold text-pine-950 hover:bg-gold-2">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New program
          </Button>
        }
      />

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonRows rows={6} />
      ) : items.length > 0 ? (
        <div className="overflow-x-auto border border-line-light bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-sand/50 hover:bg-sand/50">
                <TableHead className="w-16">Order</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="hidden md:table-cell">Level</TableHead>
                <TableHead className="hidden lg:table-cell">Duration</TableHead>
                <TableHead className="hidden sm:table-cell">Fee</TableHead>
                <TableHead className="text-center">Published</TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs text-pine-600">{p.order}</TableCell>
                  <TableCell>
                    <span className="font-medium text-pine-950">{p.title}</span>
                    <span className="block font-mono text-[11px] text-pine-500">{p.slug}</span>
                  </TableCell>
                  <TableCell className="text-pine-700">{p.department}</TableCell>
                  <TableCell className="hidden text-pine-700 md:table-cell">{p.level}</TableCell>
                  <TableCell className="hidden text-pine-700 lg:table-cell">{p.duration}</TableCell>
                  <TableCell className="hidden text-pine-800 sm:table-cell">{formatMoney(p.feeTotal)}</TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={p.published}
                      disabled={busyId === p.id}
                      onCheckedChange={(v) => void togglePublished(p, v)}
                      aria-label={`Toggle published for ${p.title}`}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.title}`}
                        className="text-pine-700 hover:text-gold-3"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(p)}
                        aria-label={`Delete ${p.title}`}
                        className="text-maroon hover:bg-maroon/5 hover:text-maroon"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : !error ? (
        <EmptyState title="No programs yet." hint="Create the first program to populate the academics pages." />
      ) : null}

      {/* Create / edit dialog */}
      <Dialog open={editing} onOpenChange={(open) => !open && setEditor(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-line-light bg-white">
          <DialogHeader>
            <DialogTitle className="display-tight text-2xl text-pine-950">
              {editor === 'new' ? 'New program' : 'Edit program'}
            </DialogTitle>
            <DialogDescription>
              Slug and title are required. The slug is the public URL segment.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="prog-title" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Title *</Label>
              <Input
                id="prog-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="BS Nursing (4 Years)"
              />
            </div>
            <div>
              <Label htmlFor="prog-slug" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Slug *</Label>
              <Input
                id="prog-slug"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50 font-mono text-sm"
                placeholder="bs-nursing"
              />
            </div>
            <div>
              <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Department *</Label>
              <Select value={form.department} onValueChange={(v) => setForm((f) => ({ ...f, department: v }))}>
                <SelectTrigger className="mt-1.5 border-pine-700/40 bg-cream/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="prog-level" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Level *</Label>
              <Input
                id="prog-level"
                value={form.level}
                onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="BS / Degree"
              />
            </div>
            <div>
              <Label htmlFor="prog-duration" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Duration *</Label>
              <Input
                id="prog-duration"
                value={form.duration}
                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="4 Years · 8 Semesters"
              />
            </div>
            <div>
              <Label htmlFor="prog-fee" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Total fee (Rs)</Label>
              <Input
                id="prog-fee"
                type="number"
                value={form.feeTotal}
                onChange={(e) => setForm((f) => ({ ...f, feeTotal: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Leave empty for on-request"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="prog-eligibility" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Eligibility *</Label>
              <Textarea
                id="prog-eligibility"
                value={form.eligibility}
                onChange={(e) => setForm((f) => ({ ...f, eligibility: e.target.value }))}
                rows={2}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="FSc Pre-Medical with minimum 50% marks"
              />
            </div>
            <div>
              <Label htmlFor="prog-age" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Age limit</Label>
              <Input
                id="prog-age"
                value={form.ageLimit}
                onChange={(e) => setForm((f) => ({ ...f, ageLimit: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="e.g. 17 to 25 years"
              />
            </div>
            <div>
              <Label htmlFor="prog-intakes" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Intakes</Label>
              <Input
                id="prog-intakes"
                value={form.intakes}
                onChange={(e) => setForm((f) => ({ ...f, intakes: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Fall · Spring"
              />
            </div>
            <div>
              <Label htmlFor="prog-feenote" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Fee note</Label>
              <Input
                id="prog-feenote"
                value={form.feeNote}
                onChange={(e) => setForm((f) => ({ ...f, feeNote: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Per semester, including admission charges"
              />
            </div>
            <div>
              <Label htmlFor="prog-image" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Image path</Label>
              <Input
                id="prog-image"
                value={form.image}
                onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50 font-mono text-sm"
                placeholder="/real-assets/programs/bs-nursing.jpg"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="prog-description" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Description *</Label>
              <Textarea
                id="prog-description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={4}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="What the program covers and who it is for."
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="prog-careers" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Careers</Label>
              <Textarea
                id="prog-careers"
                value={form.careers}
                onChange={(e) => setForm((f) => ({ ...f, careers: e.target.value }))}
                rows={2}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Where graduates work after this program."
              />
            </div>
            <div>
              <Label htmlFor="prog-order" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Display order</Label>
              <Input
                id="prog-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
              />
            </div>
            <div className="flex items-end gap-3 pb-1">
              <Switch
                id="prog-published"
                checked={form.published}
                onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))}
              />
              <Label htmlFor="prog-published" className="text-sm text-pine-800">
                Published on site
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditor(null)} disabled={saving}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={save}
              disabled={saving}
              className="bg-pine-800 text-cream hover:bg-pine-700"
            >
              {saving ? 'Saving...' : editor === 'new' ? 'Create program' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="border-line-light bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete program "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              The program will disappear from the academics pages. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                void remove()
              }}
              disabled={deleting}
              className="bg-maroon text-cream hover:bg-maroon/90"
            >
              {deleting ? 'Deleting...' : 'Delete permanently'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
