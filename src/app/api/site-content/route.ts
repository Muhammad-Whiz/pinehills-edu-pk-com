import { getSiteContent } from '@/lib/site'

export const dynamic = 'force-dynamic'

// GET /api/site-content?key=ticker.items  (public read of one CMS key)
export async function GET(req: Request) {
  const url = new URL(req.url)
  const key = url.searchParams.get('key')
  const content = await getSiteContent()
  if (key) {
    if (!(key in content)) return Response.json({ error: 'Unknown content key.' }, { status: 404 })
    return Response.json({ key, value: content[key] })
  }
  return Response.json({ content })
}
