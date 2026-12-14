import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'
import { getSiteContent, VALUES, HISTORY } from '@/lib/site'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'
import { Counter } from '@/components/motion/counter'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'About',
  description:
    'The story of Pine Hills Institute of Nursing & Allied Health Sciences Abbottabad: a 40-year dream of care, our mission, vision, values, history, leadership and Board of Governors.',
}

// Aesop identity: editorial serif, generous whitespace, hairline rules,
// numbered values, vertical timeline. Everything breathes.
export default async function AboutPage() {
  const [content, leaders, boardCount] = await Promise.all([
    getSiteContent(),
    db.facultyMember
      .findMany({ where: { isLeader: true, published: true }, orderBy: { order: 'asc' } })
      .catch(() => []),
    db.boardMember.count().catch(() => 0),
  ])

  const shownLeaders = leaders.slice(0, 3)

  return (
    <>
      <PageHero
        kicker="About Us · INAHS Abbottabad"
        title="Founded on a 40-year dream of care."
        intro={content['about.body']}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
        tone="cream"
      />

      {/* 01 · Editorial image band with parallax plate */}
      <section aria-label="Campus view" className="relative bg-cream pb-24 md:pb-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="relative">
            <Parallax speed={0.1}>
              <div className="relative aspect-[16/10] overflow-hidden md:aspect-[21/9]">
                <Image
                  src="/real-assets/campus-wide.jpg"
                  alt="The Pine Hills campus buildings in Abbottabad"
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </Parallax>
            <div className="absolute bottom-0 left-0 flex flex-col gap-1 bg-pine-950 px-6 py-5 text-cream md:px-8">
              <p className="display-tight text-3xl font-semibold text-gold md:text-4xl">2021</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/60">
                Established · Kalapul, Murree Rd
              </p>
            </div>
            <p className="absolute -top-5 right-0 hidden bg-gold px-5 py-3 font-serif text-sm italic text-pine-950 md:block">
              &ldquo;Where compassion meets excellence.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* 02 · Mission & Vision: two serif pillars */}
      <section aria-labelledby="mission-vision" className="bg-cream pb-24 md:pb-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="01" title="Mission & Vision" />
          <div className="mt-10 grid gap-px border border-line-light bg-line-light md:grid-cols-2">
            <Reveal className="bg-cream p-8 md:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-3">Mission</p>
              <h2 id="mission-vision" className="mt-5 font-serif text-3xl font-light leading-tight text-pine-900 md:text-4xl">
                What we do, every single day.
              </h2>
              <span className="mt-6 block h-px w-16 bg-gold" aria-hidden />
              <p className="mt-6 font-serif text-lg italic leading-relaxed text-pine-800">{content['mission']}</p>
            </Reveal>
            <Reveal delay={120} className="bg-cream-2 p-8 md:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-3">Vision</p>
              <h3 className="mt-5 font-serif text-3xl font-light leading-tight text-pine-900 md:text-4xl">
                Where we are headed.
              </h3>
              <span className="mt-6 block h-px w-16 bg-gold" aria-hidden />
              <p className="mt-6 font-serif text-lg italic leading-relaxed text-pine-800">{content['vision']}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03 · Values: numbered 01-04 grid with gold hover border */}
      <section aria-labelledby="values" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="02" title="What we stand for" />
              <SplitText
                text="Four values, taught and tested."
                as="h2"
                stagger={70}
                className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Values at Pine Hills are not wall posters. They are grading criteria, dress codes, ward conduct, and
                the standard every patient should feel.
              </p>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal
                key={v.title}
                as="article"
                delay={i * 90}
                className="group flex h-full flex-col border border-line-light bg-cream p-7 transition-colors duration-500 hover:border-gold"
              >
                <p className="display-tight text-5xl font-semibold text-gold-3/50 transition-colors duration-500 group-hover:text-gold-3">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="display-tight mt-8 text-2xl font-medium text-pine-900">{v.title}</h3>
                <span className="mt-4 block h-px w-10 bg-gold transition-all duration-500 group-hover:w-16" aria-hidden />
                <p className="mt-5 flex-1 text-sm leading-relaxed text-pine-700">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · History: vertical timeline with year markers */}
      <section aria-labelledby="history" className="bg-cream py-24 md:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:px-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div className="lg:sticky lg:top-36 lg:self-start">
            <SectionLabel index="03" title="Our story" />
            <SplitText
              text="Four decades in the making."
              as="h2"
              stagger={70}
              className="mt-8 font-serif text-[clamp(2.2rem,4.6vw,4rem)] font-light leading-[1.05] text-pine-900"
            />
            <Reveal delay={180}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-pine-700">
                Pine Hills did not appear overnight. It stands on a forty-year education career, a family&apos;s
                philosophy of discipline and care, and the trust of Abbottabad.
              </p>
            </Reveal>
            <Reveal delay={240} className="mt-8">
              <p className="display-tight text-6xl font-semibold text-gold-3 md:text-7xl">
                <Counter value={40} suffix="+" />
              </p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-pine-500">
                Years of leadership in education
              </p>
            </Reveal>
          </div>
          <div className="relative">
            <span className="absolute bottom-4 left-[7px] top-4 w-px bg-line-light sm:left-[calc(9rem+7px)]" aria-hidden />
            <ol className="space-y-12">
              {HISTORY.map((h, i) => (
                <Reveal as="li" key={h.year + h.title} delay={i * 80} className="relative pl-10 sm:pl-[calc(9rem+2.5rem)]">
                  <span
                    className="absolute left-0 top-2 h-[15px] w-[15px] rounded-full border-2 border-gold bg-cream sm:left-36"
                    aria-hidden
                  />
                  <p className="display-tight text-sm font-semibold uppercase tracking-[0.2em] text-gold-3 sm:absolute sm:left-0 sm:top-1 sm:w-36 sm:text-base">
                    {h.year}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-pine-900 sm:mt-0">{h.title}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-pine-700 sm:text-base">{h.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 05 · Leadership preview: 3 editorial profile cards */}
      <section aria-labelledby="leadership" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="04" title="Leadership" />
              <SplitText
                text="The people behind the promise."
                as="h2"
                stagger={70}
                className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Over four decades of combined devotion to education, now devoted to healthcare&apos;s next generation.
              </p>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {shownLeaders.map((leader, i) => (
              <Reveal key={leader.id} as="article" delay={i * 110} className="group flex h-full flex-col">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  {leader.photo ? (
                    <Image
                      src={leader.photo}
                      alt={`${leader.name}, ${leader.role} of Pine Hills INAHS`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <p className="display-tight text-7xl font-semibold text-pine-300">{leader.initials}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col border-x border-b border-line-light bg-cream p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold-3">{leader.role}</p>
                  <h3 className="display-tight mt-3 text-2xl font-medium text-pine-900">{leader.name}</h3>
                  {leader.title && (
                    <p className="mt-1 text-xs uppercase tracking-[0.16em] text-pine-500">{leader.title}</p>
                  )}
                  <span className="my-5 block h-px w-10 bg-gold" aria-hidden />
                  {leader.bio && (
                    <p className="flex-1 font-serif text-sm italic leading-relaxed text-pine-800">
                      &ldquo;{leader.bio}&rdquo;
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 06 · Board of Governors teaser */}
      <section aria-labelledby="board" className="dark-zone bg-pine-950 py-20 text-cream md:py-28">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start gap-10 px-5 md:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <SectionLabel index="05" title="Governance" tone="dark" />
            <SplitText
              text="Guided by a board that answers for quality."
              as="h2"
              stagger={60}
              className="display-tight mt-8 max-w-3xl text-[clamp(2rem,4.6vw,4rem)] font-semibold"
            />
            <Reveal delay={180}>
              <p className="mt-6 max-w-2xl font-serif text-lg italic leading-relaxed text-cream/75">
                Chaired by the Chief Executive, with members from HERA KP, Khyber Medical University, and senior
                clinicians from Abbottabad&apos;s hospitals. Accountability is built into the institute&apos;s
                constitution.
              </p>
            </Reveal>
          </div>
          <Reveal delay={220} className="shrink-0 border border-gold/40 bg-pine-900 px-10 py-8 text-center">
            <p className="display-tight text-6xl font-semibold text-gold md:text-7xl">
              <Counter value={boardCount} />
            </p>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/60">
              Members on the Board of Governors
            </p>
            <Link
              href="/faculty"
              className="group mt-6 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-gold"
            >
              Meet the full board
              <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
