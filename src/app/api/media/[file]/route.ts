import { mediaGetBinary } from '@/lib/durable'

export const dynamic = 'force-dynamic'

const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
}

// GET /api/media/<file> - public proxy for uploaded media stored on the
// private GitHub data branch (data/media/). Filenames embed a content hash,
// so responses are immutable and cacheable forever.
export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(file) || file.includes('..')) {
    return new Response('Invalid media file name.', { status: 400 })
  }
  let bytes: Buffer | null
  try {
    bytes = await mediaGetBinary(file)
  } catch (e) {
    return new Response(e instanceof Error ? e.message : 'Media fetch failed.', { status: 502 })
  }
  if (!bytes) return new Response('Media not found.', { status: 404 })
  const ext = (file.split('.').pop() ?? '').toLowerCase()
  const contentType = CONTENT_TYPE_BY_EXT[ext] ?? 'application/octet-stream'
  return new Response(new Uint8Array(bytes), {
    headers: {
      'content-type': contentType,
      'content-length': String(bytes.length),
      'cache-control': 'public, max-age=31536000, immutable',
    },
  })
}
