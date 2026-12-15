'use client'

// MediaPicker: admin dialog that lists the build-time verified
// public/real-assets image library (GET /api/admin/media) and lets the
// operator pick one into a path field. Preview always shows the live image.
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { ImageIcon, RefreshCw } from 'lucide-react'
import { apiJson } from '@/lib/admin-client'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

interface MediaPickerProps {
  value: string
  onChange: (path: string) => void
  id: string
}

function prettyName(path: string): string {
  const file = path.split('/').pop() ?? path
  return file.replace(/\.[a-z]+$/i, '').replace(/-/g, ' ')
}

export function MediaPreview({ value, className }: { value: string; className?: string }) {
  if (!value.trim()) {
    return (
      <div className={`flex items-center justify-center border border-dashed border-pine-700/30 bg-sand/40 text-[11px] text-pine-500 ${className ?? ''}`}>
        No image selected
      </div>
    )
  }
  return (
    <div className={`relative overflow-hidden border border-line-light bg-sand/60 ${className ?? ''}`}>
      <Image
        src={value.trim()}
        alt="Selected media preview"
        fill
        sizes="120px"
        className="object-cover"
        unoptimized
      />
    </div>
  )
}

export function MediaPicker({ value, onChange, id }: MediaPickerProps) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: string[] }>('/api/admin/media')
      setItems(res.items)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open && items.length === 0 && !error) void load()
  }, [open, items.length, error, load])

  const filtered = items.filter((p) => (filter ? p.toLowerCase().includes(filter.toLowerCase()) : true))

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          id={`${id}-picker-trigger`}
          className="mt-1.5 border-pine-700/40 bg-white text-pine-800 hover:bg-sand/60"
        >
          <ImageIcon className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Choose from library
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto border-line-light bg-white">
        <DialogHeader>
          <DialogTitle className="display-tight text-2xl text-pine-950">Media library</DialogTitle>
          <DialogDescription>
            {loading
              ? 'Loading image library...'
              : `${items.length} verified images from public/real-assets. Click one to use it.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by path, e.g. campus or programs"
            className="border-pine-700/40 bg-cream/50"
            aria-label="Filter media"
          />
          <Button type="button" variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="sr-only">Reload library</span>
          </Button>
        </div>

        {error ? <p className="text-sm text-maroon">{error}</p> : null}

        {loading ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse bg-sand/70" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {filtered.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  onChange(p)
                  setOpen(false)
                }}
                aria-label={`Use image ${prettyName(p)} (${p})`}
                className={`group overflow-hidden border text-left transition-colors ${
                  value.trim() === p ? 'border-gold ring-2 ring-gold' : 'border-line-light hover:border-gold-3'
                }`}
              >
                <span className="relative block aspect-[4/3] bg-sand/60">
                  <Image
                    src={p}
                    alt={prettyName(p)}
                    fill
                    sizes="(max-width: 640px) 33vw, 160px"
                    className="object-cover"
                    unoptimized
                  />
                </span>
                <span className="block truncate px-2 py-1.5 text-[11px] text-pine-700">{prettyName(p)}</span>
                <span className="block truncate px-2 pb-2 font-mono text-[10px] text-pine-500">{p}</span>
              </button>
            ))}
          </div>
        ) : (
          !error && <p className="py-6 text-center text-sm text-pine-500">No images match that filter.</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
