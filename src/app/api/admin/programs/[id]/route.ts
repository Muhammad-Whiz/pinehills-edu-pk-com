import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, isKebab, missingError, notFound, optStr, readBody, serverError, uniqueError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

type ProgramData = {
  slug?: string
  title?: string
  department?: string
  level?: string
  duration?: string
  eligibility?: string
  ageLimit?: string | null
  intakes?: string | null
  feeTotal?: number | null
  feeNote?: string | null
  description?: string
  careers?: string | null
  image?: string
  order?: number
  published?: boolean
}

// GET /api/admin/programs/[id] - single program
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.program.findUnique({ where: { id } })
    if (!item) return notFound('Program not found.')
    return Response.json({ item })
  } catch (error) {
    return serverError(error, 'Failed to load program')
  }
}

// PATCH /api/admin/programs/[id] - partial update
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const body = await readBody(req)
    const data: ProgramData = {}

    if ('slug' in body) {
      const slug = optStr(body.slug)
      if (!slug) return badRequest('Slug cannot be empty.')
      if (!isKebab(slug)) return badRequest('Slug must be kebab-case: lowercase letters, numbers and hyphens.')
      data.slug = slug
    }
    for (const field of ['title', 'department', 'level', 'duration', 'eligibility', 'description'] as const) {
      if (field in body) {
        const value = optStr(body[field])
        if (!value) return badRequest(`${field.charAt(0).toUpperCase() + field.slice(1)} cannot be empty.`)
        data[field] = value
      }
    }
    for (const field of ['ageLimit', 'intakes', 'feeNote', 'careers'] as const) {
      if (field in body) data[field] = optStr(body[field])
    }
    if ('image' in body) data.image = optStr(body.image) ?? ''
    if ('feeTotal' in body) {
      if (body.feeTotal === null || body.feeTotal === '') {
        data.feeTotal = null
      } else {
        const n = intOrNull(body.feeTotal)
        if (n === null) return badRequest('feeTotal must be a whole number (Rupees) or null.')
        data.feeTotal = n
      }
    }
    if ('order' in body) {
      const n = intOrNull(body.order)
      if (n === null) return badRequest('order must be a whole number.')
      data.order = n
    }
    if ('published' in body) {
      if (typeof body.published !== 'boolean') return badRequest('published must be a boolean.')
      data.published = body.published
    }

    if (Object.keys(data).length === 0) {
      return badRequest('Nothing to update. Provide at least one program field.')
    }

    const item = await db.program.update({ where: { id }, data })
    return Response.json({ item, message: `Program "${item.title}" updated.` })
  } catch (error) {
    const dup = uniqueError(error, 'Slug')
    if (dup) return dup
    const missing = missingError(error, 'Program')
    if (missing) return missing
    return serverError(error, 'Failed to update program')
  }
}

// DELETE /api/admin/programs/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.program.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: `Program "${item.title}" deleted.` })
  } catch (error) {
    const missing = missingError(error, 'Program')
    if (missing) return missing
    return serverError(error, 'Failed to delete program')
  }
}
