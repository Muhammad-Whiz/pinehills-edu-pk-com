'use client'

// News manager: posts table with inline publish toggles and a create/edit
// dialog that auto-generates the slug from the title (manual override allowed).
import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { apiJson, formatDate, slugify, type NewsRow } from '@/lib/admin-client'
import { MediaPicker, MediaPreview } from '@/components/admin/media-picker'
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

const CATEGORIES = ['Campus Life', 'Clinical Education', 'Education', 'Nursing', 'Announcement'] as const

interface NewsForm {
  title: string
  slug: string
  category: string
  excerpt: string
  body: string
  readMins: string
  image: string
  author: string
  date: string
  published: boolean
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

const EMPTY_FORM: NewsForm = {
  title: '',
  slug: '',
  category: 'Campus Life',
  excerpt: '',
  body: '',
  readMins: '2',
  image: '',
  author: 'Pine Hills Editorial',
  date: today(),
  published: true,
}

function toForm(n: NewsRow): NewsForm {
  return {
    title: n.title,
    slug: n.slug,
    category: CATEGORIES.includes(n.category as (typeof CATEGORIES)[number]) ? n.category : 'Campus Life',
    excerpt: n.excerpt,
    body: n.body,
    readMins: String(n.readMins),
    image: n.image ?? '',
    author: n.author,
    date: n.date.slice(0, 10),
    published: n.published,
  }
}

function toPayload(f: NewsForm) {
  return {
    title: f.title.trim(),
    slug: f.slug.trim(),
    category: f.category,
    excerpt: f.excerpt.trim(),
    body: f.body.trim(),
    readMins: Number(f.readMins.trim() || '2'),
    image: f.image.trim() || null,
    author: f.author.trim() || 'Pine Hills Editorial',
    date: f.date,
    published: f.published,
  }
}

export default function AdminNewsPage() {
  const { toast } = useToast()

  const [items, setItems] = useState<NewsRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editor, setEditor] = useState<'new' | NewsRow | null>(null)
  const [form, setForm] = useState<NewsForm>(EMPTY_FORM)
  const [slugTouched, setSlugTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<NewsRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: NewsRow[] }>('/api/admin/news')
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
    setSlugTouched(false)
    setEditor('new')
  }

  function openEdit(n: NewsRow) {
    setForm(toForm(n))
    setSlugTouched(true)
    setEditor(n)
  }

  function setTitle(value: string) {
    setForm((f) => ({
      ...f,
      title: value,
      slug: slugTouched ? f.slug : slugify(value),
    }))
  }

  async function save() {
    if (editor === null || saving) return
    setSaving(true)
    try {
      const payload = JSON.stringify(toPayload(form))
      const res =
        editor === 'new'
          ? await apiJson<{ message: string }>('/api/admin/news', { method: 'POST', body: payload })
          : await apiJson<{ message: string }>(`/api/admin/news/${editor.id}`, { method: 'PATCH', body: payload })
      toast({ title: editor === 'new' ? 'Post created' : 'Post updated', description: res.message })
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

  async function togglePublished(n: NewsRow, published: boolean) {
    setBusyId(n.id)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/news/${n.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published }),
      })
      toast({ title: published ? 'Post published' : 'Post unpublished', description: res.message })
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
      const res = await apiJson<{ message: string }>(`/api/admin/news/${deleteTarget.id}`, { method: 'DELETE' })
      toast({ title: 'Post deleted', description: res.message })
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
        title="News"
        sub="Campus stories, announcements and clinical education updates."
        action={
          <Button type="button" onClick={openNew} className="bg-gold text-pine-950 hover:bg-gold-2">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New post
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
                <TableHead>Date</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="hidden sm:table-cell">Category</TableHead>
                <TableHead className="hidden font-mono text-xs md:table-cell">Slug</TableHead>
                <TableHead className="text-center">Published</TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((n) => (
                <TableRow key={n.id}>
                  <TableCell className="whitespace-nowrap text-xs text-pine-600">{formatDate(n.date)}</TableCell>
                  <TableCell>
                    <span className="font-medium text-pine-950">{n.title}</span>
                    <span className="block text-[11px] text-pine-500">{n.readMins} min read · by {n.author}</span>
                  </TableCell>
                  <TableCell className="hidden text-pine-700 sm:table-cell">{n.category}</TableCell>
                  <TableCell className="hidden font-mono text-[11px] text-pine-500 md:table-cell">{n.slug}</TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={n.published}
                      disabled={busyId === n.id}
                      onCheckedChange={(v) => void togglePublished(n, v)}
                      aria-label={`Toggle published for ${n.title}`}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(n)}
                        aria-label={`Edit ${n.title}`}
                        className="text-pine-700 hover:text-gold-3"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(n)}
                        aria-label={`Delete ${n.title}`}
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
        <EmptyState title="No news posts yet." hint="Publish the first campus story to fill the news page." />
      ) : null}

      {/* Create / edit dialog */}
      <Dialog open={editing} onOpenChange={(open) => !open && setEditor(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-line-light bg-white">
          <DialogHeader>
            <DialogTitle className="display-tight text-2xl text-pine-950">
              {editor === 'new' ? 'New news post' : 'Edit news post'}
            </DialogTitle>
            <DialogDescription>
              The slug is generated from the title; edit it manually if needed (kebab-case).
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="news-title" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Title *</Label>
              <Input
                id="news-title"
                value={form.title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Capping ceremony welcomes the Class of 2026"
              />
            </div>
            <div>
              <Label htmlFor="news-slug" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Slug *</Label>
              <Input
                id="news-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setForm((f) => ({ ...f, slug: slugify(e.target.value) }))
                }}
                className="mt-1.5 border-pine-700/40 bg-cream/50 font-mono text-sm"
                placeholder="capping-ceremony-2026"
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
              <Label htmlFor="news-excerpt" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Excerpt *</Label>
              <Textarea
                id="news-excerpt"
                value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                rows={2}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="One or two sentences summarizing the story."
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="news-body" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Body *</Label>
              <Textarea
                id="news-body"
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                rows={10}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
                placeholder="Full article text."
              />
            </div>
            <div>
              <Label htmlFor="news-readmins" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Read minutes</Label>
              <Input
                id="news-readmins"
                type="number"
                value={form.readMins}
                onChange={(e) => setForm((f) => ({ ...f, readMins: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
              />
            </div>
            <div>
              <Label htmlFor="news-date" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Date *</Label>
              <Input
                id="news-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="news-image" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Image path</Label>
              <div className="mt-1.5 flex items-stretch gap-3">
                <div className="min-w-0 flex-1">
                  <Input
                    id="news-image"
                    value={form.image}
                    onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                    className="border-pine-700/40 bg-cream/50 font-mono text-sm"
                    placeholder="/real-assets/news/capping-2026.jpg"
                  />
                  <MediaPicker id="news-image" value={form.image} onChange={(path) => setForm((f) => ({ ...f, image: path }))} />
                </div>
                <MediaPreview value={form.image} className="h-20 w-32 shrink-0" />
              </div>
            </div>
            <div>
              <Label htmlFor="news-author" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700">Author</Label>
              <Input
                id="news-author"
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                className="mt-1.5 border-pine-700/40 bg-cream/50"
              />
            </div>
            <div className="flex items-end gap-3 pb-1 sm:col-span-2">
              <Switch
                id="news-published"
                checked={form.published}
                onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))}
              />
              <Label htmlFor="news-published" className="text-sm text-pine-800">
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
              {saving ? 'Saving...' : editor === 'new' ? 'Create post' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="border-line-light bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete post "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              The article will disappear from the public news page. This action cannot be undone.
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
