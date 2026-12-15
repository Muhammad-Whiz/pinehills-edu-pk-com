// Durable persistence layer (GitHub-backed).
//
// Vercel serverless SQLite (file:/tmp/pinehills.db) is per-instance ephemeral:
// rows written on a warm instance disappear at the next cold start. This module
// mirrors every mutating database operation to the private GitHub repo
// Muhammad-Whiz/pinehills-edu-pk-com, branch "data", via the Contents API, and
// db-bootstrap rehydrates it during cold starts. Layout:
//   data/site/content.json      SiteContent rows
//   data/site/programs.json     Program rows
//   data/site/faculty.json      FacultyMember rows
//   data/site/news.json         NewsPost rows
//   data/site/gallery.json      GalleryItem rows
//   data/site/subscribers.json  Subscriber rows
//   data/admissions/<ref>.json  Application rows (one file per application)
//   data/messages/<id>.json     ContactMessage rows (one file per message)
//
// Failure policy: durability never breaks the primary mutation. Writes are
// retried once with a fresh sha; on final failure the error is logged verbatim
// and the request still succeeds on the local instance.

const REPO = process.env.GITHUB_REPO || ''
const TOKEN = process.env.GITHUB_TOKEN || ''
const BRANCH = 'data'
const API = 'https://api.github.com'

export function durableEnabled(): boolean {
  return Boolean(REPO && TOKEN)
}

type GhFile = { sha?: string; content?: string; encoding?: string }

interface GhResponse {
  status: number
  data: unknown
}

