import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, missingError, notFound, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

const STATUSES = ['NEW', 'REVIEWING', 'ACCEPTED', 'REJECTED'] as const

// GET /api/admin/applications/[id] - single application
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.application.findUnique({ where: { id } })
    if (!item) return notFound('Application not found.')
    return Response.json({ item })
  } catch (error) {
    return serverError(error, 'Failed to load application')
  }
}

// PATCH /api/admin/applications/[id] - { status?, remarks? }
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const body = await readBody(req)

    const data: { status?: string; remarks?: string | null } = {}

    if ('status' in body) {
      const status = typeof body.status === 'string' ? body.status.trim().toUpperCase() : ''
      if (!(STATUSES as readonly string[]).includes(status)) {
        return badRequest('Invalid status. Use NEW, REVIEWING, ACCEPTED or REJECTED.')
      }
      data.status = status
    }

    if ('remarks' in body) {
      const remarks = typeof body.remarks === 'string' ? body.remarks.trim() : null
      data.remarks = remarks ? remarks : null
    }

    if (!('status' in body) && !('remarks' in body)) {
      return badRequest('Nothing to update. Provide status or remarks.')
    }

    const item = await db.application.update({ where: { id }, data })
    return Response.json({ item, message: `Application ${item.ref} updated.` })
  } catch (error) {
    const missing = missingError(error, 'Application')
    if (missing) return missing
    return serverError(error, 'Failed to update application')
  }
}

// DELETE /api/admin/applications/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.application.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: `Application ${item.ref} deleted.` })
  } catch (error) {
    const missing = missingError(error, 'Application')
    if (missing) return missing
    return serverError(error, 'Failed to delete application')
  }
}
