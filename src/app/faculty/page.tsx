import Image from 'next/image'
import { db } from '@/lib/db'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Counter } from '@/components/motion/counter'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Leadership & Governance',
  description:
    'Meet the leadership and Board of Governors of Pine Hills INAHS Abbottabad: four decades of education leadership guiding nursing and allied health education in Khyber Pakhtunkhwa.',
}

type Leader = {
  id: string
  name: string
  role: string
  title: string | null
  bio: string | null
  photo: string | null
  initials: string | null
}

// Studio Freight index-list identity: massive display names stacked as rows,
// portraits ghosting in on hover, full serif bios beneath each line.
export default async function FacultyPage() {
  const [leaders, board] = await Promise.all([
    db.facultyMember
      .findMany({ where: { isLeader: true, published: true }, orderBy: { order: 'asc' } })
      .catch(() => []),
    db.boardMember.findMany({ orderBy: { order: 'asc' } }).catch(() => []),
  ])

  return (
    <>
      <PageHero
        kicker="Leadership & Governance"
        title="Meet the visionaries."
        intro="The minds leading our journey, with over four decades of combined devotion to education."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Leadership' }]}
        tone="pine"
      />

      {/* 01 · Leadership index list */}
      <section aria-labelledby="leaders" className="bg-pine-950 pb-24 text-cream md:pb-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="01" title="The leadership" tone="dark" />
          <div className="mt-12">
            {leaders.map((leader: Leader, i) => (
              <Reveal
                as="article"
                key={leader.id}
                delay={i * 80}
                className="group relative border-t border-line-dark py-12 transition-colors duration-500 last:border-b hover:bg-pine-900/40 md:py-16"
              >
                <div className="grid gap-8 lg:grid-cols-[90px_1fr] lg:gap-12">
                  <p className="display-tight text-3xl font-semibold text-gold/50 transition-colors duration-500 group-hover:text-gold md:text-4xl">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">{leader.role}</p>
                    <h3
                      className="display-tight mt-4 text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.95] transition-colors duration-500 group-hover:text-gold"
                    >
                      {leader.name}
                    </h3>
                    {leader.title && (
                      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-cream/50">
                        {leader.title}
                      </p>
                    )}
                    {leader.bio && (
                      <blockquote className="mt-8 max-w-3xl border-l-2 border-gold/60 pl-6 font-serif text-lg italic leading-relaxed text-cream/75 md:text-xl">
                        &ldquo;{leader.bio}&rdquo;
                      </blockquote>
                    )}
                    {/* Inline portrait for touch devices */}
                    {leader.photo && (
                      <div className="relative mt-8 aspect-[4/3] w-full max-w-sm overflow-hidden lg:hidden">
                        <Image
                          src={leader.photo}
                          alt={`${leader.name}, ${leader.role} of Pine Hills INAHS`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 320px"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
                {/* Hover ghost portrait (desktop) */}
                {leader.photo && (
                  <div
                    className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block"
                    aria-hidden
                  >
                    <div className="relative h-56 w-44 translate-y-4 overflow-hidden opacity-0 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
                      <Image
                        src={leader.photo}
                        alt=""
                        fill
                        sizes="176px"
                        className="object-cover"
                      />
                      <span className="absolute inset-0 border border-gold/30" />
                    </div>
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Board of Governors: numbered register */}
      <section aria-labelledby="board" className="bg-pine-900 py-24 text-cream md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="02" title="Board of Governors" tone="dark" />
              <SplitText
                text="The register of governors."
                as="h2"
                stagger={70}
                className="display-tight mt-8 text-[clamp(2.2rem,5vw,4.4rem)] font-semibold"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-cream/70">
                Statutory oversight: the institute&apos;s own leadership alongside regulators, the university, and
                senior clinicians from Abbottabad&apos;s hospitals.
              </p>
            </Reveal>
          </div>
          <ol className="mt-14">
            {board.map((member, i) => (
              <Reveal
                as="li"
                key={member.id}
                delay={i * 60}
                className="group flex items-center justify-between gap-6 border-t border-line-dark py-6 last:border-b"
              >
                <div className="flex items-baseline gap-6 md:gap-10">
                  <span className="text-xs font-bold tracking-[0.2em] text-gold/70">{String(i + 1).padStart(2, '0')}</span>
                  <span className="display-tight text-xl font-medium transition-colors duration-500 group-hover:text-gold md:text-3xl">
                    {member.name}
                  </span>
                </div>
                <span className="shrink-0 border border-gold/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                  {member.role}
                </span>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={200} className="mt-12 flex flex-wrap items-center gap-10">
            <div>
              <p className="display-tight text-5xl font-semibold text-gold md:text-6xl">
                <Counter value={board.length} />
              </p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/60">
                Governors on the board
              </p>
            </div>
            <p className="max-w-md font-serif text-base italic leading-relaxed text-cream/60">
              The board convenes to review academics, clinical training quality, finances and student welfare. Every
              decision is minuted and answerable.
            </p>
          </Reveal>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
