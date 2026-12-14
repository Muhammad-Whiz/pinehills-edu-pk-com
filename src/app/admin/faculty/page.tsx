'use client'

// Faculty manager: leadership and staff cards with create/edit dialog and safe delete.
import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { apiJson, type FacultyRow } from '@/lib/admin-client'
import { EmptyState, ErrorNote, PageHeader, SkeletonRows } from '@/components/admin/kit'
import { useToast } from '@/hooks/use-toast'
import { Badge } from '@/components/ui/badge'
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

interface FacultyForm {
  name: string
  role: string
  title: string
  department: string
  bio: string
  photo: string
  initials: string
  order: string
  isLeader: boolean
  published: boolean
}

const EMPTY_FORM: FacultyForm = {
  name: '',
  role: '',
  title: '',
  department: '',
  bio: '',
  photo: '',
  initials: '',
  order: '0',
  isLeader: false,
  published: true,
}

function toForm(f: FacultyRow): FacultyForm {
  return {
    name: f.name,
    role: f.role,
    title: f.title ?? '',
    department: f.department ?? '',
    bio: f.bio ?? '',
    photo: f.photo ?? '',
    initials: f.initials ?? '',
    order: String(f.order),
    isLeader: f.isLeader,
    published: f.published,
  }
}

function toPayload(f: FacultyForm) {
  return {
    name: f.name.trim(),
    role: f.role.trim(),
    title: f.title.trim() || null,
    department: f.department.trim() || null,
    bio: f.bio.trim() || null,
    photo: f.photo.trim() || null,
    initials: f.initials.trim() || null,
    order: Number(f.order.trim() || '0'),
    isLeader: f.isLeader,
    published: f.published,
  }
}

export default function AdminFacultyPage() {
  const { toast } = useToast()

  const [items, setItems] = useState<FacultyRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editor, setEditor] = useState<'new' | FacultyRow | null>(null)
  const [form, setForm] = useState<FacultyForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FacultyRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: FacultyRow[] }>('/api/admin/faculty')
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

  function openEdit(f: FacultyRow) {
    setForm(toForm(f))
    setEditor(f)
  }

  async function save() {
    if (editor === null || saving) return
    setSaving(true)
    try {
      const payload = JSON.stringify(toPayload(form))
      const res =
        editor === 'new'
          ? await apiJson<{ message: string }>('/api/admin/faculty', { method: 'POST', body: payload })
          : await apiJson<{ message: string }>(`/api/admin/faculty/${editor.id}`, { method: 'PATCH', body: payload })
      toast({ title: editor === 'new' ? 'Faculty member created' : 'Faculty member updated', description: res.message })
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

  async function remove() {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/faculty/${deleteTarget.id}`, { method: 'DELETE' })
      toast({ title: 'Faculty member deleted', description: res.message })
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
        title="Faculty"
        sub="Leadership and teaching staff shown on the public faculty page."
        action={
          <Button type="button" onClick={openNew} className="bg-gold text-pine-950 hover:bg-gold-2">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New member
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
                <TableHead>Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Title</TableHead>
                <TableHead>Leader</TableHead>
                <TableHead className="hidden text-center sm:table-cell">Published</TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-mono text-xs text-pine-600">{f.order}</TableCell>
                  <TableCell>
                    {f.photo ? (
                      <Image
                        src={f.photo}
                        alt={`Photo of ${f.name}`}
                        width={40}
                        height={40}
                        sizes="40px"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-700 text-[11px] font-semibold text-cream">
                        {f.initials || f.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-pine-950">{f.name}</span>
                    {!f.published ? (
                      <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide text-pine-500">Hidden</span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-pine-700">{f.role}</TableCell>
                  <TableCell className="hidden text-pine-700 md:table-cell">{f.title || '-'}</TableCell>
                  <TableCell>
                    {f.isLeader ? (
                      <Badge className="border-gold/60 bg-gold/10 text-gold-3 hover:bg-gold/10">Leader</Badge>
                    ) : (
                      <span className="text-xs text-pine-500">-</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden text-center sm:table-cell">
                    {f.published ? (
                      <span className="text-xs font-semibold text-pine-600">Yes</span>
                    ) : (
                      <span className="text-xs text-pine-500">No</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(f)}
                        aria-label={`Edit ${f.name}`}
                        className="text-pine-700 hover:text-gold-3"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(f)}
                        aria-label={`Delete ${f.name}`}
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
        <EmptyState title="No faculty members yet." hint="Add the principal and teaching staff to populate the faculty page." />
      ) : null}

      {/* Create / edit dialog */}
      <Dialog open={editing} onOpenChange={(open) => !open && setEditor(null)}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto border-line-light bg-white">
          <DialogHeader>
            <DialogTitle className="display-tight text-2xl text-pine-950">
              {editor === 'new' ? 'New faculty member' : 'Edit faculty member'}
            </DialogTitle>
            <DialogDescription>Name and role are required. Photo accepts a public image path.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="fac-name" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Name *</Label>
              <Input
                id="fac-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Prof. Dr. Full Name"
              />
            </div>
            <div>
              <Label htmlFor="fac-role" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Role *</Label>
              <Input
                id="fac-role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Principal"
              />
            </div>
            <div>
              <Label htmlFor="fac-title" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Title</Label>
              <Input
                id="fac-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="RN, BSN, MSN"
              />
            </div>
            <div>
              <Label htmlFor="fac-department" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Department</Label>
              <Input
                id="fac-department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Nursing"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="fac-bio" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Bio</Label>
              <Textarea
                id="fac-bio"
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={3}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Short professional biography."
              />
            </div>
            <div>
              <Label htmlFor="fac-photo" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Photo path</Label>
              <Input
                id="fac-photo"
                value={form.photo}
                onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50 font-mono text-sm"
                placeholder="/real-assets/faculty/principal.jpg"
              />
            </div>
            <div>
              <Label htmlFor="fac-initials" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Initials (fallback)</Label>
              <Input
                id="fac-initials"
                value={form.initials}
                onChange={(e) => setForm((f) => ({ ...f, initials: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="MA"
                maxLength={3}
              />
            </div>
            <div>
              <Label htmlFor="fac-order" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Display order</Label>
              <Input
                id="fac-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
              />
            </div>
            <div className="flex flex-col justify-end gap-3 pb-1">
              <div className="flex items-center gap-3">
                <Switch
                  id="fac-leader"
                  checked={form.isLeader}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, isLeader: v }))}
                />
                <Label htmlFor="fac-leader" className="text-sm text-pine-800">
                  Leadership team
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="fac-published"
                  checked={form.published}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))}
                />
                <Label htmlFor="fac-published" className="text-sm text-pine-800">
                  Published on site
                </Label>
              </div>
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
              {saving ? 'Saving...' : editor === 'new' ? 'Create member' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="border-line-light bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete faculty member "{deleteTarget?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              They will be removed from the public faculty page. This action cannot be undone.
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