async function ghRequest(
  path: string,
  method: 'GET' | 'PUT' | 'DELETE',
  body?: Record<string, unknown>
): Promise<GhResponse> {
  const url =
    method === 'GET'
      ? `${API}/repos/${REPO}/contents/${path}?ref=${BRANCH}`
      : `${API}/repos/${REPO}/contents/${path}`
  const headers: Record<string, string> = {
    Authorization: `Bearer ${TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'pinehills-edu-pk-com',
  }
  if (method !== 'GET') headers['Content-Type'] = 'application/json'
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  return { status: res.status, data }
}

function encodeJson(data: unknown): string {
  return Buffer.from(JSON.stringify(data, null, 2), 'utf8').toString('base64')
}

function shaOf(res: GhResponse): string | undefined {
  const f = res.data as GhFile | null
  return f && typeof f === 'object' && typeof f.sha === 'string' ? f.sha : undefined
}

export async function durableGetJson<T>(path: string): Promise<T | null> {
  if (!durableEnabled()) return null
  const res = await ghRequest(path, 'GET')
  if (res.status === 404) return null
  if (res.status !== 200) throw new Error(`durable GET ${path}: HTTP ${res.status}`)
  const f = res.data as GhFile | null
  if (!f || f.encoding !== 'base64' || typeof f.content !== 'string') {
    throw new Error(`durable GET ${path}: unexpected response encoding`)
  }
  return JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) as T
}

export async function durableListDir(path: string): Promise<string[]> {
  if (!durableEnabled()) return []
  const res = await ghRequest(path, 'GET')
  if (res.status === 404) return []
  if (res.status !== 200 || !Array.isArray(res.data)) {
    throw new Error(`durable LIST ${path}: HTTP ${res.status}`)
  }
  return (res.data as { name?: string; type?: string }[])
    .filter((e) => e && e.type === 'file' && typeof e.name === 'string' && e.name.endsWith('.json'))
    .map((e) => e.name as string)
}

async function durablePut(path: string, data: unknown, message: string): Promise<void> {
  const cur = await ghRequest(path, 'GET')
  const sha = cur.status === 200 ? shaOf(cur) : undefined
  const res = await ghRequest(path, 'PUT', { message, content: encodeJson(data), branch: BRANCH, sha })
  console.log(`[durable] PUT ${path} (sha: ${sha ? 'yes' : 'no'}) -> HTTP ${res.status}`)
  if (res.status === 200 || res.status === 201) return
  // one retry with a refreshed sha (concurrent writers)
  const cur2 = await ghRequest(path, 'GET')
  const sha2 = cur2.status === 200 ? shaOf(cur2) : undefined
  const res2 = await ghRequest(path, 'PUT', { message, content: encodeJson(data), branch: BRANCH, sha: sha2 })
  if (res2.status !== 200 && res2.status !== 201) {
    throw new Error(`durable PUT ${path}: HTTP ${res.status} then ${res2.status}`)
  }
}

async function durableRemove(path: string, message: string): Promise<void> {
  const cur = await ghRequest(path, 'GET')
  if (cur.status === 404) return
  if (cur.status !== 200) throw new Error(`durable DELETE ${path}: lookup HTTP ${cur.status}`)
  const sha = shaOf(cur)
  if (!sha) throw new Error(`durable DELETE ${path}: missing sha`)
  const res = await ghRequest(path, 'DELETE', { message, sha, branch: BRANCH })
  console.log(`[durable] DELETE ${path} -> HTTP ${res.status}`)
  if (res.status !== 200 && res.status !== 404) {
    throw new Error(`durable DELETE ${path}: HTTP ${res.status}`)
  }
}

// Row files: one JSON file per row (clean create, update and delete semantics).

export async function durableSaveRow(dir: string, key: string, row: unknown): Promise<void> {
  if (!durableEnabled()) return
  await durablePut(`data/${dir}/${key}.json`, row, `data: save ${dir}/${key}`)
}

export async function durableRemoveRow(dir: string, key: string): Promise<void> {
  if (!durableEnabled()) return
  await durableRemove(`data/${dir}/${key}.json`, `data: remove ${dir}/${key}`)
}

export async function durableReconcileRows(
  dir: string,
  keyOf: (row: Record<string, unknown>) => string,
  rows: Record<string, unknown>[]
): Promise<void> {
  if (!durableEnabled()) return
  const remote = new Set(await durableListDir(`data/${dir}`))
  const local = new Set(rows.map(keyOf))
  for (const row of rows) await durableSaveRow(dir, keyOf(row), row)
  for (const key of remote) if (!local.has(key)) await durableRemoveRow(dir, key)
}

// Collection snapshots: one JSON file per table.

export async function durableSnapshot(name: string, rows: unknown[]): Promise<void> {
  if (!durableEnabled()) return
  await durablePut(`data/site/${name}.json`, rows, `data: sync ${name}`)
}

const DURABLE_COLLECTIONS = ['content', 'programs', 'faculty', 'news', 'gallery', 'subscribers']

// Coalescer: a burst of mutations on one collection collapses into one write.
type SnapshotTask = { timer: ReturnType<typeof setTimeout>; promise: Promise<void> }
const snapshotTasks = new Map<string, SnapshotTask>()

export function durableCollectionSyncSoon(
  name: string,
  readRows: () => Promise<unknown[]>
): Promise<void> {
  if (!durableEnabled()) return Promise.resolve()
  if (!DURABLE_COLLECTIONS.includes(name)) {
    return Promise.reject(new Error(`durableCollectionSyncSoon: unknown collection ${name}`))
  }
  const existing = snapshotTasks.get(name)
  if (existing) clearTimeout(existing.timer)
  let settle: () => void = () => undefined
  const promise = new Promise<void>((resolve) => {
    settle = resolve
  })
  const timer = setTimeout(() => {
    snapshotTasks.delete(name)
    void (async () => {
      try {
        const rows = await readRows()
        await durableSnapshot(name, rows)
      } catch (error) {
        console.error('[durable] snapshot failed:', error instanceof Error ? error.message : error)
      } finally {
        settle()
      }
    })()
  }, 150)
  snapshotTasks.set(name, { timer, promise })
  return promise
}

// Mutation dispatch used by the db proxy wrapper in src/lib/db.ts.

export const DURABLE_ROW_DIRS: Record<string, string> = {
  application: 'admissions',
  contactMessage: 'messages',
}

export const DURABLE_COLLECTION_BY_MODEL: Record<string, string> = {
  program: 'programs',
  facultyMember: 'faculty',
  newsPost: 'news',
  galleryItem: 'gallery',
  siteContent: 'content',
  subscriber: 'subscribers',
}

export function durableTracked(model: string): boolean {
  return model in DURABLE_ROW_DIRS || model in DURABLE_COLLECTION_BY_MODEL
}

type RowLike = Record<string, unknown>

function rowKey(model: string, row: RowLike): string {
  if (model === 'application') return String(row.ref)
  return String(row.id)
}

const MUTATING = new Set(['create', 'createMany', 'update', 'updateMany', 'upsert', 'delete', 'deleteMany'])

export async function durableAfter(
  model: string,
  method: string,
  result: unknown,
  readRows: () => Promise<unknown[]>
): Promise<void> {
  if (!MUTATING.has(method)) return
  const dir = DURABLE_ROW_DIRS[model]
  if (dir) {
    const keyOf = (row: RowLike) => rowKey(model, row)
    const row =
      result && typeof result === 'object' && !Array.isArray(result) ? (result as RowLike) : null
    const isSingle = row !== null && typeof (row as { count?: unknown }).count === 'undefined'
    if (method === 'delete' && isSingle) {
      return durableRemoveRow(dir, keyOf(row as RowLike))
    }
    if ((method === 'create' || method === 'update' || method === 'upsert') && isSingle) {
      return durableSaveRow(dir, keyOf(row as RowLike), result)
    }
    // bulk op: reconcile the remote dir with the full local table
    const rows = (await readRows()) as RowLike[]
    return durableReconcileRows(dir, keyOf, rows)
  }
  const name = DURABLE_COLLECTION_BY_MODEL[model]
  if (name) return durableCollectionSyncSoon(name, readRows)
}

// ---------- Uploaded media (binary files on the data branch) ----------
//
// Uploads live in data/media/ on the data branch. The repo is private, so
// public serving goes through GET /api/media/<file>, which proxies the raw
// bytes with long-lived immutable cache headers (upload filenames embed a
// content hash, so a name never changes content).

export interface MediaFileMeta {
  file: string
  size: number
}

export async function mediaList(): Promise<MediaFileMeta[]> {
  if (!durableEnabled()) return []
  const res = await ghRequest('data/media', 'GET')
  if (res.status === 404) return []
  if (res.status !== 200 || !Array.isArray(res.data)) {
    throw new Error(`media LIST data/media: HTTP ${res.status}`)
  }
  return (res.data as { name?: string; type?: string; size?: number }[])
    .filter((e) => e && e.type === 'file' && typeof e.name === 'string' && e.name.length > 0)
    .map((e) => ({ file: e.name as string, size: typeof e.size === 'number' ? e.size : 0 }))
}

export async function mediaPutBinary(file: string, bytes: Buffer): Promise<void> {
  if (!durableEnabled()) {
    throw new Error('durable media disabled: GITHUB_TOKEN/GITHUB_REPO missing')
  }
  const cur = await ghRequest(`data/media/${file}`, 'GET')
  const sha = cur.status === 200 ? shaOf(cur) : undefined
  const res = await ghRequest(`data/media/${file}`, 'PUT', {
    message: `media: upload ${file}`,
    content: bytes.toString('base64'),
    branch: BRANCH,
    sha,
  })
  console.log(`[durable] media PUT data/media/${file} -> HTTP ${res.status}`)
  if (res.status === 200 || res.status === 201) return
  throw new Error(`media PUT data/media/${file}: HTTP ${res.status}`)
}

export async function mediaRemove(file: string): Promise<void> {
  if (!durableEnabled()) return
  await durableRemove(`data/media/${file}`, `media: remove ${file}`)
}

// Raw fetch of file bytes for the public /api/media proxy (Accept raw).
export async function mediaGetBinary(file: string): Promise<Buffer | null> {
  if (!durableEnabled()) return null
  const url = `${API}/repos/${REPO}/contents/data/media/${file}?ref=${BRANCH}`
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github.raw',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'pinehills-edu-pk-com',
    },
    cache: 'no-store',
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`media GET data/media/${file}: HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}
