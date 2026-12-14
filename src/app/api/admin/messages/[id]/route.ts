import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, missingError, notFound, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/messages/[id] - single message
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.contactMessage.findUnique({ where: { id } })
    if (!item) return notFound('Message not found.')
    return Response.json({ item })
  } catch (error) {
    return serverError(error, 'Failed to load message')
  }
}

// PATCH /api/admin/messages/[id] - { read: boolean }
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const body = await readBody(req)
    if (typeof body.read !== 'boolean') {
      return badRequest('Field "read" must be a boolean.')
    }
    const item = await db.contactMessage.update({ where: { id }, data: { read: body.read } })
    return Response.json({
      item,
      message: body.read ? 'Message marked as read.' : 'Message marked as unread.',
    })
  } catch (error) {
    const missing = missingError(error, 'Message')
    if (missing) return missing
    return serverError(error, 'Failed to update message')
  }
}

// DELETE /api/admin/messages/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.contactMessage.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: 'Message deleted.' })
  } catch (error) {
    const missing = missingError(error, 'Message')
    if (missing) return missing
    return serverError(error, 'Failed to delete message')
  }
}
