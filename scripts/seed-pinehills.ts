// Seed Pine Hills INAHS with the real scraped institutional data.
// Run: bun scripts/seed-pinehills.ts
import { PrismaClient } from '@prisma/client'
import {
  seedPrograms,
  seedLeaders,
  seedBoard,
  seedNews,
  seedGallery,
  seedStats,
  welfareResources,
} from '../src/lib/seed-data'
import { CONTENT_DEFAULTS } from '../src/lib/site'

const prisma = new PrismaClient()

async function main() {
  const fromEnv = process.env.DATABASE_URL || ''
  if (!fromEnv.includes('custom.db') && !fromEnv.includes('coc.db')) {
    process.env.DATABASE_URL = fromEnv || 'file:/home/z/my-project/db/pinehills.db'
  } else {
    process.env.DATABASE_URL = 'file:/home/z/my-project/db/pinehills.db'
  }

  console.log('seeding programs...')
  for (const p of seedPrograms) {
    await prisma.program.upsert({ where: { slug: p.slug }, update: { ...p }, create: { ...p } })
  }

  console.log('seeding leaders...')
  const leaderCount = await prisma.facultyMember.count()
  if (leaderCount === 0) await prisma.facultyMember.createMany({ data: seedLeaders as never })

  console.log('seeding board...')
  const boardCount = await prisma.boardMember.count()
  if (boardCount === 0) await prisma.boardMember.createMany({ data: seedBoard as never })

  console.log('seeding news...')
  for (const n of seedNews) {
    await prisma.newsPost.upsert({
      where: { slug: n.slug },
      update: { ...n, date: new Date(n.date) },
      create: { ...n, date: new Date(n.date) },
    })
  }

  console.log('seeding gallery...')
  const galleryCount = await prisma.galleryItem.count()
  if (galleryCount === 0) await prisma.galleryItem.createMany({ data: seedGallery as never })

  console.log('seeding stats...')
  const statCount = await prisma.stat.count()
  if (statCount === 0) await prisma.stat.createMany({ data: seedStats as never })

  console.log('seeding site content...')
  for (const [key, value] of Object.entries(CONTENT_DEFAULTS)) {
    await prisma.siteContent.upsert({ where: { key }, update: {}, create: { key, value } })
  }

  console.log('seeding welfare resources...')
  await prisma.siteContent.upsert({
    where: { key: 'welfare.resources' },
    update: {},
    create: { key: 'welfare.resources', value: JSON.stringify(welfareResources) },
  })

  console.log('seed complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
