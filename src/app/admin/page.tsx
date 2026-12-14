'use client'

// Admin dashboard: live counters from /api/admin/overview, application status
// breakdown chips and the most recent applications.
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { apiJson, formatDate, APP_STATUSES, type OverviewData } from '@/lib/admin-client'
import { PageHeader, SkeletonCards, SkeletonRows, StatusBadge, ErrorNote, EmptyState } from '@/components/admin/kit'
import { cn } from '@/lib/utils'

function StatCard({
  label,
  value,
  hint,
  href,
  gold,
}: {
  label: string
  value: number
  hint: string
  href: string
  gold?: boolean
}) {
  return (
    <Link
      href={href}
      className="group block border border-line-light bg-white p-6 transition-colors hover:border-gold-2/60"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-pine-600">{label}</p>
      <p className={cn('display-tight mt-3 text-4xl', gold ? 'text-gold-3' : 'text-pine-950')}>{value}</p>
      <p className="mt-2 flex items-center gap-1 text-xs text-pine-600">
        {hint}
        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </p>
    </Link>
  )
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<OverviewData>('/api/admin/overview')
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const statusCount = (status: string) => data?.statusGroups.find((g) => g.status === status)?.count ?? 0

  return (
    <div>
      <PageHeader
        title="Dashboard"
        sub={
          data
            ? `Live overview · ${data.counts.programs} programs · ${data.counts.news} news posts · ${data.counts.gallery} gallery items`
            : 'Institute operations at a glance.'
        }
        action={
          <Link
            href="/admin/applications"
            className="border border-pine-700/40 bg-pine-950 px-4 py-2 text-sm font-semibold text-cream transition-colors hover:text-gold"
          >
            Review applications
          </Link>
        }
      />

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      {loading ? (
        <div className="space-y-6">
          <SkeletonCards />
          <SkeletonRows rows={4} />
        </div>
      ) : data ? (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="New Applications"
              value={data.counts.newApplications}
              hint="Awaiting first review"
              href="/admin/applications"
              gold
            />
            <StatCard
              label="Unread Messages"
              value={data.counts.unreadMessages}
              hint="From the contact form"
              href="/admin/messages"
            />
            <StatCard
              label="Total Applications"
              value={data.counts.applications}
              hint="All time submissions"
              href="/admin/applications"
            />
            <StatCard
              label="Subscribers"
              value={data.counts.subscribers}
              hint="Newsletter audience"
              href="/admin/subscribers"
            />
          </div>

          <section aria-label="Application status breakdown">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-pine-600">
              Application statuses
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {APP_STATUSES.map((status) => (
                <span
                  key={status}
                  className="flex items-center gap-2 border border-line-light bg-white px-3 py-1.5 text-sm text-pine-800"
                >
                  <StatusBadge status={status} />
                  <span className="font-semibold">{statusCount(status)}</span>
                </span>
              ))}
            </div>
          </section>

          <section aria-label="Recent applications">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-pine-600">
                Recent applications
              </h2>
              <Link href="/admin/applications" className="text-xs font-semibold text-pine-700 underline hover:text-gold-3">
                View all
              </Link>
            </div>
            <div className="mt-3 overflow-hidden border border-line-light bg-white">
              {data.recentApplications.length === 0 ? (
                <div className="p-0">
                  <EmptyState title="No applications yet." hint="New submissions will appear here." />
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line-light bg-sand/50 text-left">
                      <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-600">Ref</th>
                      <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-600">Name</th>
                      <th scope="col" className="hidden px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-600 sm:table-cell">Program</th>
                      <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-600">Status</th>
                      <th scope="col" className="hidden px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-600 md:table-cell">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentApplications.map((app) => (
                      <tr key={app.id} className="border-b border-line-light/70 transition-colors last:border-0 hover:bg-sand/40">
                        <td className="px-4 py-3 font-mono text-xs text-pine-800">{app.ref}</td>
                        <td className="px-4 py-3 font-medium text-pine-950">{app.fullName}</td>
                        <td className="hidden px-4 py-3 text-pine-700 sm:table-cell">{app.program}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="hidden px-4 py-3 text-right text-xs text-pine-600 md:table-cell">
                          {formatDate(app.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
