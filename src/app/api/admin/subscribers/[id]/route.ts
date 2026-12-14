import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { missingError, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// DELETE /api/admin/subscribers/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.subscriber.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: `Subscriber ${item.email} removed.` })
  } catch (error) {
    const missing = missingError(error, 'Subscriber')
    if (missing) return missing
    return serverError(error, 'Failed to delete subscriber')
  }
}
