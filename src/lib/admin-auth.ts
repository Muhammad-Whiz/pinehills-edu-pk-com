import crypto from 'node:crypto'

const SECRET = process.env.SESSION_SECRET || 'pinehills-fallback-secret-change-me'
export const SESSION_COOKIE = 'ph_session'
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12 // 12 hours

function hmac(payload: string): string {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
}

export function createSessionValue(now = Date.now()): string {
  const exp = String(now + SESSION_TTL_MS)
  return `${exp}.${hmac(exp)}`
}

export function verifySessionValue(value: string | undefined | null): boolean {
  if (!value) return false
  const parts = value.split('.')
  if (parts.length !== 2) return false
  const [exp, sig] = parts
  if (!/^\d+$/.test(exp)) return false
  if (Number(exp) < Date.now()) return false
  const expected = hmac(exp)
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))
  } catch {
    return false
  }
}

// Runtime guard for API routes (node runtime).
export function isAdminRequest(req: Request): boolean {
  const cookieHeader = req.headers.get('cookie') || ''
  const match = cookieHeader
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
  if (!match) return false
  return verifySessionValue(decodeURIComponent(match.slice(SESSION_COOKIE.length + 1)))
}

export function unauthorized(): Response {
  return new Response(JSON.stringify({ error: 'Unauthorized. Admin session required.' }), {
    status: 401,
    headers: { 'content-type': 'application/json' },
  })
}
