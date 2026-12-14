'use client'

// Applications inbox: status filter, debounced search, paginated table and a
// full-detail review dialog with status/remarks editing and safe delete.
import { useCallback, useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Search,
  Trash2,
} from 'lucide-react'
import {
  apiJson,
  formatDateTime,
  isAppStatus,
  APP_STATUSES,
  type AppStatus,
  type ApplicationRow,
  type Paged,
} from '@/lib/admin-client'
import {
  DetailField,
  EmptyState,
  ErrorNote,
  PageHeader,
  SkeletonRows,
  StatusBadge,
} from '@/components/admin/kit'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'

const PER_PAGE = 20

export default function AdminApplicationsPage() {
  const { toast } = useToast()

  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchInput, setSearchInput] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  const [data, setData] = useState<Paged<ApplicationRow> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Detail dialog state
  const [selected, setSelected] = useState<ApplicationRow | null>(null)
  const [draftStatus, setDraftStatus] = useState<AppStatus>('NEW')
  const [draftRemarks, setDraftRemarks] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Debounce the search box (400ms) before it drives the query.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams({ status: statusFilter, page: String(page), perPage: String(PER_PAGE) })
    if (q) params.set('q', q)
    try {
      const res = await apiJson<Paged<ApplicationRow>>(`/api/admin/applications?${params.toString()}`)
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, q, page])

  useEffect(() => {
    void load()
  }, [load])

  function openRow(app: ApplicationRow) {
    setSelected(app)
    setDraftStatus(isAppStatus(app.status) ? app.status : 'NEW')
    setDraftRemarks(app.remarks ?? '')
    setConfirmDelete(false)
  }

  async function save() {
    if (!selected || saving) return
    setSaving(true)
    try {
      const res = await apiJson<{ item: ApplicationRow; message: string }>(
        `/api/admin/applications/${selected.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: draftStatus, remarks: draftRemarks.trim() ? draftRemarks.trim() : null }),
        }
      )
      toast({ title: 'Application updated', description: res.message })
      setSelected(null)
      await load()
    } catch (e) {
      toast({
        title: 'Update failed',
        description: e instanceof Error ? e.message : 'Unknown error',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!selected || deleting) return
    setDeleting(true)
    try {
      const res = await apiJson<{ message: string }>(`/api/admin/applications/${selected.id}`, { method: 'DELETE' })
      toast({ title: 'Application deleted', description: res.message })
      setConfirmDelete(false)
      setSelected(null)
      // If the current page just emptied, step back one page.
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
  const total = data?.total ?? 0

  return (
    <div>
      <PageHeader
        title="Applications"
        sub="Admission submissions from the public apply form. Review, annotate and decide."
      />

      {/* Filter bar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[180px] border-pine-700/40 bg-white" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {APP_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pine-500" aria-hidden="true" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, ref or CNIC"
              aria-label="Search applications"
              className="h-9 border-pine-700/40 bg-white pl-9"
            />
          </div>
        </div>
        <p className="text-xs text-pine-600">
          {loading ? 'Loading...' : `${total} application${total === 1 ? '' : 's'}`}
        </p>
      </div>

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonRows rows={6} />
      ) : data && data.items.length > 0 ? (
        <>
          <div className="overflow-x-auto border border-line-light bg-white">
            <Table>
              <TableHeader>
                <TableRow className="bg-sand/50 hover:bg-sand/50">
                  <TableHead>Ref</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Program</TableHead>
                  <TableHead className="hidden lg:table-cell">Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((app) => (
                  <TableRow
                    key={app.id}
                    onClick={() => openRow(app)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        openRow(app)
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open application ${app.ref}`}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <TableCell className="font-mono text-xs text-pine-700">{app.ref}</TableCell>
                    <TableCell className="font-medium text-pine-950">{app.fullName}</TableCell>
                    <TableCell className="hidden text-pine-700 md:table-cell">{app.program}</TableCell>
                    <TableCell className="hidden text-pine-700 lg:table-cell">{app.phone}</TableCell>
                    <TableCell>
                      <StatusBadge status={app.status} />
                    </TableCell>
                    <TableCell className="hidden text-right text-xs text-pine-600 sm:table-cell">
                      {formatDateTime(app.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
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
          title="No applications yet."
          hint={q || statusFilter !== 'ALL' ? 'Try a different search or status filter.' : 'New submissions will appear here.'}
        />
      ) : null}

      {/* Detail dialog */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-line-light bg-white">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="display-tight text-2xl text-pine-950">
                  Application {selected.ref}
                </DialogTitle>
                <DialogDescription>
                  Submitted {formatDateTime(selected.createdAt)} · Last updated {formatDateTime(selected.updatedAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <DetailField label="Full name">{selected.fullName}</DetailField>
                <DetailField label="Email">
                  <a href={`mailto:${selected.email}`} className="underline hover:text-gold-3">
                    {selected.email}
                  </a>
                </DetailField>
                <DetailField label="Phone">{selected.phone}</DetailField>
                <DetailField label="Gender">{selected.gender}</DetailField>
                <DetailField label="Date of birth">{selected.dob || '-'}</DetailField>
                <DetailField label="CNIC">{selected.cnic}</DetailField>
                <DetailField label="Program">{selected.program}</DetailField>
                <DetailField label="City">{selected.city || '-'}</DetailField>
                <DetailField label="Guardian name">{selected.guardianName}</DetailField>
                <DetailField label="Guardian phone">{selected.guardianPhone || '-'}</DetailField>
                <DetailField label="Previous school">{selected.prevSchool}</DetailField>
                <DetailField label="Previous qualification">{selected.prevQualification}</DetailField>
                <DetailField label="Previous marks">{selected.prevMarks}</DetailField>
                <div className="sm:col-span-2">
                  <DetailField label="Address">{selected.address}</DetailField>
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t border-line-light pt-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="detail-status" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pine-600">
                      Status
                    </Label>
                    <Select value={draftStatus} onValueChange={(v) => setDraftStatus(v as AppStatus)}>
                      <SelectTrigger id="detail-status" className="mt-1.5 border-pine-700/40 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {APP_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(`Your Pine Hills INAHS application ${selected.ref}`)}`}
                      className="inline-flex h-9 items-center gap-2 border border-pine-700/40 bg-white px-3 text-sm text-pine-800 transition-colors hover:border-gold-2/60 hover:text-gold-3"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Email applicant
                    </a>
                  </div>
                </div>
                <div>
                  <Label htmlFor="detail-remarks" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pine-600">
                    Internal remarks
                  </Label>
                  <Textarea
                    id="detail-remarks"
                    value={draftRemarks}
                    onChange={(e) => setDraftRemarks(e.target.value)}
                    rows={3}
                    placeholder="Reviewer notes (not visible to the applicant)"
                    className="mt-1.5 border-pine-700/40 bg-white"
                  />
                </div>
              </div>

              <DialogFooter className="mt-2 flex flex-wrap items-center gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setConfirmDelete(true)}
                  disabled={deleting || saving}
                  className="border-maroon/40 text-maroon hover:bg-maroon/5 hover:text-maroon"
                >
                  <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setSelected(null)} disabled={saving}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="bg-pine-800 text-cream hover:bg-pine-700"
                  >
                    {saving ? 'Saving...' : 'Save changes'}
                  </Button>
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
            <AlertDialogTitle>Delete application {selected?.ref}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the application record and its remarks. This action cannot be undone.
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
