import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { badRequest, readBody, serverError } from '@/lib/admin-api'

export const dynamic = 'force-dynamic'

const MAX_KEY_LENGTH = 120
const MAX_VALUE_LENGTH = 20000
const MAX_ENTRIES = 200

// GET /api/admin/content - all editable site content rows
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const items = await db.siteContent.findMany({ orderBy: { key: 'asc' } })
    return Response.json({ items, total: items.length })
  } catch (error) {
    return serverError(error, 'Failed to load site content')
  }
}

// PUT /api/admin/content - { entries: [{ key, value }] } upsert each
export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  try {
    const body = await readBody(req)
    const entries = body.entries
    if (!Array.isArray(entries)) {
      return badRequest('Field "entries" must be an array of { key, value } objects.')
    }
    if (entries.length > MAX_ENTRIES) {
      return badRequest(`Too many entries in one save (max ${MAX_ENTRIES}).`)
    }

    const clean: { key: string; value: string }[] = []
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i] as unknown
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        return badRequest(`entries[${i}] must be an object with key and value.`)
      }
      const e = entry as Record<string, unknown>
      const key = typeof e.key === 'string' ? e.key.trim() : ''
      if (!key || key.length > MAX_KEY_LENGTH) {
        return badRequest(`entries[${i}].key must be a non-empty string of at most ${MAX_KEY_LENGTH} characters.`)
      }
      if (typeof e.value !== 'string' || e.value.length > MAX_VALUE_LENGTH) {
        return badRequest(`entries[${i}].value must be a string of at most ${MAX_VALUE_LENGTH} characters.`)
      }
      clean.push({ key, value: e.value })
    }

    await Promise.all(
      clean.map((entry) =>
        db.siteContent.upsert({
          where: { key: entry.key },
          update: { value: entry.value },
          create: { key: entry.key, value: entry.value },
        })
      )
    )

    const noun = clean.length === 1 ? 'entry' : 'entries'
    return Response.json({ updated: clean.length, message: `Saved ${clean.length} content ${noun}.` })
  } catch (error) {
    return serverError(error, 'Failed to save site content')
  }
}
