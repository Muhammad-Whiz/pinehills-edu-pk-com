import Link from 'next/link'
import { db } from '@/lib/db'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { AccreditationStrip } from '@/components/site/recognition'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Counter } from '@/components/motion/counter'
import { Magnetic } from '@/components/motion/magnetic'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Academics & Programs',
  description:
    'Two faculties, eight programs at Pine Hills INAHS Abbottabad: BS Nursing, Post RN BSN, BS Radiology, Anesthesia and Surgical Technology, B-Pharmacy, CNA and LHV diplomas. KMU affiliated, clinically grounded.',
}

type ProgramRow = {
  id: string
  slug: string
  title: string
  department: string
  level: string
  duration: string
  eligibility: string
  ageLimit: string | null
  intakes: string | null
  feeTotal: number | null
  feeNote: string | null
  description: string
  careers: string | null
}

const DEPARTMENTS = [
  { key: 'Nursing', id: 'nursing', label: 'Faculty of Nursing', tone: 'dark' as const },
  { key: 'Allied Health Sciences', id: 'allied-health', label: 'Faculty of Allied Health Sciences', tone: 'cream' as const },
  { key: 'Diplomas', id: 'diplomas', label: 'Diploma Programs', tone: 'gold' as const },
]

function feeLabel(p: ProgramRow): string {
  if (p.feeTotal) return `Rs ${p.feeTotal.toLocaleString('en-PK')}`
  if (p.feeNote) return p.feeNote.split('·')[0].trim()
  return 'See fee structure'
}

