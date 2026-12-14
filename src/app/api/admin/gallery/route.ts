import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, optStr, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/gallery - all gallery items ordered by display order
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const items = await db.galleryItem.findMany({ orderBy: [{ order: 'asc' }, { title: 'asc' }] })
    return Response.json({ items, total: items.length })
  } catch (error) {
    return serverError(error, 'Failed to load gallery items')
  }
}

// POST /api/admin/gallery - create a gallery item
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const body = await readBody(req)

    const title = optStr(body.title)
    if (!title) return badRequest('Title is required.')
    const category = optStr(body.category)
    if (!category) return badRequest('Category is required.')
    const image = optStr(body.image)
    if (!image) return badRequest('Image path is required.')

    let order = 0
    if (body.order !== undefined && body.order !== null && body.order !== '') {
      const n = intOrNull(body.order)
      if (n === null) return badRequest('order must be a whole number.')
      order = n
    }

    const item = await db.galleryItem.create({ data: { title, category, image, order } })
    return Response.json({ item, message: `Gallery item "${item.title}" created.` }, { status: 201 })
  } catch (error) {
    return serverError(error, 'Failed to create gallery item')
  }
}
