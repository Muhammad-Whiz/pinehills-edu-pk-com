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

type UnknownRecord = Record<string | symbol, unknown>

function wrapSchemaReady<T extends UnknownRecord>(target: T, thisArg: object): T {
  return new Proxy(target, {
    get(_t, method) {
      const fn = (target as UnknownRecord)[method]
      if (typeof fn === 'function') {
        return (...args: unknown[]) => ensureSchema().then(() => (fn as (...a: unknown[]) => unknown).apply(thisArg, args))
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
      return wrapSchemaReady(value as UnknownRecord, client)
    }
    return value
  },
})
