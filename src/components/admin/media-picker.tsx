'use client'

// MediaPicker: admin dialog that lists the image library (GET /api/admin/media):
// operator uploads persisted on the GitHub data branch plus the build-time
// verified public/real-assets library. Operators can upload new images
// directly (POST /api/admin/media/upload, 3 MB cap, JPEG/PNG/WebP/GIF) and
// pick any image into a path field. Preview always shows the live image.
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react'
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

export interface MediaItem {
  path: string
  source: 'bundled' | 'upload'
  size: number
  file?: string
}

interface MediaPickerProps {
  value: string
  onChange: (path: string) => void
  id: string
}

function prettyName(path: string): string {
  const file = path.split('/').pop() ?? path
  return file.replace(/\.[a-z]+$/i, '').replace(/-/g, ' ')
}

function sizeLabel(size: number): string {
  if (!size) return ''
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1024))} KB`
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
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiJson<{ items: MediaItem[] }>('/api/admin/media')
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

  async function upload(file: File) {
    if (uploading) return
    setUploading(true)
    setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body })
      const data: unknown = await res.json().catch(() => null)
      if (!res.ok) {
        const message =
          data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `Upload failed with status ${res.status}`
        throw new Error(message)
      }
      const ok = data as { path?: string }
      await load()
      if (ok?.path) onChange(ok.path)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown upload error')
    } finally {
      setUploading(false)
    }
  }

  async function removeUpload(file: string) {
    if (deleting) return
    if (
      !window.confirm(
        'Remove this upload from the media library? Saved content referencing it will show a broken image.',
      )
    ) {
      return
    }
    setDeleting(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/media/upload?file=${encodeURIComponent(file)}`, { method: 'DELETE' })
      const data: unknown = await res.json().catch(() => null)
      if (!res.ok) {
        const message =
          data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `Removal failed with status ${res.status}`
        throw new Error(message)
      }
      await load()
      if (value.trim() === `/api/media/${file}`) onChange('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown removal error')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = items.filter((it) =>
    filter ? it.path.toLowerCase().includes(filter.toLowerCase()) : true,
  )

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
              : `${items.length} images: your uploads plus the verified real-assets library. Click one to use it.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by path, e.g. campus or programs"
            className="min-w-[180px] flex-1 border-pine-700/40 bg-cream/50"
            aria-label="Filter media"
          />
          <label
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-gold-3 bg-gold/10 px-3 text-sm font-medium text-gold-3 transition-colors hover:bg-gold/20 ${
              uploading ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uploading ? 'Uploading...' : 'Upload image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              disabled={uploading}
              aria-label="Upload an image to the media library"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void upload(f)
                e.target.value = ''
              }}
            />
          </label>
          <Button type="button" variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="sr-only">Reload library</span>
          </Button>
        </div>
        <p className="-mt-1 text-[11px] text-pine-500">JPEG, PNG, WebP or GIF up to 3 MB per file.</p>

        {error ? <p className="text-sm text-maroon">{error}</p> : null}

        {loading ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse bg-sand/70" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {filtered.map((it) => (
              <div
                key={it.path}
                className={`overflow-hidden border transition-colors ${
                  value.trim() === it.path ? 'border-gold ring-2 ring-gold' : 'border-line-light'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(it.path)
                    setOpen(false)
                  }}
                  aria-label={`Use image ${prettyName(it.path)} (${it.path})`}
                  className="block w-full text-left hover:bg-sand/30"
                >
                  <span className="relative block aspect-[4/3] bg-sand/60">
                    {it.source === 'upload' ? (
                      <span className="absolute left-1 top-1 z-10 rounded-sm bg-gold px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-pine-950">
                        Upload
                      </span>
                    ) : null}
                    <Image
                      src={it.path}
                      alt={prettyName(it.path)}
                      fill
                      sizes="(max-width: 640px) 33vw, 160px"
                      className="object-cover"
                      unoptimized
                    />
                  </span>
                  <span className="block truncate px-2 py-1.5 text-[11px] text-pine-700">
                    {prettyName(it.path)}
                    {it.source === 'upload' && sizeLabel(it.size) ? (
                      <span className="text-pine-400"> · {sizeLabel(it.size)}</span>
                    ) : null}
                  </span>
                  <span className="block truncate px-2 pb-2 font-mono text-[10px] text-pine-500">{it.path}</span>
                </button>
                {it.source === 'upload' && it.file ? (
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void removeUpload(it.file as string)}
                    aria-label={`Delete upload ${it.file}`}
                    className="flex w-full items-center justify-center gap-1 border-t border-line-light py-1 text-[10px] text-maroon transition-colors hover:bg-maroon/5 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    {deleting ? 'Removing...' : 'Delete upload'}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          !error && <p className="py-6 text-center text-sm text-pine-500">No images match that filter.</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
