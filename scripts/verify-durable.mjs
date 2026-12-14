// Durable persistence verification for pinehills-edu-pk-com.
// Stage "pre"  (run against warm dev server, existing db):
//   admissions E2E: submit -> durable file -> admin PATCH -> durable file
//   updated -> admin DELETE -> durable file removed -> submit app2 (kept for
//   the cold-start hydration proof).
// Stage "post" (run after deleting db/pinehills.db and restarting dev):
//   health shows the application hydrated from GitHub, admin list contains it,
//   admin DELETE removes it and its durable file; contact + subscribe smoke
//   tests with full cleanup.
// Usage: node scripts/verify-durable.mjs pre|post

import fs from 'node:fs'

const ROOT = '/home/z/my-project'
const BASE = 'http://localhost:3000'
const REPO = 'Muhammad-Whiz/pinehills-edu-pk-com'
const STAGE = process.argv[2] || 'pre'

function loadEnv() {
  const env = {}
  for (const line of fs.readFileSync(`${ROOT}/.env`, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_0-9]+)=(.*)$/)
    if (m) env[m[1]] = m[2]
  }
  return env
}

const env = loadEnv()
const GH = env.GITHUB_TOKEN
let failures = 0

function pass(msg) {
  console.log(`PASS ${msg}`)
}
function fail(msg) {
  failures++
  console.log(`FAIL ${msg}`)
}
function check(cond, msg) {
  if (cond) pass(msg)
  else fail(msg)
}

async function gh(path, method = 'GET', body) {
  const url = `https://api.github.com/repos/${REPO}/contents/${path}${
    method === 'GET' ? '?ref=data' : ''
  }`
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${GH}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'durable-verify',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = null
  try {
    data = await res.json()
  } catch {}
  return { status: res.status, data }
}

async function ghGetJson(path) {
  const { status, data } = await gh(path)
  if (status === 404) return null
  if (status !== 200) throw new Error(`gh GET ${path}: HTTP ${status}`)
  return JSON.parse(Buffer.from(data.content, 'base64').toString('utf8'))
}

async function health() {
  const res = await fetch(`${BASE}/api/health`, { cache: 'no-store' })
  return { status: res.status, body: await res.json() }
}

