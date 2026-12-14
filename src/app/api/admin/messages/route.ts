import { Prisma } from '@prisma/client'
import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, pageParams, pagedResponse, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/messages
// Query: ?read=true|false|all (default all)  ?page=1  ?perPage=20
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const sp = new URL(req.url).searchParams
    const read = (sp.get('read') || 'all').trim().toLowerCase()
    if (read !== 'all' && read !== 'true' && read !== 'false') {
      return badRequest('Invalid read filter. Use true, false or all.')
    }
    const { page, perPage, skip, take } = pageParams(sp)

    const where: Prisma.ContactMessageWhereInput = {}
    if (read === 'true') where.read = true
    if (read === 'false') where.read = false

    const [total, items] = await Promise.all([
      db.contactMessage.count({ where }),
      db.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    ])

    return pagedResponse(items, total, page, perPage)
  } catch (error) {
    return serverError(error, 'Failed to load messages')
  }
}
