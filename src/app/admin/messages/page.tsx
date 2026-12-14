'use client'

// Contact form inbox: unread-first review with highlight, read/unread toggle,
// mailto reply and safe delete.
import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Mail, MailOpen, Trash2 } from 'lucide-react'
import { apiJson, formatDateTime, type MessageRow, type Paged } from '@/lib/admin-client'
import { DetailField, EmptyState, ErrorNote, PageHeader, SkeletonRows } from '@/components/admin/kit'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

const PER_PAGE = 20

export default function AdminMessagesPage() {
  const { toast } = useToast()

  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paged<MessageRow> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selected, setSelected] = useState<MessageRow | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams({ read: filter, page: String(page), perPage: String(PER_PAGE) })
    try {
      const res = await apiJson<Paged<MessageRow>>(`/api/admin/messages?${params.toString()}`)
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [filter, page])

  useEffect(() => {
    void load()
  }, [load])

  function openRow(m: MessageRow) {
    setSelected(m)
    setConfirmDelete(false)
    // Auto-mark as read the first time it is opened (only for unread ones).
    if (!m.read) {
      void toggleRead(m, true, true)
    }
  }

  async function toggleRead(message: MessageRow, read: boolean, silent = false) {
    setBusy(true)
    try {
      const res = await apiJson<{ item: MessageRow; message: string }>(`/api/admin/messages/${message.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ read }),
      })
      if (!silent) toast({ title: read ? 'Marked as read' : 'Marked as unread', description: res.message })
      setSelected(res.item)
      await load()
    } catch (e) {
      toast({
        title: 'Update failed',
        description: e instanceof Error ? e.message : 'Unknown error',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!selected || deleting) return
    setDeleting(true)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/messages/${selected.id}`, { method: 'DELETE' })
      toast({ title: 'Message deleted', description: res.message })
      setConfirmDelete(false)
      setSelected(null)
      if (data && data.items.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        await load()
      }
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

  const pages = data?.pages ?? 1
  const unreadCount = data?.items.filter((m) => !m.read).length ?? 0

  return (
    <div>
      <PageHeader
        title="Messages"
        sub="Enquiries submitted through the public contact form."
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Select
          value={filter}
          onValueChange={(v) => {
            setFilter(v)
            setPage(1)
          }}
        >
          <SelectTrigger className="w-[160px] border-pine-700/40 bg-white" aria-label="Filter messages by read state">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All messages</SelectItem>
            <SelectItem value="false">Unread</SelectItem>
            <SelectItem value="true">Read</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-pine-600">
          {loading ? 'Loading...' : `${data?.total ?? 0} message${(data?.total ?? 0) === 1 ? '' : 's'} · ${unreadCount} unread on this page`}
        </p>
      </div>

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonRows rows={6} />
      ) : data && data.items.length > 0 ? (
        <>
          <ul className="space-y-2">
            {data.items.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => openRow(m)}
                  aria-label={`Open message from ${m.name}`}
                  className={cn(
                    'flex w-full items-start gap-3 border border-line-light bg-white p-4 text-left transition-colors hover:border-gold-2/60',
                    !m.read && 'font-semibold'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      m.read ? 'bg-transparent' : 'animate-pulse-dot bg-gold'
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-sm text-pine-950', !m.read && 'font-semibold')}>
                      {m.name}
                      <span className="ml-2 font-normal text-pine-500">·</span>
                      <span className={cn('ml-2 font-normal text-pine-600', !m.read && 'font-semibold text-pine-800')}>
                        {m.subject || 'No subject'}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-xs font-normal text-pine-600">{m.message}</span>
                  </span>
                  <span className="shrink-0 text-xs font-normal text-pine-500">{formatDateTime(m.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-pine-600">
              Page {data.page} of {pages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
              >
                <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page >= pages || loading}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      ) : !error ? (
        <EmptyState
          title="No messages yet."
          hint={filter !== 'all' ? 'Try a different read filter.' : 'Contact form enquiries will appear here.'}
        />
      ) : null}

      {/* Detail dialog */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto border-line-light bg-white">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="display-tight text-2xl text-pine-950">
                  {selected.subject || 'No subject'}
                </DialogTitle>
                <DialogDescription>Received {formatDateTime(selected.createdAt)}</DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <DetailField label="From">{selected.name}</DetailField>
                <DetailField label="Email">
                  <a href={`mailto:${selected.email}`} className="underline hover:text-gold-3">
                    {selected.email}
                  </a>
                </DetailField>
                <DetailField label="Phone">{selected.phone || '-'}</DetailField>
                <DetailField label="State">{selected.read ? 'Read' : 'Unread'}</DetailField>
              </div>

              <div className="mt-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-pine-500">Message</p>
                <p className="mt-2 whitespace-pre-wrap border border-line-light bg-sand/40 p-4 text-sm leading-relaxed text-pine-900">
                  {selected.message}
                </p>
              </div>

              <DialogFooter className="mt-2 flex flex-wrap items-center gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setConfirmDelete(true)}
                  disabled={busy || deleting}
                  className="border-maroon/40 text-maroon hover:bg-maroon/5 hover:text-maroon"
                >
                  <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void toggleRead(selected, !selected.read)}
                    disabled={busy}
                  >
                    <MailOpen className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    {selected.read ? 'Mark unread' : 'Mark read'}
                  </Button>
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'Your enquiry to Pine Hills INAHS'}`)}`}
                    className="inline-flex h-9 items-center gap-2 bg-pine-800 px-3 text-sm font-medium text-cream transition-colors hover:bg-pine-700"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Reply via email
                  </a>
                </div>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent className="border-line-light bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the enquiry from {selected?.name}. This action cannot be undone.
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
