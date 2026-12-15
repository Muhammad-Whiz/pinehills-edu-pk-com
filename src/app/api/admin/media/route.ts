import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { mediaList } from '@/lib/durable'
import { MEDIA_FILES } from '@/lib/media-manifest.generated'

export const dynamic = 'force-dynamic'

// GET /api/admin/media - media library for the admin picker: the bundled
// build-time public/real-assets images plus operator uploads persisted on
// the GitHub data branch. Guarded like every admin route.
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  const bundled = MEDIA_FILES.map((path) => ({ path, source: 'bundled' as const, size: 0 }))
  let uploads: { path: string; source: 'upload'; size: number; file: string }[] = []
  let uploadsError: string | null = null
  try {
    uploads = (await mediaList()).map((m) => ({
      path: `/api/media/${m.file}`,
      source: 'upload' as const,
      size: m.size,
      file: m.file,
    }))
  } catch (e) {
    uploadsError = e instanceof Error ? e.message : 'Unknown error'
  }
  const items = [...uploads, ...bundled]
  return Response.json({ items, count: items.length, uploads: uploads.length, uploadsError })
}
