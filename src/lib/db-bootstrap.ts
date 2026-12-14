import { getDb } from '@/lib/db'
import { seedPrograms, seedLeaders, seedBoard, seedNews, seedGallery, seedStats, welfareResources } from '@/lib/seed-data'
import { CONTENT_DEFAULTS } from '@/lib/site'

// Runtime DDL guard for production (Vercel serverless, file:/tmp/pinehills.db):
// creates every table if missing and seeds default content when empty.
let done: Promise<void> | null = null

const DDL = [
  `CREATE TABLE IF NOT EXISTS "Program" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "eligibility" TEXT NOT NULL,
    "ageLimit" TEXT,
    "intakes" TEXT,
    "feeTotal" INTEGER,
    "feeNote" TEXT,
    "description" TEXT NOT NULL,
    "careers" TEXT,
    "image" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIME
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Program_slug_key" ON "Program"("slug")`,
  `CREATE TABLE IF NOT EXISTS "FacultyMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "title" TEXT,
    "department" TEXT,
    "bio" TEXT,
    "photo" TEXT,
    "initials" TEXT,
    "isLeader" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true
  )`,
  `CREATE TABLE IF NOT EXISTS "BoardMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS "NewsPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "readMins" INTEGER NOT NULL DEFAULT 2,
    "image" TEXT,
    "author" TEXT NOT NULL DEFAULT 'Pine Hills Editorial',
    "date" DATETIME NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIME
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "NewsPost_slug_key" ON "NewsPost"("slug")`,
  `CREATE TABLE IF NOT EXISTS "GalleryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS "Application" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ref" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "dob" TEXT,
    "cnic" TEXT NOT NULL,
    "program" TEXT NOT NULL,
    "guardianName" TEXT NOT NULL,
    "guardianPhone" TEXT,
    "address" TEXT NOT NULL,
    "city" TEXT,
    "prevSchool" TEXT NOT NULL,
    "prevQualification" TEXT NOT NULL,
    "prevMarks" TEXT NOT NULL,
    "remarks" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIME,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIME
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Application_ref_key" ON "Application"("ref")`,
  `CREATE TABLE IF NOT EXISTS "ContactMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIME
  )`,
  `CREATE TABLE IF NOT EXISTS "Subscriber" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIME
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Subscriber_email_key" ON "Subscriber"("email")`,
  `CREATE TABLE IF NOT EXISTS "SiteContent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIME
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "SiteContent_key_key" ON "SiteContent"("key")`,
  `CREATE TABLE IF NOT EXISTS "Stat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "suffix" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0
  )`,
]

export function ensureSchema(): Promise<void> {
  if (!done) done = run()
  return done
}

async function run(): Promise<void> {
  const prisma = getDb()
  for (const stmt of DDL) {
    await prisma.$executeRawUnsafe(stmt)
  }
  await seedIfEmpty(prisma)
}

async function seedIfEmpty(prisma: Awaited<ReturnType<typeof getDb>>): Promise<void> {
  // safe(): concurrent cold instances can race the seedIfEmpty checks;
  // unique violations mean another instance already seeded, which is fine.
  const safe = async (fn: () => Promise<unknown>): Promise<void> => {
    try {
      await fn()
    } catch (error) {
      const code = (error as { code?: string })?.code
      if (code !== 'P2002') throw error
    }
  }

  const contentCount = await prisma.siteContent.count()
  if (contentCount === 0) {
    const rows = Object.entries(CONTENT_DEFAULTS).map(([key, value]) => ({ key, value }))
    if (rows.length) await safe(() => prisma.siteContent.createMany({ data: rows }))
  }
  const programCount = await prisma.program.count()
  if (programCount === 0) await safe(() => prisma.program.createMany({ data: seedPrograms as never }))
  const leaderCount = await prisma.facultyMember.count()
  if (leaderCount === 0) await safe(() => prisma.facultyMember.createMany({ data: seedLeaders as never }))
  const boardCount = await prisma.boardMember.count()
  if (boardCount === 0) await safe(() => prisma.boardMember.createMany({ data: seedBoard as never }))
  const newsCount = await prisma.newsPost.count()
  if (newsCount === 0) {
    await safe(() =>
      prisma.newsPost.createMany({
        data: seedNews.map((n) => ({ ...n, date: new Date(n.date) })) as never,
      })
    )
  }
  const galleryCount = await prisma.galleryItem.count()
  if (galleryCount === 0) await safe(() => prisma.galleryItem.createMany({ data: seedGallery as never }))
  const statCount = await prisma.stat.count()
  if (statCount === 0) await safe(() => prisma.stat.createMany({ data: seedStats as never }))
  // Welfare directory is static content rendered from seed-data; stored in
  // SiteContent for the record.
  const welfareCount = await prisma.siteContent.count({ where: { key: 'welfare.resources' } })
  if (welfareCount === 0) {
    await safe(() =>
      prisma.siteContent.create({
        data: { key: 'welfare.resources', value: JSON.stringify(welfareResources) },
      })
    )
  }
}
