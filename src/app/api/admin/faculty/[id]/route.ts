import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, missingError, notFound, optStr, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

type FacultyData = {
  name?: string
  role?: string
  title?: string | null
  department?: string | null
  bio?: string | null
  photo?: string | null
  initials?: string | null
  isLeader?: boolean
  order?: number
  published?: boolean
}

// GET /api/admin/faculty/[id] - single member
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.facultyMember.findUnique({ where: { id } })
    if (!item) return notFound('Faculty member not found.')
    return Response.json({ item })
  } catch (error) {
    return serverError(error, 'Failed to load faculty member')
  }
}

// PATCH /api/admin/faculty/[id] - partial update
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const body = await readBody(req)
    const data: FacultyData = {}

    if ('name' in body) {
      const value = optStr(body.name)
      if (!value) return badRequest('Name cannot be empty.')
      data.name = value
    }
    if ('role' in body) {
      const value = optStr(body.role)
      if (!value) return badRequest('Role cannot be empty.')
      data.role = value
    }
    for (const field of ['title', 'department', 'bio', 'photo', 'initials'] as const) {
      if (field in body) data[field] = optStr(body[field])
    }
    if ('isLeader' in body) {
      if (typeof body.isLeader !== 'boolean') return badRequest('isLeader must be a boolean.')
      data.isLeader = body.isLeader
    }
    if ('published' in body) {
      if (typeof body.published !== 'boolean') return badRequest('published must be a boolean.')
      data.published = body.published
    }
    if ('order' in body) {
      const n = intOrNull(body.order)
      if (n === null) return badRequest('order must be a whole number.')
      data.order = n
    }

    if (Object.keys(data).length === 0) {
      return badRequest('Nothing to update. Provide at least one faculty field.')
    }

    const item = await db.facultyMember.update({ where: { id }, data })
    return Response.json({ item, message: `Faculty member "${item.name}" updated.` })
  } catch (error) {
    const missing = missingError(error, 'Faculty member')
    if (missing) return missing
    return serverError(error, 'Failed to update faculty member')
  }
}

// DELETE /api/admin/faculty/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.facultyMember.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: `Faculty member "${item.name}" deleted.` })
  } catch (error) {
    const missing = missingError(error, 'Faculty member')
    if (missing) return missing
    return serverError(error, 'Failed to delete faculty member')
  }
}
