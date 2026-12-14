import Link from 'next/link'
import { getSiteContent } from '@/lib/site'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Fee Structure',
  description:
    'Officially notified fee schedules for every Pine Hills INAHS program: BS Nursing, BS Allied Health technologies, Post RN BSN, B-Pharmacy, CNA and LHV. Semester by semester, in PKR.',
}

// Ledger row model. null cell = no charge that semester (rendered as "-").
type FeeRow = {
  head: string
  cells: (number | null)[]
  total: number | null
  note?: string
}

type Schedule = {
  id: string
  marker: string
  title: string
  semesters: string
  rows: FeeRow[]
  grand: (number | null)[]
  grandTotal: number
}

const fmt = (n: number) => n.toLocaleString('en-PK')

const SCHEDULE_A: Schedule = {
  id: 'schedule-a',
  marker: 'A',
  title: 'BS Nursing (Generic)',
  semesters: '8 semesters',
  rows: [
    { head: 'Admission Fee', cells: [80000, null, null, null, null, null, null, null], total: 80000 },
    {
      head: 'Tuition Fee',
      cells: [90000, 90000, 100000, 100000, 110000, 110000, 120000, 120000],
      total: 840000,
    },
    { head: 'KMU Registration (one time)', cells: [4500, null, null, null, null, null, null, null], total: 4500 },
    { head: 'PNC Registration (one time)', cells: [1000, null, null, null, null, null, null, null], total: 1000 },
    {
      head: 'Affiliation Retention (KMU notified)',
      cells: [7500, null, 7500, null, 7500, null, 7500, null],
      total: 30000,
    },
    { head: 'Mid-Term Exam Fee', cells: [3000, 3000, 3000, 3000, 3000, 3000, 3000, 3000], total: 24000 },
    { head: 'Semester Exam Fee', cells: [null, null, null, null, null, null, null, null], total: null, note: 'At actual KMU notified rate' },
    { head: 'Clinical Training Fee', cells: [null, 10000, 10000, 10000, 10000, 10000, 10000, null], total: 60000 },
    {
      head: 'Miscellaneous',
      cells: [6000, 4000, 4000, 4000, 4000, 4000, 4000, 4000],
      total: 34000,
    },
    { head: 'Convocation Charges', cells: [null, null, null, null, null, null, null, 10000], total: 10000 },
  ],
  grand: [192000, 107000, 124500, 117000, 134500, 127000, 144500, 137000],
  grandTotal: 1083500,
}

const SCHEDULE_B: Schedule = {
  id: 'schedule-b',
  marker: 'B',
  title: 'BS Anesthesia · BS Radiology · BS Surgical',
  semesters: '8 semesters · same schedule for all three technologies',
  rows: [
    { head: 'Admission Fee', cells: [30000, null, null, null, null, null, null, null], total: 30000 },
    { head: 'Tuition Fee', cells: [50000, 50000, 50000, 50000, 50000, 50000, 50000, 50000], total: 400000 },
    { head: 'Registration Fee (one time)', cells: [4500, null, null, null, null, null, null, null], total: 4500 },
    {
      head: 'Affiliation Retention (KMU notified)',
      cells: [7500, null, 7500, null, 7500, null, 7500, null],
      total: 30000,
    },
    { head: 'Mid-Term Exam Fee', cells: [3000, 3000, 3000, 3000, 3000, 3000, 3000, 3000], total: 24000 },
    { head: 'Semester Exam Fee', cells: [null, null, null, null, null, null, null, null], total: null, note: 'At actual KMU notified rate' },
    { head: 'Clinical Training Fee', cells: [null, null, null, null, 4000, 4000, 4000, null], total: 12000 },
    {
      head: 'Miscellaneous',
      cells: [6000, 4000, 4000, 4000, 4000, 4000, 4000, 4000],
      total: 34000,
    },
    { head: 'Convocation Charges', cells: [null, null, null, null, null, null, null, 10000], total: 10000 },
    { head: 'Security (refundable)', cells: [20000, null, null, null, null, null, null, null], total: 20000 },
  ],
  grand: [121000, 57000, 64500, 57000, 68500, 61000, 68500, 67000],
  grandTotal: 564500,
}

