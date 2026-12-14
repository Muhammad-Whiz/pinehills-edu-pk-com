import { Prisma } from '@prisma/client'
import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, pageParams, pagedResponse, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

const STATUSES = ['NEW', 'REVIEWING', 'ACCEPTED', 'REJECTED'] as const

// GET /api/admin/applications
// Query: ?status=NEW|REVIEWING|ACCEPTED|REJECTED|ALL (default ALL)
//        ?q=<search in fullName/email/ref/cnic>  ?page=1  ?perPage=20
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const sp = new URL(req.url).searchParams
    const status = (sp.get('status') || 'ALL').trim().toUpperCase()
    if (status !== 'ALL' && !(STATUSES as readonly string[]).includes(status)) {
      return badRequest('Invalid status filter. Use NEW, REVIEWING, ACCEPTED, REJECTED or ALL.')
    }
    const q = (sp.get('q') || '').trim()
    const { page, perPage, skip, take } = pageParams(sp)

    const where: Prisma.ApplicationWhereInput = {}
    if (status !== 'ALL') where.status = status
    if (q) {
      // SQLite LIKE is case-insensitive for ASCII by default.
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { ref: { contains: q } },
        { cnic: { contains: q } },
      ]
    }

    const [total, items] = await Promise.all([
      db.application.count({ where }),
      db.application.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    ])

    return pagedResponse(items, total, page, perPage)
  } catch (error) {
    return serverError(error, 'Failed to load applications')
  }
}
