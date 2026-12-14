import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, isKebab, missingError, notFound, optStr, readBody, serverError, uniqueError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

type NewsData = {
  slug?: string
  title?: string
  category?: string
  excerpt?: string
  body?: string
  readMins?: number
  image?: string | null
  author?: string
  date?: Date
  published?: boolean
}

// GET /api/admin/news/[id] - single post
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.newsPost.findUnique({ where: { id } })
    if (!item) return notFound('News post not found.')
    return Response.json({ item })
  } catch (error) {
    return serverError(error, 'Failed to load news post')
  }
}

// PATCH /api/admin/news/[id] - partial update
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const body = await readBody(req)
    const data: NewsData = {}

    if ('slug' in body) {
      const slug = optStr(body.slug)
      if (!slug) return badRequest('Slug cannot be empty.')
      if (!isKebab(slug)) return badRequest('Slug must be kebab-case: lowercase letters, numbers and hyphens.')
      data.slug = slug
    }
    for (const field of ['title', 'category', 'excerpt', 'body'] as const) {
      if (field in body) {
        const value = optStr(body[field])
        if (!value) return badRequest(`${field.charAt(0).toUpperCase() + field.slice(1)} cannot be empty.`)
        data[field] = value
      }
    }
    if ('readMins' in body) {
      const n = intOrNull(body.readMins)
      if (n === null || n < 1) return badRequest('readMins must be a whole number of at least 1.')
      data.readMins = n
    }
    if ('image' in body) data.image = optStr(body.image)
    if ('author' in body) {
      const value = optStr(body.author)
      if (!value) return badRequest('Author cannot be empty.')
      data.author = value
    }
    if ('date' in body) {
      const dateRaw = optStr(body.date)
      if (!dateRaw) return badRequest('Date cannot be empty.')
      const parsed = new Date(dateRaw)
      if (Number.isNaN(parsed.getTime())) return badRequest('Date must be a valid ISO date string.')
      data.date = parsed
    }
    if ('published' in body) {
      if (typeof body.published !== 'boolean') return badRequest('published must be a boolean.')
      data.published = body.published
    }

    if (Object.keys(data).length === 0) {
      return badRequest('Nothing to update. Provide at least one news field.')
    }

    const item = await db.newsPost.update({ where: { id }, data })
    return Response.json({ item, message: `News post "${item.title}" updated.` })
  } catch (error) {
    const dup = uniqueError(error, 'Slug')
    if (dup) return dup
    const missing = missingError(error, 'News post')
    if (missing) return missing
    return serverError(error, 'Failed to update news post')
  }
}

// DELETE /api/admin/news/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.newsPost.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: `News post "${item.title}" deleted.` })
  } catch (error) {
    const missing = missingError(error, 'News post')
    if (missing) return missing
    return serverError(error, 'Failed to delete news post')
  }
}
