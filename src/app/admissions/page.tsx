import Link from 'next/link'
import { getSiteContent, parseList } from '@/lib/site'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'
import { Magnetic } from '@/components/motion/magnetic'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admissions',
  description:
    'Admissions at Pine Hills INAHS Abbottabad: five simple steps, required documents, program-wise eligibility criteria, and the Spring & Fall intake schedule. Merit-based and transparent.',
}

const STEPS = [
  {
    title: 'Obtain Prospectus & Form',
    body: 'Visit our admission office or download the form from the website. The prospectus contains detailed program information, fee structure, and guidelines.',
  },
  {
    title: 'Fill Out Application',
    body: 'Complete the admission form with accurate personal and educational details. Attach all required attested documents.',
  },
  {
    title: 'Submit Application',
    body: 'Submit your application with the admission processing fee (non-refundable) at the admission office before the deadline.',
  },
  {
    title: 'Entry Test / Interview',
    body: 'Applicants for certain programs may be required to appear in an entry test or interview.',
  },
  {
    title: 'Merit List & Confirmation',
    body: 'Shortlisted candidates are notified through the merit list. Final admission is confirmed after fee submission.',
  },
]

const DOCUMENTS = [
  'CNIC / Form-B',
  'Matric & Intermediate Certificates',
  'Domicile Certificate',
  'Passport Size Photographs',
  'Any other relevant documents (as per program requirement)',
]

const CRITERIA = [
  {
    program: 'BS Nursing (4 Years)',
    rows: [
      ['Eligibility', 'F.Sc (Pre-Medical) with at least 50% marks'],
      ['Age limit', '17 - 35 years'],
    ],
  },
  {
    program: 'Post RN BSN (2 Years)',
    rows: [
      ['Eligibility', 'Diploma in General Nursing'],
      ['Experience', 'One year after midwifery / specialization'],
      ['Registration', 'Valid PNC registration'],
    ],
  },
  {
    program: 'CNA Diploma',
    rows: [
      ['Eligibility', 'Matric with Science'],
      ['Age limit', '15 - 30 years'],
    ],
  },
  {
    program: 'LHV Diploma',
    rows: [
      ['Eligibility', 'Matric with Science (Biology preferred)'],
      ['Note', 'Open to Female candidates only'],
    ],
  },
  {
    program: 'BS Radiology · Surgical · Anesthesia (4 Years)',
    rows: [
      ['Eligibility', 'F.Sc (Pre-Medical) with minimum 50% marks'],
      ['Age limit', '17 - 35 years'],
    ],
  },
  {
    program: 'B-Pharmacy (2 Years Diploma)',
    rows: [
      ['Eligibility', 'F.Sc (Pre-Medical) with minimum 50% marks'],
      ['Age limit', '17 - 35 years'],
    ],
  },
]

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden>
      <circle cx="10" cy="10" r="9" className="stroke-gold" strokeWidth="1.5" />
      <path d="M6 10.5l2.6 2.6L14 7.5" className="stroke-gold" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Gold aurora identity: warm light, gold bloom gradients, ceremonial pacing.
