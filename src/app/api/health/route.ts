import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [applications, messages, programs] = await Promise.all([
      db.application.count().catch(() => -1),
      db.contactMessage.count().catch(() => -1),
      db.program.count().catch(() => -1),
    ])
    return Response.json({
      status: 'ok',
      app: 'pinehills-edu-pk-com',
      version: '1.0.0',
      db: { ok: applications >= 0, counts: { applications, messages, programs } },
      time: new Date().toISOString(),
    })
  } catch (error) {
    return Response.json(
      { status: 'degraded', app: 'pinehills-edu-pk-com', error: error instanceof Error ? error.message : 'unknown' },
      { status: 200 }
    )
  }
}
