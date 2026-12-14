'use client'

// Newsletter subscribers: table with delete, live count and client-side CSV export.
import { useCallback, useEffect, useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { apiJson, formatDate, type SubscriberRow } from '@/lib/admin-client'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default function AdminSubscribersPage() {
  const { toast } = useToast()

  const [items, setItems] = useState<SubscriberRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<SubscriberRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: SubscriberRow[]; total: number }>('/api/admin/subscribers')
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

  async function remove() {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/subscribers/${deleteTarget.id}`, {
        method: 'DELETE',
      })
      toast({ title: 'Subscriber removed', description: res.message })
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

  function exportCsv() {
    if (items.length === 0) {
      toast({ title: 'Nothing to export', description: 'There are no subscribers yet.' })
      return
    }
    const rows: string[][] = [
      ['email', 'subscribed_at'],
      ...items.map((s) => [s.email, new Date(s.createdAt).toISOString()]),
    ]
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pinehills-subscribers-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    toast({ title: 'Export ready', description: `${items.length} subscribers exported to CSV.` })
  }

  return (
    <div>
      <PageHeader
        title="Subscribers"
        sub="Everyone signed up for the Pine Hills newsletter."
        action={
          <Button
            type="button"
            onClick={exportCsv}
            disabled={loading || items.length === 0}
            className="bg-pine-800 text-cream hover:bg-pine-700"
          >
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
        }
      />

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      <div className="mb-4">
        <p className="text-xs text-pine-600">
          {loading ? 'Loading...' : `${items.length} subscriber${items.length === 1 ? '' : 's'}`}
        </p>
      </div>

      {loading ? (
        <SkeletonRows rows={6} />
      ) : items.length > 0 ? (
        <div className="overflow-x-auto border border-line-light bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-sand/50 hover:bg-sand/50">
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Subscribed</TableHead>
                <TableHead className="w-16 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium text-pine-950">{s.email}</TableCell>
                  <TableCell className="text-right text-xs text-pine-600">{formatDate(s.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(s)}
                      aria-label={`Remove subscriber ${s.email}`}
                      className="text-maroon hover:bg-maroon/5 hover:text-maroon"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : !error ? (
        <EmptyState title="No subscribers yet." hint="Newsletter signups from the site footer will appear here." />
      ) : null}

      {/* Delete confirmation */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="border-line-light bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove subscriber?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.email} will no longer receive newsletter emails. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                void remove()
              }}
              disabled={deleting}
              className="bg-maroon text-cream hover:bg-maroon/90"
            >
              {deleting ? 'Removing...' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
