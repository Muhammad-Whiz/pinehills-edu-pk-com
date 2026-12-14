import { db } from '@/lib/db'
import { PageHero } from '@/components/site/page-hero'
import { AccreditationStrip } from '@/components/site/recognition'
import { ApplicationForm, type ProgramOption } from '@/components/site/application-form'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Apply Online',
  description:
    'Apply online to Pine Hills INAHS Abbottabad for Fall 2026: a five-minute form for BS Nursing, Post RN BSN, allied health technologies and diploma programs. Get a reference number instantly.',
}

// Linear-crisp identity: one focused column, hairline chrome, gold accents.
// The server page resolves ?program= and hydrates the client form with it.
export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const raw = Array.isArray(sp.program) ? sp.program[0] : sp.program

  const programs = await db.program
    .findMany({ where: { published: true }, orderBy: { order: 'asc' } })
    .catch(() => [])

  const list: ProgramOption[] = programs.map((p) => ({
    slug: p.slug,
    title: p.title,
    department: p.department,
    level: p.level,
    duration: p.duration,
  }))

  const initialProgram = raw && list.some((p) => p.slug === raw) ? raw : ''

  return (
    <>
      <PageHero
        kicker="Admissions · Application"
        title="Your white coat is one form away."
        intro="Fall 2026 admissions are open. Seats are limited. Apply online and our admissions office will guide you the rest of the way."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Admissions', href: '/admissions' }, { label: 'Apply' }]}
        tone="cream"
      />

      <AccreditationStrip />

      <section aria-label="Application form" className="bg-sand py-16 md:py-24">
        <ApplicationForm programs={list} initialProgram={initialProgram} />
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
