import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, intOrNull, isKebab, optStr, readBody, serverError, uniqueError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

// GET /api/admin/programs - all programs ordered by display order
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const items = await db.program.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] })
    return Response.json({ items, total: items.length })
  } catch (error) {
    return serverError(error, 'Failed to load programs')
  }
}

// POST /api/admin/programs - create a program
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const body = await readBody(req)

    const slug = optStr(body.slug)
    if (!slug) return badRequest('Slug is required.')
    if (!isKebab(slug)) return badRequest('Slug must be kebab-case: lowercase letters, numbers and hyphens.')

    const title = optStr(body.title)
    if (!title) return badRequest('Title is required.')
    const department = optStr(body.department)
    if (!department) return badRequest('Department is required.')
    const level = optStr(body.level)
    if (!level) return badRequest('Level is required.')
    const duration = optStr(body.duration)
    if (!duration) return badRequest('Duration is required.')
    const eligibility = optStr(body.eligibility)
    if (!eligibility) return badRequest('Eligibility is required.')
    const description = optStr(body.description)
    if (!description) return badRequest('Description is required.')

    let feeTotal: number | null = null
    if (body.feeTotal !== undefined && body.feeTotal !== null && body.feeTotal !== '') {
      feeTotal = intOrNull(body.feeTotal)
      if (feeTotal === null) return badRequest('feeTotal must be a whole number (Rupees).')
    }

    let order = 0
    if (body.order !== undefined && body.order !== null && body.order !== '') {
      const n = intOrNull(body.order)
      if (n === null) return badRequest('order must be a whole number.')
      order = n
    }

    if ('published' in body && typeof body.published !== 'boolean') {
      return badRequest('published must be a boolean.')
    }

    const item = await db.program.create({
      data: {
        slug,
        title,
        department,
        level,
        duration,
        eligibility,
        description,
        ageLimit: optStr(body.ageLimit),
        intakes: optStr(body.intakes),
        feeTotal,
        feeNote: optStr(body.feeNote),
        careers: optStr(body.careers),
        image: optStr(body.image) ?? '',
        order,
        published: typeof body.published === 'boolean' ? body.published : true,
      },
    })

    return Response.json({ item, message: `Program "${item.title}" created.` }, { status: 201 })
  } catch (error) {
    const dup = uniqueError(error, 'Slug')
    if (dup) return dup
    return serverError(error, 'Failed to create program')
  }
}
