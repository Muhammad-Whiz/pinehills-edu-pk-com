import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/subscribers - all newsletter subscribers, newest first
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const items = await db.subscriber.findMany({ orderBy: { createdAt: 'desc' } })
    return Response.json({ items, total: items.length })
  } catch (error) {
    return serverError(error, 'Failed to load subscribers')
  }
}
