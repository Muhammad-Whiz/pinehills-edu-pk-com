'use client'

// Small shared building blocks for the admin CMS pages: page headers,
// status badges, inline error states, empty states and loading skeletons.
import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { statusStyle } from '@/lib/admin-client'
import { cn } from '@/lib/utils'

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-wide',
        statusStyle(status)
      )}
    >
      {status}
    </span>
  )
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-pine-600">Pine Hills Admin CMS</p>
        <h1 className="display-tight mt-1 text-3xl text-pine-950 sm:text-4xl">{title}</h1>
        {sub ? <p className="mt-2 max-w-2xl text-sm text-pine-700">{sub}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-maroon/40 bg-maroon/5 px-4 py-3">
      <p className="text-sm text-maroon">Failed to load: {message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Retry
        </Button>
      ) : null}
    </div>
  )
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="border border-dashed border-pine-700/30 bg-white/40 px-6 py-14 text-center">
      <p className="text-sm font-semibold text-pine-800">{title}</p>
      {hint ? <p className="mt-1 text-xs text-pine-600">{hint}</p> : null}
    </div>
  )
}

export function SkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}

export function SkeletonCards({ cards = 4 }: { cards?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: cards }).map((_, i) => (
        <Skeleton key={i} className="h-32 w-full" />
      ))}
    </div>
  )
}

export function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-pine-500">{label}</p>
      <div className="mt-1 break-words text-sm text-pine-900">{children}</div>
    </div>
  )
}
