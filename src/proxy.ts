import { NextRequest, NextResponse } from 'next/server'

const SESSION_COOKIE = 'ph_session'

// Edge-compatible HMAC verification (Web Crypto).
async function verify(value: string | undefined): Promise<boolean> {
  if (!value) return false
  const parts = value.split('.')
  if (parts.length !== 2) return false
  const [exp, sig] = parts
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return false
  const secret = process.env.SESSION_SECRET || 'pinehills-fallback-secret-change-me'
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(exp))
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return sig.toLowerCase() === expected
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const cookie = req.cookies.get(SESSION_COOKIE)?.value
  const authed = await verify(cookie)

  // Admin API guard
  if (pathname.startsWith('/api/admin') && pathname !== '/api/admin/login') {
    if (!authed) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized. Admin session required.' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      })
    }
    return NextResponse.next()
  }

  // Admin page guard
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!authed) {
      const url = req.nextUrl.clone()
      url.pathname = '/admin/login'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
