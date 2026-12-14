import { PrismaClient } from '@prisma/client'

// Resolve the SQLite location: sandbox uses the project db folder, Vercel
// serverless uses /tmp (the deployment filesystem is read-only).
// Legacy env values (custom.db / coc.db from the previous project on this
// machine) are ignored so the canonical Pine Hills database is always used.
function resolveUrl(): string {
  const fromEnv = process.env.DATABASE_URL
  if (fromEnv && !fromEnv.includes('custom.db') && !fromEnv.includes('coc.db')) return fromEnv
  if (process.env.VERCEL) return 'file:/tmp/pinehills.db'
  return 'file:/home/z/my-project/db/pinehills.db'
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

function create(): PrismaClient {
  process.env.DATABASE_URL = resolveUrl()
  return new PrismaClient()
}

export function getDb(): PrismaClient {
  if (!globalForPrisma.prisma) globalForPrisma.prisma = create()
  return globalForPrisma.prisma
}

// Lazy proxy so `db.x.findMany()` never throws at import time and the runtime
// DDL guard (db-bootstrap) runs before the first query of each cold instance.
import { ensureSchema } from '@/lib/db-bootstrap'
import { durableAfter, durableTracked } from '@/lib/durable'

type UnknownRecord = Record<string | symbol, unknown>

// Read rows straight from the raw client (no proxy re-entry) for durable
// collection snapshots and row reconciliation.
function rawRows(model: string): Promise<unknown[]> {
  const client = getDb() as unknown as Record<
    string,
    { findMany?: (args?: unknown) => Promise<unknown[]> }
  >
  const delegate = client[model]
  if (delegate && typeof delegate.findMany === 'function') return delegate.findMany()
  return Promise.resolve([])
}

function wrapSchemaReady<T extends UnknownRecord>(target: T, thisArg: object, model?: string): T {
  return new Proxy(target, {
    get(_t, method) {
      const fn = (target as UnknownRecord)[method]
      if (typeof fn === 'function') {
        const call =
          (...args: unknown[]) =>
            ensureSchema().then(() => (fn as (...a: unknown[]) => unknown).apply(thisArg, args))
        if (
          model &&
          durableTracked(model) &&
          typeof method === 'string'
        ) {
          // Durable mirror: awaited inside the same promise chain so serverless
          // never freezes before the write lands. Durability failures are
          // logged verbatim and never fail the primary mutation.
          return (...args: unknown[]) =>
            call(...args).then((result) =>
              durableAfter(model, method, result, () => rawRows(model)).then(
                () => result,
                (error: unknown) => {
                  console.error('[durable] sync failed:', error instanceof Error ? error.message : error)
                  return result
                }
              )
            )
        }
        return (...args: unknown[]) => call(...args)
      }
      return fn
    },
  })
}

export const db = new Proxy({} as PrismaClient, {
  get(_t, prop) {
    const client = getDb() as unknown as UnknownRecord
    const value = client[prop]
    if (typeof value === 'function') {
      return (...args: unknown[]) => ensureSchema().then(() => (value as (...a: unknown[]) => unknown).apply(client, args))
    }
    if (value && typeof value === 'object') {
      return wrapSchemaReady(value as UnknownRecord, client, typeof prop === 'string' ? prop : undefined)
    }
    return value
  },
})
