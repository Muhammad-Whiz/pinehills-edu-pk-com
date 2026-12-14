import { createSessionValue, SESSION_COOKIE, SESSION_TTL_MS } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const password = typeof body?.password === 'string' ? body.password : ''

    const expected = process.env.ADMIN_PASSWORD || 'PineHills#Admin2026'
    if (!password || password !== expected) {
      return Response.json({ error: 'Incorrect password. Contact the administrator.' }, { status: 401 })
    }

    const value = createSessionValue()
    const res = Response.json({ ok: true })
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${
        process.env.VERCEL || process.env.NODE_ENV === 'production' ? '; Secure' : ''
      }`
    )
    return res
  } catch {
    return Response.json({ error: 'Login failed unexpectedly.' }, { status: 500 })
  }
}