const SCHEDULE_C: Schedule = {
  id: 'schedule-c',
  marker: 'C',
  title: 'Post RN-BSN',
  semesters: '4 semesters',
  rows: [
    { head: 'Admission Fee', cells: [50000, null, null, null], total: 50000 },
    { head: 'Tuition Fee', cells: [60000, 60000, 60000, 60000], total: 240000 },
    { head: 'KMU Registration (one time)', cells: [4500, null, null, null], total: 4500 },
    { head: 'PNC Registration (one time)', cells: [1000, null, null, null], total: 1000 },
    { head: 'Mid-Term Exam Fee', cells: [2000, 2000, 2000, 2000], total: 8000 },
    { head: 'Affiliation Retention (KMU notified)', cells: [null, 7500, null, 7500], total: 15000 },
  ],
  grand: [117500, 69500, 62000, 69500],
  grandTotal: 318500,
}

const DIPLOMAS = [
  {
    title: 'B-Pharmacy (Category B)',
    duration: '2 Years',
    rows: [
      ['Admission Fee', 'Rs 20,000'],
      ['1st Year Tuition', 'Rs 60,000'],
      ['2nd Year Tuition', 'Rs 60,000'],
      ['Examination Fee', 'At actual Pharmacy Council notified fee'],
    ],
  },
  {
    title: 'Certified Nursing Assistant (CNA)',
    duration: 'As announced by Nursing Board',
    rows: [
      ['Admission Fee', 'Rs 20,000'],
      ['Monthly Tuition', 'Rs 6,000'],
      ['Examination Fee', 'At actual Nursing Board notified fee'],
      ['Registration Fee', 'At actual Nursing Board / PNC notified fee'],
    ],
  },
  {
    title: 'Lady Health Visitor (LHV)',
    duration: 'As announced by Nursing Board',
    rows: [
      ['Admission Fee', 'Rs 20,000'],
      ['Monthly Tuition', 'Rs 6,000'],
      ['Examination Fee', 'At actual Nursing Board notified fee'],
      ['Registration Fee', 'At actual Nursing Board / PNC notified fee'],
    ],
  },
]

