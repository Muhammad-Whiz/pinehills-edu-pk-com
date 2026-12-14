import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// POST /api/contact - public contact form
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

    const name = str(body?.name, 120)
    const email = str(body?.email, 200).toLowerCase()
    const message = str(body?.message, 2000)

    if (name.length < 2) return Response.json({ error: 'Please provide your name.' }, { status: 400 })
    if (!EMAIL_RE.test(email)) return Response.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    if (message.length < 10) return Response.json({ error: 'Message must be at least 10 characters.' }, { status: 400 })

    await db.contactMessage.create({
      data: {
        name,
        email,
        phone: str(body?.phone, 20) || null,
        subject: str(body?.subject, 200) || null,
        message,
      },
    })

    return Response.json({ ok: true, message: 'Message received. Our office replies within one working day (Mon-Sat, 8 AM to 3 PM).' })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Sending failed. Please call 0992-390409 instead.' },
      { status: 500 }
    )
  }
}
