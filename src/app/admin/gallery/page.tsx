'use client'

// Gallery manager: image card grid with create/edit dialog and safe delete.
import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { apiJson, type GalleryRow } from '@/lib/admin-client'
import { MediaPicker, MediaPreview } from '@/components/admin/media-picker'
import { EmptyState, ErrorNote, PageHeader, SkeletonCards } from '@/components/admin/kit'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const CATEGORIES = ['Campus', 'Facilities', 'Student Life', 'Events', 'Clinical'] as const

interface GalleryForm {
  title: string
  category: string
  image: string
  order: string
}

const EMPTY_FORM: GalleryForm = {
  title: '',
  category: 'Campus',
  image: '',
  order: '0',
}

function toForm(g: GalleryRow): GalleryForm {
  return {
    title: g.title,
    category: CATEGORIES.includes(g.category as (typeof CATEGORIES)[number]) ? g.category : 'Campus',
    image: g.image,
    order: String(g.order),
  }
}

function toPayload(f: GalleryForm) {
  return {
    title: f.title.trim(),
    category: f.category,
    image: f.image.trim(),
    order: Number(f.order.trim() || '0'),
  }
}

export default function AdminGalleryPage() {
  const { toast } = useToast()

  const [items, setItems] = useState<GalleryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editor, setEditor] = useState<'new' | GalleryRow | null>(null)
  const [form, setForm] = useState<GalleryForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<GalleryRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [reordering, setReordering] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: GalleryRow[] }>('/api/admin/gallery')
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

  function openEdit(g: GalleryRow) {
    setForm(toForm(g))
    setEditor(g)
  }

  async function save() {
    if (editor === null || saving) return
    setSaving(true)
    try {
      const payload = JSON.stringify(toPayload(form))
      const res =
        editor === 'new'
          ? await apiJson<{ message: string }>('/api/admin/gallery', { method: 'POST', body: payload })
          : await apiJson<{ message: string }>(`/api/admin/gallery/${editor.id}`, { method: 'PATCH', body: payload })
      toast({ title: editor === 'new' ? 'Gallery item created' : 'Gallery item updated', description: res.message })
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
      const res = await apiJson<{ message: string }>(`/api/admin/gallery/${deleteTarget.id}`, { method: 'DELETE' })
      toast({ title: 'Gallery item deleted', description: res.message })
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

  // Move the item at `index` one slot up (dir -1) or down (dir +1) in the
  // server-sorted list. Equal order values (ties) are resolved by rewriting
  // the whole list to sequential positions so the visual order always sticks.
  async function move(index: number, dir: -1 | 1) {
    if (reordering) return
    const j = index + dir
    if (j < 0 || j >= items.length) return
    setReordering(true)
    try {
      const a = items[index]
      const b = items[j]
      if (a.order !== b.order) {
        await Promise.all([
          apiJson<{ message: string }>(`/api/admin/gallery/${a.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ order: b.order }),
          }),
          apiJson<{ message: string }>(`/api/admin/gallery/${b.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ order: a.order }),
          }),
        ])
      } else {
        const arr = [...items]
        ;[arr[index], arr[j]] = [arr[j], arr[index]]
        await Promise.all(
          arr.map((it, i) =>
            apiJson<{ message: string }>(`/api/admin/gallery/${it.id}`, {
              method: 'PATCH',
              body: JSON.stringify({ order: i }),
            }),
          ),
        )
      }
      await load()
    } catch (e) {
      toast({
        title: 'Reorder failed',
        description: e instanceof Error ? e.message : 'Unknown error',
        variant: 'destructive',
      })
    } finally {
      setReordering(false)
    }
  }

  const editing = editor !== null

  return (
    <div>
      <PageHeader
        title="Gallery"
        sub="Campus photos shown in the public gallery grid."
        action={
          <Button type="button" onClick={openNew} className="bg-gold text-pine-950 hover:bg-gold-2">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New item
          </Button>
        }
      />

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonCards cards={6} />
      ) : items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((g, index) => (
            <article key={g.id} className="group overflow-hidden border border-line-light bg-white">
              <div className="relative aspect-[3/2] bg-sand/60">
                <Image
                  src={g.image}
                  alt={g.title}
                  width={600}
                  height={400}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2">
                  <Badge className="border-pine-700/50 bg-pine-950/80 text-cream hover:bg-pine-950/80">{g.category}</Badge>
                </span>
                <span className="absolute right-2 top-2 flex flex-col gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={reordering || index === 0}
                    onClick={() => void move(index, -1)}
                    aria-label={`Move ${g.title} earlier`}
                    className="h-7 w-7 bg-pine-950/70 p-0 text-cream hover:bg-pine-950 hover:text-gold disabled:opacity-40"
                  >
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={reordering || index === items.length - 1}
                    onClick={() => void move(index, 1)}
                    aria-label={`Move ${g.title} later`}
                    className="h-7 w-7 bg-pine-950/70 p-0 text-cream hover:bg-pine-950 hover:text-gold disabled:opacity-40"
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-pine-950">{g.title}</p>
                  <p className="mt-1 font-mono text-[11px] text-pine-500">
                    order {g.order} · {g.image}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(g)}
                    aria-label={`Edit ${g.title}`}
                    className="text-pine-700 hover:text-gold-3"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(g)}
                    aria-label={`Delete ${g.title}`}
                    className="text-maroon hover:bg-maroon/5 hover:text-maroon"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : !error ? (
        <EmptyState title="No gallery items yet." hint="Add campus photos with their public image paths." />
      ) : null}

      {/* Create / edit dialog */}
      <Dialog open={editing} onOpenChange={(open) => !open && setEditor(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto border-line-light bg-white">
          <DialogHeader>
            <DialogTitle className="display-tight text-2xl text-pine-950">
              {editor === 'new' ? 'New gallery item' : 'Edit gallery item'}
            </DialogTitle>
            <DialogDescription>Title, category and image path are required.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div>
              <Label htmlFor="gal-title" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Title *</Label>
              <Input
                id="gal-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Capping ceremony 2026"
              />
            </div>
            <div>
              <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Category *</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger className="mt-1.5 border-pine-700/40 bg-cream/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="gal-image" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Image path *</Label>
              <div className="mt-1.5 flex items-stretch gap-3">
                <div className="min-w-0 flex-1">
                  <Input
                    id="gal-image"
                    value={form.image}
                    onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                    className="border-pine-700/40 bg-cream/50 font-mono text-sm"
                    placeholder="/real-assets/gallery/capping-2026.jpg"
                  />
                  <MediaPicker id="gal-image" value={form.image} onChange={(path) => setForm((f) => ({ ...f, image: path }))} />
                </div>
                <MediaPreview value={form.image} className="h-20 w-32 shrink-0" />
              </div>
            </div>
            <div>
              <Label htmlFor="gal-order" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Display order</Label>
              <Input
                id="gal-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
              />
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
              {saving ? 'Saving...' : editor === 'new' ? 'Create item' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="border-line-light bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete gallery item "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              The photo will disappear from the public gallery. This action cannot be undone.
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
