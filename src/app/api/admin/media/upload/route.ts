import crypto from 'node:crypto'
import { isAdminRequest, unauthorized } from '@/lib/admin-auth'
import { mediaPutBinary, mediaRemove } from '@/lib/durable'

export const dynamic = 'force-dynamic'

const MAX_BYTES = 3 * 1024 * 1024 // 3 MB
const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

function safeName(raw: string, ext: string, hash: string): string {
  const base = raw.split(/[\\/]/).pop() ?? 'image'
  const stem =
    base
      .replace(/\.[^.]*$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'image'
  return `${stem}-${hash}.${ext}`
}

// POST /api/admin/media/upload - multipart image upload persisted to the
// GitHub data branch at data/media/<stem>-<hash>.<ext> and served publicly
// through GET /api/media/<file>. Guarded like every admin route.
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return Response.json({ error: 'Expected multipart/form-data with a file field.' }, { status: 400 })
  }
  const file = form.get('file')
  if (!(file instanceof File)) {
    return Response.json({ error: 'Missing file field.' }, { status: 400 })
  }
  const ext = EXT_BY_MIME[file.type]
  if (!ext) {
    return Response.json(
      { error: `Unsupported file type ${file.type || 'unknown'}. Allowed: JPEG, PNG, WebP, GIF.` },
      { status: 415 },
    )
  }
  if (file.size === 0) {
    return Response.json({ error: 'Empty file.' }, { status: 400 })
  }
  if (file.size > MAX_BYTES) {
    return Response.json(
      { error: `File is ${file.size} bytes; the limit is ${MAX_BYTES} bytes (3 MB).` },
      { status: 413 },
    )
  }
  const bytes = Buffer.from(await file.arrayBuffer())
  const hash = crypto.createHash('sha1').update(bytes).digest('hex').slice(0, 10)
  const name = safeName(file.name || 'image', ext, hash)
  try {
    await mediaPutBinary(name, bytes)
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : 'Upload persistence failed.' },
      { status: 502 },
    )
  }
  return Response.json({
    message: `Uploaded ${name} (${bytes.length} bytes) to the durable media library.`,
    file: name,
    path: `/api/media/${name}`,
    size: bytes.length,
  })
}

// DELETE /api/admin/media/upload?file=<name> - remove an uploaded media file
// from the durable library. Only files uploaded through this route can be
// removed (bundled real-assets are immutable build-time content).
export async function DELETE(req: Request) {
  if (!isAdminRequest(req)) return unauthorized()
  const url = new URL(req.url)
  const file = url.searchParams.get('file') ?? ''
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(file) || file.includes('..')) {
    return Response.json({ error: 'Invalid file name.' }, { status: 400 })
  }
  try {
    await mediaRemove(file)
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'Removal failed.' }, { status: 502 })
  }
  return Response.json({ message: `Removed ${file} from the durable media library.` })
}
