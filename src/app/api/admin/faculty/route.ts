import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, optStr, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/faculty - all members ordered by display order
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const items = await db.facultyMember.findMany({ orderBy: [{ order: 'asc' }, { name: 'asc' }] })
    return Response.json({ items, total: items.length })
  } catch (error) {
    return serverError(error, 'Failed to load faculty')
  }
}

// POST /api/admin/faculty - create a faculty member
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const body = await readBody(req)

    const name = optStr(body.name)
    if (!name) return badRequest('Name is required.')
    const role = optStr(body.role)
    if (!role) return badRequest('Role is required.')

    let order = 0
    if (body.order !== undefined && body.order !== null && body.order !== '') {
      const n = intOrNull(body.order)
      if (n === null) return badRequest('order must be a whole number.')
      order = n
    }
    if ('isLeader' in body && typeof body.isLeader !== 'boolean') {
      return badRequest('isLeader must be a boolean.')
    }
    if ('published' in body && typeof body.published !== 'boolean') {
      return badRequest('published must be a boolean.')
    }

    const item = await db.facultyMember.create({
      data: {
        name,
        role,
        title: optStr(body.title),
        department: optStr(body.department),
        bio: optStr(body.bio),
        photo: optStr(body.photo),
        initials: optStr(body.initials),
        isLeader: typeof body.isLeader === 'boolean' ? body.isLeader : false,
        order,
        published: typeof body.published === 'boolean' ? body.published : true,
      },
    })

    return Response.json({ item, message: `Faculty member "${item.name}" created.` }, { status: 201 })
  } catch (error) {
    return serverError(error, 'Failed to create faculty member')
  }
}