// Dark precision identity: Programmatic, engineered, Linear-like density.
// Sections change surface (dark pine / cream / gold-tinted cream) while one
// sticky rail holds the page together.
export default async function AcademicsPage() {
  const programs = (await db.program
    .findMany({ where: { published: true }, orderBy: { order: 'asc' } })
    .catch(() => [])) as ProgramRow[]

  const groups = DEPARTMENTS.map((d) => ({
    ...d,
    programs: programs.filter((p) => p.department === d.key),
  })).filter((g) => g.programs.length > 0)

  const globalIndex = (deptKey: string, slug: string) =>
    programs.findIndex((p) => p.department === deptKey && p.slug === slug) + 1

  return (
    <>
      <PageHero
        kicker="Academics"
        title="Two faculties, eight paths into healthcare."
        intro="Every program at Pine Hills is KMU-affiliated, clinically grounded, and taught by faculty who have spent their careers in hospitals and classrooms alike."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Academics' }]}
        tone="pine"
      />

      <AccreditationStrip />

      <div className="relative mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-14">
          {/* Sticky anchor rail */}
          <aside className="hidden lg:block" aria-label="Department navigation">
            <div className="sticky top-36 space-y-8">
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-3">Departments</p>
                <div className="mt-5 space-y-2">
                  {groups.map((g) => (
                    <a
                      key={g.id}
                      href={`#${g.id}`}
                      className="group flex items-center justify-between border border-line-light bg-cream px-5 py-4 transition-colors hover:border-gold"
                    >
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-900">{g.label}</span>
                      <span className="text-[11px] text-pine-500">
                        {String(g.programs.length).padStart(2, '0')} →
                      </span>
                    </a>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={120} className="border-t border-line-light pt-6">
                <p className="display-tight text-6xl font-semibold text-gold-3">
                  <Counter value={programs.length} />
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-pine-500">
                  Programs · Spring &amp; Fall intakes
                </p>
              </Reveal>
              <Reveal delay={180} className="border-t border-line-light pt-6">
                <p className="text-xs leading-relaxed text-pine-600">
                  Not sure which path fits you? The admission office helps every applicant choose between degree and
                  diploma routes.
                </p>
                <Magnetic strength={0.25}>
                  <Link
                    href="/apply"
                    className="mt-5 inline-flex h-12 items-center bg-pine-950 px-7 text-xs font-bold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-pine-800"
                  >
                    Start an application
                  </Link>
                </Magnetic>
              </Reveal>
            </div>
          </aside>

          <div className="flex flex-col gap-8">
            {/* Mobile anchor chips */}
            <div className="flex flex-wrap gap-2 lg:hidden">
              {groups.map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className="border border-line-light bg-cream px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-pine-900"
                >
                  {g.label}
                </a>
              ))}
            </div>

            {groups.map((group) => {
              const dark = group.tone === 'dark'
              const gold = group.tone === 'gold'
              return (
                <section
                  key={group.id}
                  id={group.id}
                  aria-labelledby={`${group.id}-heading`}
                  className={`scroll-mt-36 border p-6 md:p-10 lg:p-12 ${
                    dark
                      ? 'border-line-dark bg-pine-950 text-cream'
                      : gold
                        ? 'border-gold-2/40 bg-[#f4efd4] text-pine-900'
                        : 'border-line-light bg-cream text-pine-900'
                  }`}
                >
                  <div
                    className={`flex flex-col gap-4 border-b pb-8 md:flex-row md:items-end md:justify-between ${
                      dark ? 'border-line-dark' : 'border-line-light'
                    }`}
                  >
                    <div>
                      <SectionLabel
                        index={String(DEPARTMENTS.findIndex((d) => d.key === group.key) + 1).padStart(2, '0')}
                        title={group.label}
                        tone={dark ? 'dark' : 'light'}
                      />
                      <SplitText
                        text={group.key}
                        as="h2"
                        stagger={80}
                        className={`display-tight mt-6 text-[clamp(2.2rem,5vw,4.2rem)] font-semibold ${
                          dark ? 'text-cream' : 'text-pine-900'
                        }`}
                      />
                    </div>
                    <Reveal delay={140}>
                      <p
                        className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${
                          dark ? 'text-cream/50' : 'text-pine-500'
                        }`}
                      >
                        {String(group.programs.length).padStart(2, '0')} programs ·{' '}
                        {gold ? 'Nursing Board announced intakes' : 'Spring & Fall intakes'}
                      </p>
                    </Reveal>
                  </div>

                  <div className="mt-10 space-y-8">
                    {group.programs.map((p, i) => {
                      const num = String(globalIndex(group.key, p.slug)).padStart(2, '0')
                      const careers = (p.careers || '').split('\n').map((c) => c.trim()).filter(Boolean)
                      return (
                        <Reveal
                          as="article"
                          key={p.id}
                          delay={i * 70}
                          className={`group border p-6 transition-colors duration-500 md:p-8 ${
                            dark
                              ? 'border-line-dark bg-pine-900/50 hover:border-gold/50'
                              : gold
                                ? 'border-gold-2/30 bg-cream hover:border-gold-2'
                                : 'border-line-light bg-cream-2/60 hover:border-gold'
                          }`}
                        >
                          <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
                            {/* Index + title block */}
                            <div className="lg:w-[46%]">
                              <div className="flex items-start justify-between gap-4">
                                <p
                                  className={`display-tight text-6xl font-semibold md:text-7xl ${
                                    dark ? 'text-gold/30' : 'text-gold-3/30'
                                  } transition-colors duration-500 ${
                                    dark ? 'group-hover:text-gold/60' : 'group-hover:text-gold-3/60'
                                  }`}
                                  aria-hidden
                                >
                                  {num}
                                </p>
                                <span
                                  className={`shrink-0 border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${
                                    dark ? 'border-gold/40 text-gold' : 'border-pine-600/40 text-pine-600'
                                  }`}
                                >
                                  {p.level}
                                </span>
                              </div>
                              <h3 className="display-tight mt-4 text-3xl font-semibold md:text-4xl">{p.title}</h3>
                              <p
                                className={`mt-4 text-sm leading-relaxed md:text-base ${
                                  dark ? 'text-cream/70' : 'text-pine-700'
                                }`}
                              >
                                {p.description}
                              </p>
                              <div className="mt-6 flex flex-wrap items-center gap-4">
                                <Magnetic strength={0.2}>
                                  <Link
                                    href={`/apply?program=${p.slug}`}
                                    className={`inline-flex h-11 items-center px-6 text-xs font-bold uppercase tracking-[0.16em] transition-colors ${
                                      dark
                                        ? 'bg-gold text-pine-950 hover:bg-gold-2'
                                        : 'bg-pine-950 text-cream hover:bg-pine-700'
                                    }`}
                                  >
                                    Apply →
                                  </Link>
                                </Magnetic>
                                <Link
                                  href="/admissions/fee-structure"
                                  className={`group inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] ${
                                    dark ? 'text-gold' : 'text-pine-900'
                                  }`}
                                >
                                  Fee structure
                                  <span
                                    className={`h-px w-8 transition-all duration-300 group-hover:w-12 ${
                                      dark ? 'bg-gold' : 'bg-gold-3'
                                    }`}
                                    aria-hidden
                                  />
                                </Link>
                              </div>
                            </div>

                            {/* Spec sheet block */}
                            <div className={`flex-1 lg:border-l lg:pl-10 ${dark ? 'lg:border-line-dark' : 'lg:border-line-light'}`}>
                              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                                {[
                                  { label: 'Duration', value: p.duration },
                                  { label: 'Eligibility', value: p.eligibility },
                                  { label: 'Age limit', value: p.ageLimit || 'No age bar notified' },
                                  { label: 'Intakes', value: p.intakes || 'As announced' },
                                ].map((row) => (
                                  <div key={row.label}>
                                    <dt
                                      className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
                                        dark ? 'text-gold' : 'text-gold-3'
                                      }`}
                                    >
                                      {row.label}
                                    </dt>
                                    <dd
                                      className={`mt-1.5 text-sm leading-relaxed ${
                                        dark ? 'text-cream/80' : 'text-pine-800'
                                      }`}
                                    >
                                      {row.value}
                                    </dd>
                                  </div>
                                ))}
                                <div>
                                  <dt
                                    className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
                                      dark ? 'text-gold' : 'text-gold-3'
                                    }`}
                                  >
                                    Fee
                                  </dt>
                                  <dd
                                    className={`mt-1.5 text-sm font-semibold tabular-nums ${
                                      dark ? 'text-cream' : 'text-pine-900'
                                    }`}
                                  >
                                    {feeLabel(p)}
                                  </dd>
                                </div>
                              </dl>

                              {careers.length > 0 && (
                                <Accordion type="single" collapsible className="mt-6">
                                  <AccordionItem value="careers" className={dark ? 'border-line-dark' : 'border-line-light'}>
                                    <AccordionTrigger
                                      className={`text-xs font-bold uppercase tracking-[0.18em] ${
                                        dark ? 'text-cream/80 hover:text-gold hover:no-underline' : 'text-pine-900 hover:text-gold-3 hover:no-underline'
                                      }`}
                                    >
                                      Career pathways
                                    </AccordionTrigger>
                                    <AccordionContent>
                                      <ul className="space-y-2 py-2">
                                        {careers.map((c) => (
                                          <li
                                            key={c}
                                            className={`flex items-start gap-3 text-sm leading-relaxed ${
                                              dark ? 'text-cream/70' : 'text-pine-700'
                                            }`}
                                          >
                                            <span
                                              className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                                              aria-hidden
                                            />
                                            {c}
                                          </li>
                                        ))}
                                      </ul>
                                    </AccordionContent>
                                  </AccordionItem>
                                </Accordion>
                              )}
                            </div>
                          </div>
                        </Reveal>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      </div>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
