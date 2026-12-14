import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, missingError, notFound, optStr, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

type GalleryData = {
  title?: string
  category?: string
  image?: string
  order?: number
}

// GET /api/admin/gallery/[id] - single item
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.galleryItem.findUnique({ where: { id } })
    if (!item) return notFound('Gallery item not found.')
    return Response.json({ item })
  } catch (error) {
    return serverError(error, 'Failed to load gallery item')
  }
}

// PATCH /api/admin/gallery/[id] - partial update
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const body = await readBody(req)
    const data: GalleryData = {}

    if ('title' in body) {
      const value = optStr(body.title)
      if (!value) return badRequest('Title cannot be empty.')
      data.title = value
    }
    if ('category' in body) {
      const value = optStr(body.category)
      if (!value) return badRequest('Category cannot be empty.')
      data.category = value
    }
    if ('image' in body) {
      const value = optStr(body.image)
      if (!value) return badRequest('Image path cannot be empty.')
      data.image = value
    }
    if ('order' in body) {
      const n = intOrNull(body.order)
      if (n === null) return badRequest('order must be a whole number.')
      data.order = n
    }

    if (Object.keys(data).length === 0) {
      return badRequest('Nothing to update. Provide at least one gallery field.')
    }

    const item = await db.galleryItem.update({ where: { id }, data })
    return Response.json({ item, message: `Gallery item "${item.title}" updated.` })
  } catch (error) {
    const missing = missingError(error, 'Gallery item')
    if (missing) return missing
    return serverError(error, 'Failed to update gallery item')
  }
}

// DELETE /api/admin/gallery/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const { id } = await params
    const item = await db.galleryItem.delete({ where: { id } })
    return Response.json({ ok: true, id: item.id, message: `Gallery item "${item.title}" deleted.` })
  } catch (error) {
    const missing = missingError(error, 'Gallery item')
    if (missing) return missing
    return serverError(error, 'Failed to delete gallery item')
  }
}
