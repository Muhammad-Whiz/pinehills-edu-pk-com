import { SESSION_COOKIE } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export async function POST() {
  const res = Response.json({ ok: true })
  res.headers.append('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
  return res
}
