import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!EMAIL_RE.test(email) || email.length > 200) {
      return Response.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }
    await db.subscriber.upsert({
      where: { email },
      update: {},
      create: { email },
    })
    return Response.json({ ok: true, message: 'Subscribed. Watch your inbox.' })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Subscription failed. Please try again.' },
      { status: 500 }
    )
  }
}