let cookie = ''
async function adminLogin() {
  const res = await fetch(`${BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: env.ADMIN_PASSWORD }),
  })
  check(res.status === 200, `admin login (HTTP ${res.status})`)
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : []
  const raw = setCookie.find((c) => c.startsWith('ph_session=')) || ''
  cookie = raw.split(';')[0]
  check(Boolean(cookie), 'admin session cookie captured')
}

async function api(path, method = 'GET', body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', cookie },
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = null
  try {
    data = await res.json()
  } catch {}
  return { status: res.status, data }
}

const TEST_APP = {
  fullName: 'Durability Probe',
  email: 'durability-probe@pinehills-test.example',
  phone: '+92 300 1234567',
  gender: 'Male',
  cnic: '17301-1234567-0',
  program: 'BS Nursing',
  guardianName: 'Probe Guardian',
  guardianPhone: '+92 300 7654321',
  address: 'Durability Test Lane, Abbottabad',
  city: 'Abbottabad',
  prevSchool: 'Probe High School',
  prevQualification: 'FSc Pre-Medical',
  prevMarks: '85%',
  remarks: 'Automated durability verification row.',
}

async function submitApp(tag) {
  const res = await api('/api/admissions', 'POST', TEST_APP)
  check(res.status === 200 && res.data?.ref, `${tag}: admissions POST accepted (HTTP ${res.status})`)
  return res.data?.ref
}

async function findAppIdByRef(ref) {
  const res = await api(`/api/admin/applications?perPage=100`)
  const items = res.data?.items || []
  const row = items.find((i) => i.ref === ref)
  return row?.id
}

async function pre() {
  const h = await health()
  check(h.status === 200 && h.body?.status === 'ok', `health ok (HTTP ${h.status})`)
  console.log(`INFO health counts: ${JSON.stringify(h.body?.db?.counts)}`)

  await adminLogin()

  // Full CRUD durability mirror on app1.
  const ref1 = await submitApp('app1')
  if (!ref1) return finish()
  const f1 = await ghGetJson(`data/admissions/${ref1}.json`)
  check(f1 && f1.ref === ref1, `app1 durable file exists on data branch (${ref1})`)

  const id1 = await findAppIdByRef(ref1)
  check(Boolean(id1), 'app1 visible in admin applications list')
  const patched = await api(`/api/admin/applications/${id1}`, 'PATCH', { status: 'REVIEWING' })
  check(patched.status === 200, `app1 admin PATCH status (HTTP ${patched.status})`)
  const f1b = await ghGetJson(`data/admissions/${ref1}.json`)
  check(f1b && f1b.status === 'REVIEWING', 'app1 durable file reflects REVIEWING status')

  const del1 = await api(`/api/admin/applications/${id1}`, 'DELETE')
  check(del1.status === 200, `app1 admin DELETE (HTTP ${del1.status})`)
  const f1c = await ghGetJson(`data/admissions/${ref1}.json`)
  check(f1c === null, 'app1 durable file removed after DELETE')

  // app2 stays for the cold-start hydration proof.
  const ref2 = await submitApp('app2')
  if (ref2) {
    const f2 = await ghGetJson(`data/admissions/${ref2}.json`)
    check(f2 && f2.ref === ref2, `app2 durable file exists (${ref2})`)
    fs.writeFileSync(`${ROOT}/scripts/.durable-ref2`, ref2)
  }
  finish()
}

async function post() {
  const h = await health()
  check(h.status === 200 && h.body?.status === 'ok', `health ok (HTTP ${h.status})`)
  const counts = h.body?.db?.counts || {}
  console.log(`INFO health counts: ${JSON.stringify(counts)}`)
  check(counts.applications >= 1, 'applications hydrated from durable store after fresh db')

  await adminLogin()

  let ref2 = ''
  try {
    ref2 = fs.readFileSync(`${ROOT}/scripts/.durable-ref2`, 'utf8').trim()
  } catch {}
  check(Boolean(ref2), 'ref2 recovered from previous stage')

  const list = await api(`/api/admin/applications?perPage=100`)
  const row = (list.data?.items || []).find((i) => i.ref === ref2)
  check(Boolean(row), `app2 ${ref2} present in admin list after hydration`)
  if (row) {
    check(row.fullName === TEST_APP.fullName, 'hydrated application fields intact (fullName)')
    check(row.status === 'NEW', 'hydrated application status NEW')
    const del = await api(`/api/admin/applications/${row.id}`, 'DELETE')
    check(del.status === 200, `app2 admin DELETE (HTTP ${del.status})`)
    const f2 = await ghGetJson(`data/admissions/${ref2}.json`)
    check(f2 === null, 'app2 durable file removed after DELETE')
  }

  // Contact message smoke + cleanup through the admin API.
  const msg = await api('/api/contact', 'POST', {
    name: 'Durability Probe',
    email: 'durability-probe@pinehills-test.example',
    message: 'Automated durability verification message.',
  })
  check(msg.status === 200, `contact POST accepted (HTTP ${msg.status})`)
  const msgs = await api(`/api/admin/messages?perPage=100`)
  const mrow = (msgs.data?.items || []).find((i) => i.email === 'durability-probe@pinehills-test.example')
  check(Boolean(mrow), 'contact message visible in admin inbox')
  if (mrow) {
    const mdel = await api(`/api/admin/messages/${mrow.id}`, 'DELETE')
    check(mdel.status === 200, `message admin DELETE (HTTP ${mdel.status})`)
    const mf = await ghGetJson(`data/messages/${mrow.id}.json`)
    check(mf === null, 'message durable file removed after DELETE')
  }

  // Subscriber smoke: durable subscribers.json written, then cleaned.
  const sub = await api('/api/subscribe', 'POST', { email: 'durability-probe@pinehills-test.example' })
  check(sub.status === 200, `subscribe POST accepted (HTTP ${sub.status})`)
  const subs = await ghGetJson('data/site/subscribers.json')
  check(Array.isArray(subs), 'subscribers durable snapshot exists')
  if (Array.isArray(subs)) {
    check(subs.some((s) => s.email === 'durability-probe@pinehills-test.example'), 'test email present in durable subscribers')
    const cleaned = subs.filter((s) => s.email !== 'durability-probe@pinehills-test.example')
    const { status: curStatus, data: cur } = await gh('data/site/subscribers.json')
    const put = await gh('data/site/subscribers.json', 'PUT', {
      message: 'data: remove durability test subscriber',
      content: Buffer.from(JSON.stringify(cleaned, null, 2)).toString('base64'),
      branch: 'data',
      sha: curStatus === 200 ? cur.sha : undefined,
    })
    check(put.status === 200 || put.status === 201, `durable subscribers cleaned (HTTP ${put.status})`)
    // remove the SQLite row directly (bypasses the durable hook on purpose)
    const { PrismaClient } = await import('@prisma/client')
    process.env.DATABASE_URL = 'file:/home/z/my-project/db/pinehills.db'
    const prisma = new PrismaClient()
    const gone = await prisma.subscriber.deleteMany({ where: { email: 'durability-probe@pinehills-test.example' } })
    await prisma.$disconnect()
    check(gone.count === 1 || gone.count === 0, `test subscriber row removed from sqlite (count ${gone.count})`)
  }

  const dir = await gh('data/admissions')
  const dirFiles = Array.isArray(dir.data) ? dir.data.length : 0
  check(dirFiles === 0, `data/admissions empty at the end (files: ${dirFiles})`)
  finish()
}

function finish() {
  console.log(failures === 0 ? 'RESULT: ALL PASS' : `RESULT: ${failures} FAILURES`)
  process.exit(failures === 0 ? 0 : 1)
}

if (STAGE === 'pre') await pre()
else if (STAGE === 'post') await post()
else {
  console.log(`unknown stage ${STAGE}`)
  process.exit(1)
}
