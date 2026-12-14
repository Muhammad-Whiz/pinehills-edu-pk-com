import Image from 'next/image'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { RecognitionGrid } from '@/components/site/recognition'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { PARTNERS, HOSPITALS } from '@/lib/site'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const metadata = {
  title: 'Recognition & Affiliations',
  description:
    'The official relationships behind every Pine Hills INAHS credential: Khyber Medical University affiliation, nursing and allied health councils, regulators, and partner teaching hospitals.',
}

// Precise, honest descriptions: we state exactly what each relationship is,
// nothing more. KMU description is the official wording.
const PARTNER_DETAILS: Record<string, string> = {
  KMU: 'Pine Hills INAHS is affiliated with Khyber Medical University for degree awarding. All degree programs are awarded under KMU charter.',
  'PN&MC':
    'The Pakistan Nursing & Midwifery Council is the national regulatory body for nursing and midwifery education and practice. Our nursing qualifications sit within the PN&MC regulatory framework, and graduates register with the council to practice.',
  PHC: 'The Pakistan Nursing Council recognizes nursing institutions and registers qualified nurses nationwide. Our nursing programs operate under PNC recognition standards for institutions and examinations.',
  HERA: 'The Healthcare Regulation Authority KP regulates health institutions and professional education in Khyber Pakhtunkhwa. The institute operates under the authority of HERA KP within the province.',
  AHPC:
    'The Allied Health Professional Council registers allied health professionals in Pakistan. Graduates of our BS technology programs pursue registration with the council as their professional license.',
  HEC: 'The Higher Education Commission recognizes degree-awarding institutions and sets curriculum frameworks for higher education in Pakistan. Our degree programs follow HEC curriculum guidelines through KMU.',
}

// Formal document identity: certificate plates, ruled registers, precise
// language. Reads like an institutional registry, not a marketing page.
export default function RecognitionPage() {
  return (
    <>
      <PageHero
        kicker="Institutional Trust"
        title="Recognition & Affiliations"
        intro="Every Pine Hills credential rests on official relationships: the university that awards our degrees, the councils that regulate our professions, and the hospitals that train our students. We name each relationship precisely, and only where it officially exists."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Recognition' }]}
        tone="cream"
      />

      {/* 01 · Recognition grid */}
      <section aria-labelledby="grid" className="bg-cream pb-24 md:pb-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="01" title="The register" />
          <div className="mt-12">
            <RecognitionGrid />
          </div>
          <Reveal delay={150} className="mt-6 flex items-center gap-4">
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5 shrink-0" aria-hidden>
              <circle cx="10" cy="10" r="9" className="stroke-gold-3" strokeWidth="1.5" />
              <path d="M6 10.5l2.6 2.6L14 7.5" className="stroke-gold-3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pine-600">
              Relationship verified Oct 2026
            </p>
          </Reveal>
        </div>
      </section>

      {/* 02 · Partner detail plates */}
      <section aria-labelledby="partners" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="02" title="Affiliating & regulatory bodies" />
          <SplitText
            text="Each relationship, stated precisely."
            as="h2"
            stagger={60}
            className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {PARTNERS.map((partner, i) => (
              <Reveal
                as="article"
                key={partner.abbr}
                delay={(i % 2) * 90}
                className="flex h-full flex-col border border-line-light bg-cream p-7 transition-colors duration-500 hover:border-gold md:flex-row md:gap-8 md:p-9"
              >
                <div className="flex h-24 w-24 shrink-0 items-center justify-center border border-line-light bg-cream-2 p-3">
                  <Image
                    src={partner.logo}
                    alt={`${partner.name} logo`}
                    width={72}
                    height={72}
                    sizes="72px"
                    className="max-h-16 w-auto object-contain"
                  />
                </div>
                <div className="mt-6 flex flex-1 flex-col md:mt-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">{partner.role}</p>
                  <h3 className="mt-3 font-serif text-2xl font-medium leading-snug text-pine-900">{partner.name}</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-pine-500">{partner.abbr}</p>
                  <span className="my-5 block h-px w-10 bg-gold" aria-hidden />
                  <p className="flex-1 text-sm leading-relaxed text-pine-700">{PARTNER_DETAILS[partner.abbr]}</p>
                  <a
                    href={partner.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-7 inline-flex items-center gap-3 self-start text-xs font-bold uppercase tracking-[0.16em] text-pine-900 transition-colors hover:text-gold-3"
                    aria-label={`Visit the ${partner.name} portal (opens in a new tab)`}
                  >
                    Visit Portal
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
                      <path d="M4 12L12 4M12 4H6M12 4v6" className="stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="h-px w-8 bg-gold transition-all duration-300 group-hover:w-14" aria-hidden />
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Clinical education partners */}
      <section aria-labelledby="clinical" className="dark-zone bg-pine-950 py-24 text-cream md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="03" title="Clinical education partners" tone="dark" />
              <SplitText
                text="Where our students are trained."
                as="h2"
                stagger={65}
                className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-cream/70">
                Real rotations, real patients, real supervision. Across tertiary, district and specialty hospitals.
              </p>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-px bg-cream/10 md:grid-cols-3">
            {HOSPITALS.map((h, i) => (
              <Reveal key={h.name} delay={i * 90} className="bg-pine-950 p-8 transition-colors duration-500 hover:bg-pine-900 md:p-10">
                {h.logo && (
                  <div className="mb-6 flex h-16 items-center">
                    <Image
                      src={h.logo}
                      alt={`${h.name} logo`}
                      width={120}
                      height={48}
                      sizes="120px"
                      className="max-h-12 w-auto object-contain opacity-90"
                    />
                  </div>
                )}
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">
                  Training Partner · {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="display-tight mt-4 text-2xl font-semibold md:text-3xl">{h.name}</h3>
                <p className="mt-2 text-sm text-cream/60">{h.role}</p>
                <span className="mt-6 block h-px w-10 bg-gold" aria-hidden />
              </Reveal>
            ))}
          </div>
          <Reveal delay={220} className="mt-12">
            <p className="max-w-3xl font-serif text-lg italic leading-relaxed text-cream/70">
              From the emergency department at Ayub Medical Complex to the district wards of DHQ and the dental
              suites of IDC, our students learn the profession where it is actually practiced.
            </p>
          </Reveal>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
