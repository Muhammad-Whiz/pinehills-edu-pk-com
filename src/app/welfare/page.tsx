import { welfareResources } from '@/lib/seed-data'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Counter } from '@/components/motion/counter'
import { WelfareDirectory } from '@/components/site/welfare-directory'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const metadata = {
  title: 'Student Welfare Hub',
  description:
    'Curated free resources for nursing and allied health students at Pine Hills INAHS: references, medical libraries, humanitarian organizations and career platforms, honestly described.',
}

// Directory identity: index card catalog for the web. Dense, honest, useful.
export default function WelfarePage() {
  return (
    <>
      <PageHero
        kicker="Student Welfare · Hub"
        title="Curated resources our students actually use."
        intro="From anatomy textbooks to humanitarian volunteering, every link below is free to access and chosen for how useful it is in real nursing & allied-health study."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Welfare' }]}
        tone="cream"
      />

      {/* 01 · Stats row */}
      <section aria-label="Hub statistics" className="border-y border-line-light bg-cream-2">
        <div className="mx-auto grid max-w-[1600px] gap-px bg-line-light sm:grid-cols-3">
          <Reveal className="bg-cream-2 px-8 py-10 text-center sm:px-6">
            <p className="display-tight text-6xl font-semibold text-gold-3 md:text-7xl">
              <Counter value={welfareResources.length} />
            </p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-pine-600">
              Hand-picked resources
            </p>
          </Reveal>
          <Reveal delay={100} className="bg-cream-2 px-8 py-10 text-center sm:px-6">
            <p className="display-tight text-6xl font-semibold text-gold-3 md:text-7xl">
              <Counter value={4} />
            </p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-pine-600">
              Curated categories
            </p>
          </Reveal>
          <Reveal delay={200} className="bg-cream-2 px-8 py-10 text-center sm:px-6">
            <p className="display-tight text-6xl font-semibold text-gold-3 md:text-7xl">Free</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-pine-600">
              Cost to students
            </p>
          </Reveal>
        </div>
      </section>

      {/* 02 · The directory (client island) */}
      <section aria-labelledby="directory" className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="01" title="The directory" />
              <SplitText
                text="Pick a category. Open a door."
                as="h2"
                stagger={60}
                className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Every description is written honestly: what the site is, and why it earns a place on this page. All
                external links open in a new tab.
              </p>
            </Reveal>
          </div>
          <div className="mt-14">
            <WelfareDirectory resources={welfareResources} />
          </div>
        </div>
      </section>

      {/* 03 · Founder's Network: exactly one card */}
      <section aria-labelledby="founders-network" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="02" title="Founder's Network" />
          <div className="mt-12">
            <Reveal>
              <a
                href="https://muhammadwhiz.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-8 border border-gold-2/50 bg-cream p-8 transition-colors duration-500 hover:border-gold md:flex-row md:items-center md:p-10"
                aria-label="Muhammad Whiz portfolio (opens in a new tab)"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">
                    Founder&apos;s Network · Official member
                  </p>
                  <h3 className="display-tight mt-4 text-3xl font-semibold text-pine-900 md:text-4xl">
                    Muhammad Whiz
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-pine-700 md:text-base">
                    Portfolio of the platform&apos;s designer &amp; developer. 41 shipped software projects.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="inline-flex h-12 items-center border border-pine-900 px-7 text-xs font-bold uppercase tracking-[0.16em] text-pine-900 transition-colors group-hover:bg-pine-900 group-hover:text-cream">
                    Visit portfolio
                  </span>
                  <svg viewBox="0 0 16 16" fill="none" className="h-5 w-5 text-pine-500 transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-gold-3" aria-hidden>
                    <path d="M4 12L12 4M12 4H6M12 4v6" className="stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </a>
            </Reveal>
          </div>

          {/* Disclaimer */}
          <Reveal delay={150} className="mt-12">
            <p className="max-w-4xl border-t border-line-light pt-8 text-xs leading-relaxed text-pine-500">
              Links are provided for student convenience. Inclusion here is not an endorsement, and Pine Hills is not
              affiliated with these sites unless a link is clearly part of our own Founder&apos;s Network above.
              External links open in a new tab. Descriptions describe each site honestly.
            </p>
          </Reveal>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
