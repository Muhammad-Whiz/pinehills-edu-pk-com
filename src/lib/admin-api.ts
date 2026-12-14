// Shared server-side helpers for the admin API routes.
// Every route responds with honest JSON: { error } on failure.
import { Prisma } from '@prisma/client'

export function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 })
}

export function notFound(message: string): Response {
  return Response.json({ error: message }, { status: 404 })
}

export function serverError(error: unknown, fallback: string): Response {
  const detail = error instanceof Error ? error.message : 'unknown error'
  return Response.json({ error: `${fallback}: ${detail}` }, { status: 500 })
}

// Maps Prisma unique-constraint violations to an honest 409.
export function uniqueError(error: unknown, field: string): Response | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return Response.json({ error: `${field} is already in use.` }, { status: 409 })
  }
  return null
}

// Maps Prisma "record not found" failures to an honest 404.
export function missingError(error: unknown, label: string): Response | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    return notFound(`${label} not found.`)
  }
  return null
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const raw: unknown = await req.json().catch(() => null)
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
}

// Trimmed string, or null when absent/empty.
export function optStr(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length ? trimmed : null
}

export function intOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value.trim())
    if (Number.isInteger(n)) return n
  }
  return null
}

export function isKebab(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

// Validates pagination query params and derives skip/take.
export function pageParams(searchParams: URLSearchParams, fallbackPerPage = 20) {
  const page = Math.max(1, intOrNull(searchParams.get('page')) ?? 1)
  const perPage = Math.min(100, Math.max(1, intOrNull(searchParams.get('perPage')) ?? fallbackPerPage))
  return { page, perPage, skip: (page - 1) * perPage, take: perPage }
}

export function pagedResponse<T>(items: T[], total: number, page: number, perPage: number) {
  return Response.json({
    items,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  })
}
