import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/admin/overview - dashboard counters
export async function GET() {
  const [applications, newApplications, messages, unreadMessages, subscribers, programs, news, gallery] =
    await Promise.all([
      db.application.count(),
      db.application.count({ where: { status: 'NEW' } }),
      db.contactMessage.count(),
      db.contactMessage.count({ where: { read: false } }),
      db.subscriber.count(),
      db.program.count(),
      db.newsPost.count(),
      db.galleryItem.count(),
    ])

  const recentApplications = await db.application.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, ref: true, fullName: true, program: true, status: true, createdAt: true },
  })

  const statusGroups = await db.application.groupBy({
    by: ['status'],
    _count: { _all: true },
  })

  return Response.json({
    counts: {
      applications,
      newApplications,
      messages,
      unreadMessages,
      subscribers,
      programs,
      news,
      gallery,
    },
    statusGroups: statusGroups.map((g) => ({ status: g.status, count: g._count._all })),
    recentApplications,
  })
}