// Formal ledger identity: ruled schedules, lettered markers, tabular numerals,
// gold-ruled grand totals. Printed like the notice board, structured like a bank statement.
function LedgerTable({ schedule }: { schedule: Schedule }) {
  const count = schedule.grand.length
  return (
    <Reveal as="article" className="border border-line-light bg-cream">
      <div className="flex flex-col gap-4 border-b border-line-light bg-cream-2 px-6 py-6 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center border border-gold-2/60 font-serif text-2xl italic text-gold-3">
            {schedule.marker}
          </span>
          <div>
            <h3 className="display-tight text-2xl font-semibold text-pine-900 md:text-3xl">{schedule.title}</h3>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-pine-500">
              {schedule.semesters}
            </p>
          </div>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">
          Schedule {schedule.marker} · All figures in PKR
        </p>
      </div>
      <div className="overflow-x-auto">
        <Table className="min-w-[880px]">
          <TableHeader>
            <TableRow className="border-line-light bg-pine-950 hover:bg-pine-950">
              <TableHead className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-cream">
                Fee Head
              </TableHead>
              {Array.from({ length: count }, (_, i) => (
                <TableHead
                  key={i}
                  className="px-2 py-4 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-cream"
                >
                  S{i + 1}
                </TableHead>
              ))}
              <TableHead className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                Total
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedule.rows.map((row) => (
              <TableRow key={row.head} className="border-line-light hover:bg-sand/60">
                <TableCell className="px-6 py-3.5 text-sm font-medium text-pine-900">
                  {row.head}
                  {row.note && <span className="block text-xs italic text-pine-500">{row.note}</span>}
                </TableCell>
                {row.cells.map((cell, i) => (
                  <TableCell key={i} className="px-2 py-3.5 text-center text-sm tabular-nums text-pine-700">
                    {cell === null ? <span className="text-pine-400">-</span> : fmt(cell)}
                  </TableCell>
                ))}
                <TableCell className="px-6 py-3.5 text-right text-sm font-semibold tabular-nums text-pine-900">
                  {row.total === null ? <span className="text-xs font-medium italic text-pine-500">At actual</span> : fmt(row.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className="border-line-light bg-gold/15 hover:bg-gold/15">
              <TableCell className="px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-pine-900">
                Grand Total
              </TableCell>
              {schedule.grand.map((cell, i) => (
                <TableCell key={i} className="px-2 py-4 text-center text-sm font-bold tabular-nums text-pine-900">
                  {cell === null ? '-' : fmt(cell)}
                </TableCell>
              ))}
              <TableCell className="px-6 py-4 text-right text-base font-bold tabular-nums text-pine-950">
                {fmt(schedule.grandTotal)}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </Reveal>
  )
}

export default async function FeeStructurePage() {
  const content = await getSiteContent()

  return (
    <>
      <PageHero
        kicker="Admissions · Fee Structure"
        title="Transparent fees. No surprises."
        intro="Complete, officially notified fee schedules for every program. Semester by semester, exactly as posted at the admission office."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Admissions', href: '/admissions' }, { label: 'Fee Structure' }]}
        tone="cream"
      />

      {/* 01 · Degree schedules */}
      <section aria-labelledby="schedules" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="01" title="Degree fee schedules" />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SplitText
              text="Three schedules, every rupee accounted for."
              as="h2"
              stagger={60}
              className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.2rem)] font-semibold text-pine-900"
            />
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                These are the same schedules displayed at the admission office and notified by KMU. If a number ever
                changes, this page changes with it.
              </p>
            </Reveal>
          </div>
          <div className="mt-14 space-y-10">
            <LedgerTable schedule={SCHEDULE_A} />
            <LedgerTable schedule={SCHEDULE_B} />
            <LedgerTable schedule={SCHEDULE_C} />
          </div>
        </div>
      </section>

      {/* 02 · Diploma fee cards */}
      <section aria-labelledby="diploma-fees" className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="02" title="Diploma programs" />
          <SplitText
            text="Simple plans for diploma routes."
            as="h2"
            stagger={60}
            className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.2rem)] font-semibold text-pine-900"
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {DIPLOMAS.map((d, i) => (
              <Reveal
                as="article"
                key={d.title}
                delay={i * 100}
                className="flex h-full flex-col border border-line-light bg-cream-2/70 p-7 transition-colors duration-500 hover:border-gold"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">
                  Diploma · {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="display-tight mt-4 text-2xl font-medium leading-tight text-pine-900">{d.title}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-pine-500">{d.duration}</p>
                <span className="my-5 block h-px w-10 bg-gold" aria-hidden />
                <dl className="flex-1 space-y-4">
                  {d.rows.map(([label, value]) => (
                    <div key={label} className="flex items-baseline justify-between gap-4 border-b border-dashed border-line-light pb-3">
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-500">{label}</dt>
                      <dd className="text-right text-sm font-semibold tabular-nums text-pine-900">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href="/apply"
                  className="group mt-7 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-pine-900"
                >
                  Apply for this diploma
                  <span className="h-px w-8 bg-gold transition-all duration-300 group-hover:w-14" aria-hidden />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Notes: currency, exam fees, scholarships */}
      <section aria-labelledby="notes" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-px border border-line-light bg-line-light px-0 md:grid-cols-3 md:px-0">
          <div className="bg-cream-2 p-8 md:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">Note 01</p>
            <h3 className="mt-3 font-serif text-xl font-medium text-pine-900">Currency</h3>
            <p className="mt-3 text-sm leading-relaxed text-pine-700">
              All figures on this page are in Pakistani Rupees (PKR). Security deposits are refundable; admission and
              processing fees are not.
            </p>
          </div>
          <div className="bg-cream-2 p-8 md:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">Note 02</p>
            <h3 className="mt-3 font-serif text-xl font-medium text-pine-900">Examination fees</h3>
            <p className="mt-3 text-sm leading-relaxed text-pine-700">
              Semester and final examination fees are charged at the actual KMU, Nursing Board or Pharmacy Council
              notified rates for each session. They are not included in the totals above.
            </p>
          </div>
          <div className="bg-cream-2 p-8 md:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">Note 03</p>
            <h3 className="mt-3 font-serif text-xl font-medium text-pine-900">Scholarships</h3>
            <p className="mt-3 text-sm leading-relaxed text-pine-700">{content['scholarships.note']}</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1600px] px-5 md:px-10">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 border border-gold-2/40 bg-cream p-8 md:flex-row md:items-center md:p-10">
              <p className="max-w-2xl font-serif text-lg italic leading-relaxed text-pine-800">
                Questions about a specific figure? The admission office reads out every line of these schedules before
                you sign anything.
              </p>
              <div className="flex shrink-0 flex-wrap gap-4">
                <Link
                  href="tel:+923405999665"
                  className="inline-flex h-12 items-center border border-pine-900 px-7 text-xs font-bold uppercase tracking-[0.16em] text-pine-900 transition-colors hover:bg-pine-900 hover:text-cream"
                >
                  Call +92 340 599 9665
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center bg-gold px-7 text-xs font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
                >
                  Ask a question
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
