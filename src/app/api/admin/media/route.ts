import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { MEDIA_FILES } from '@/lib/media-manifest.generated'

export const dynamic = 'force-dynamic'

// GET /api/admin/media - build-time verified library of public/real-assets
// images for the admin media picker. Guarded like every admin route.
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  return Response.json({ items: MEDIA_FILES, count: MEDIA_FILES.length })
}