// The one page where the institute sells the dream - then hands you the form.
export default async function AdmissionsPage() {
  const content = await getSiteContent()
  const spring = parseList(content['intake.spring'], [
    'Admission Opening January',
    'Last Date to Apply End of February',
    'Classes Start March',
  ])
  const fall = parseList(content['intake.fall'], [
    'Admission Opening July',
    'Last Date to Apply End of August',
    'Classes Start September',
  ])

  return (
    <>
      <PageHero
        kicker="Admissions · Fall 2026"
        title="Your white coat starts with one form."
        intro="We have made admission at INAHS Abbottabad simple, transparent, and merit-based. Five steps between you and your healthcare career."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Admissions' }]}
        tone="gold"
      >
        <Reveal delay={280} className="mt-10 flex flex-wrap items-center gap-4">
          <Magnetic strength={0.3}>
            <Link
              href="/apply"
              className="inline-flex h-14 items-center bg-gold px-10 text-sm font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
            >
              Apply Online
            </Link>
          </Magnetic>
          <Link
            href="/admissions/fee-structure"
            className="inline-flex h-14 items-center border border-pine-900/30 px-10 text-sm font-semibold uppercase tracking-[0.16em] text-pine-900 transition-colors hover:border-gold-2 hover:text-gold-3"
          >
            View Fee Structure
          </Link>
        </Reveal>
      </PageHero>

      {/* 01 · Five steps: numbered horizontal procession */}
      <section aria-labelledby="process" className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="01" title="How to apply" />
          <SplitText
            text="Five steps. One white coat."
            as="h2"
            stagger={70}
            className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.6rem)] font-semibold text-pine-900"
          />
          <div className="mt-16 grid gap-px border border-line-light bg-line-light sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, i) => (
              <Reveal
                as="article"
                key={step.title}
                delay={i * 90}
                className="group relative flex flex-col bg-cream p-7 transition-colors duration-500 hover:bg-gold/10"
              >
                <p className="display-tight text-6xl font-semibold text-gold-3/40 transition-colors duration-500 group-hover:text-gold-3">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <span className="mt-6 block h-px w-12 bg-gold" aria-hidden />
                <h3 className="mt-5 text-base font-bold uppercase tracking-[0.1em] text-pine-900">{step.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-pine-700">{step.body}</p>
                {i < STEPS.length - 1 && (
                  <span
                    className="absolute -right-[13px] top-9 z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-gold bg-cream text-[10px] font-bold text-gold-3 lg:flex"
                    aria-hidden
                  >
                    →
                  </span>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Required documents: dark band with gold checks */}
      <section aria-labelledby="documents" className="relative overflow-hidden bg-pine-950 py-24 text-cream md:py-32">
        <div className="aurora animate-[aurora_14s_ease-in-out_infinite_alternate]" aria-hidden>
          <div className="absolute right-[10%] top-[10%] h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
          <div className="absolute bottom-[10%] left-[15%] h-72 w-72 rounded-full bg-gold-2/15 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-[1600px] gap-14 px-5 md:px-10 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-36 lg:self-start">
            <SectionLabel index="02" title="Checklist" tone="dark" />
            <SplitText
              text="Bring the right papers. Once."
              as="h2"
              stagger={70}
              className="display-tight mt-8 text-[clamp(2.2rem,5vw,4.4rem)] font-semibold"
            />
            <Reveal delay={180}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-cream/70">
                Attested copies at the time of submission, originals at the time of confirmation. The admission office
                verifies everything before your name reaches the merit list.
              </p>
            </Reveal>
          </div>
          <ul className="space-y-4">
            {DOCUMENTS.map((doc, i) => (
              <Reveal as="li" key={doc} delay={i * 70}>
                <div className="flex items-start gap-5 border border-line-dark bg-pine-900/50 p-6 transition-colors duration-500 hover:border-gold/50">
                  <CheckIcon />
                  <div>
                    <p className="text-base font-semibold text-cream">{doc}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-cream/50">
                      Required · {String(i + 1).padStart(2, '0')} of {String(DOCUMENTS.length).padStart(2, '0')}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 · Admission criteria grid (real, program-wise) */}
      <section aria-labelledby="criteria" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="03" title="Eligibility criteria" />
              <SplitText
                text="Who can apply, program by program."
                as="h2"
                stagger={60}
                className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Official criteria, exactly as notified. Seats are merit-based; meeting the criteria is the first gate,
                not the last.
              </p>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CRITERIA.map((c, i) => (
              <Reveal
                as="article"
                key={c.program}
                delay={i * 80}
                className="flex h-full flex-col border border-line-light bg-cream p-7 transition-colors duration-500 hover:border-gold"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">
                  Criteria · {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="display-tight mt-4 text-2xl font-medium leading-tight text-pine-900">{c.program}</h3>
                <span className="my-5 block h-px w-10 bg-gold" aria-hidden />
                <dl className="flex-1 space-y-4">
                  {c.rows.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-pine-500">{label}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-pine-800">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href="/apply"
                  className="group mt-6 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-pine-900"
                >
                  Apply for this program
                  <span className="h-px w-8 bg-gold transition-all duration-300 group-hover:w-14" aria-hidden />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Intake schedule: two ceremonial cards */}
      <section aria-labelledby="schedule" className="bg-cream pb-24 md:pb-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="grid gap-px border border-line-light bg-line-light lg:grid-cols-2">
            {[
              { name: 'Spring Intake', rows: spring, marker: 'S' },
              { name: 'Fall Intake', rows: fall, marker: 'F' },
            ].map((card, cardIdx) => (
              <Reveal key={card.name} delay={cardIdx * 120} className="bg-cream p-8 md:p-12">
                <div className="flex items-center justify-between">
                  <h3 className="display-tight text-3xl font-semibold text-pine-900 md:text-4xl">{card.name}</h3>
                  <span className="flex h-14 w-14 items-center justify-center border border-gold-2/60 font-serif text-2xl italic text-gold-3">
                    {card.marker}
                  </span>
                </div>
                <ol className="mt-8 space-y-0">
                  {card.rows.map((row, i) => (
                    <li
                      key={row}
                      className={`flex items-center gap-5 py-4 ${i > 0 ? 'border-t border-line-light' : ''}`}
                    >
                      <span className="text-[11px] font-bold tracking-[0.2em] text-gold-3">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium text-pine-800 md:text-base">{row}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Big CTA: dark band, gold magnetic button */}
      <section aria-labelledby="apply-cta" className="relative overflow-hidden bg-pine-950 py-24 text-cream md:py-32">
        <div className="aurora animate-[aurora_14s_ease-in-out_infinite_alternate]" aria-hidden>
          <div className="absolute left-[15%] top-[15%] h-96 w-96 rounded-full bg-gold/25 blur-3xl" />
          <div className="absolute bottom-[10%] right-[10%] h-80 w-80 rounded-full bg-gold-2/20 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-[1600px] px-5 text-center md:px-10">
          <Parallax speed={0.06}>
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Fall 2026 · Admissions open</p>
            </Reveal>
            <Reveal delay={100}>
              <h2
                id="apply-cta"
                className="display-tight mx-auto mt-6 max-w-4xl text-[clamp(2.6rem,7vw,6rem)] font-semibold"
              >
                Ready? Apply online in 5 minutes.
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-cream/70">
                The form takes five minutes. The career takes two to four years. Both start today.
              </p>
            </Reveal>
            <Reveal delay={300} className="mt-12">
              <Magnetic strength={0.35}>
                <Link
                  href="/apply"
                  className="inline-flex h-16 items-center bg-gold px-14 text-base font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
                >
                  Start My Application
                </Link>
              </Magnetic>
            </Reveal>
          </Parallax>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
