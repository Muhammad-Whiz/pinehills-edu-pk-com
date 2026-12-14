import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, isKebab, optStr, readBody, serverError, uniqueError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/news - all posts, newest first
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const items = await db.newsPost.findMany({ orderBy: { date: 'desc' } })
    return Response.json({ items, total: items.length })
  } catch (error) {
    return serverError(error, 'Failed to load news posts')
  }
}

// POST /api/admin/news - create a post
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const body = await readBody(req)

    const slug = optStr(body.slug)
    if (!slug) return badRequest('Slug is required.')
    if (!isKebab(slug)) return badRequest('Slug must be kebab-case: lowercase letters, numbers and hyphens.')

    const title = optStr(body.title)
    if (!title) return badRequest('Title is required.')
    const category = optStr(body.category)
    if (!category) return badRequest('Category is required.')
    const excerpt = optStr(body.excerpt)
    if (!excerpt) return badRequest('Excerpt is required.')
    const postBody = optStr(body.body)
    if (!postBody) return badRequest('Body is required.')

    let readMins = 2
    if (body.readMins !== undefined && body.readMins !== null && body.readMins !== '') {
      const n = intOrNull(body.readMins)
      if (n === null || n < 1) return badRequest('readMins must be a whole number of at least 1.')
      readMins = n
    }

    const dateRaw = optStr(body.date)
    if (!dateRaw) return badRequest('Date is required.')
    const date = new Date(dateRaw)
    if (Number.isNaN(date.getTime())) return badRequest('Date must be a valid ISO date string.')

    if ('published' in body && typeof body.published !== 'boolean') {
      return badRequest('published must be a boolean.')
    }

    const item = await db.newsPost.create({
      data: {
        slug,
        title,
        category,
        excerpt,
        body: postBody,
        readMins,
        image: optStr(body.image),
        author: optStr(body.author) ?? 'Pine Hills Editorial',
        date,
        published: typeof body.published === 'boolean' ? body.published : true,
      },
    })

    return Response.json({ item, message: `News post "${item.title}" created.` }, { status: 201 })
  } catch (error) {
    const dup = uniqueError(error, 'Slug')
    if (dup) return dup
    return serverError(error, 'Failed to create news post')
  }
}
