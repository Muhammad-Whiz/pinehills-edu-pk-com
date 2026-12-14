import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'
import { getSiteContent, ACCREDITATIONS } from '@/lib/site'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'
import { Counter } from '@/components/motion/counter'
import { Magnetic } from '@/components/motion/magnetic'
import { Marquee } from '@/components/motion/marquee'
import { SectionLabel } from '@/components/site/page-hero'
import { AccreditationStrip, RecognitionGrid } from '@/components/site/recognition'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [content, programs, stats, news] = await Promise.all([
    getSiteContent(),
    db.program.findMany({ where: { published: true }, orderBy: { order: 'asc' } }).catch(() => []),
    db.stat.findMany({ orderBy: { order: 'asc' } }).catch(() => []),
    db.newsPost.findMany({ where: { published: true }, orderBy: { date: 'desc' }, take: 3 }).catch(() => []),
  ])

  const heroLines = (content['hero.title'] || 'Where Compassion Meets Excellence.').split(' ')

  return (
    <>
      {/* 01 · HERO: cinematic campus film (Bang & Olufsen / Monolith identity) */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-pine-950 text-cream">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/hero-sunset.mp4"
          poster="/videos/hero-poster.jpg"
          preload="metadata"
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          aria-label="Campus film: Pine Hills at sunset"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-pine-950/80 via-pine-950/45 to-pine-950/90" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-r from-pine-950/60 via-transparent to-transparent" aria-hidden />

        {/* vertical edge label */}
        <p className="absolute right-6 top-1/2 hidden -translate-y-1/2 rotate-90 text-[10px] font-semibold uppercase tracking-[0.4em] text-cream/50 xl:block" aria-hidden>
          KMU Affiliated · Est. 2021 · Abbottabad
        </p>

        <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-5 pb-24 pt-[170px] md:px-10 md:pt-[200px]">
          <Reveal delay={100}>
            <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
              <span className="h-px w-12 bg-gold" aria-hidden />
              {content['hero.kicker']}
            </p>
          </Reveal>

          {/* Mixed-type kinetic display: Oswald uppercase + Fraunces italic gold */}
          <h1 className="display-tight rise-onload text-[clamp(3rem,9.5vw,10rem)] font-semibold" aria-label="Where Compassion Meets Excellence.">
            <span className="rise-mask"><span className="rise-item" style={{ animationDelay: '150ms' }}>{heroLines[0] || 'Where'}</span></span>
            <span className="rise-mask">
              <span className="rise-item" style={{ animationDelay: '260ms' }}>
                {heroLines[1] || 'Compassion'}{' '}
                <em className="font-serif normal-case italic font-light text-gold tracking-tight">{(heroLines[2] || 'Meets').toLowerCase()}</em>
              </span>
            </span>
            <span className="rise-mask"><span className="rise-item" style={{ animationDelay: '380ms' }}>{heroLines.slice(3).join(' ') || 'Excellence.'}</span></span>
          </h1>

          <div className="mt-10 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <Reveal delay={480}>
              <p className="max-w-xl text-base leading-relaxed text-cream/80 md:text-lg">{content['hero.sub']}</p>
            </Reveal>
            <Reveal delay={560} className="flex flex-wrap items-center gap-4">
              <Magnetic strength={0.3}>
                <Link
                  href="/apply"
                  className="inline-flex h-14 items-center bg-gold px-9 text-sm font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
                >
                  Apply Now
                </Link>
              </Magnetic>
              <Link
                href="/academics"
                className="inline-flex h-14 items-center border border-cream/30 px-9 text-sm font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:border-gold hover:text-gold"
              >
                Explore Programs
              </Link>
            </Reveal>
          </div>
        </div>

        {/* Hero stat strip */}
        <div className="relative border-t border-cream/15 bg-pine-950/40 backdrop-blur-sm">
          <div className="mx-auto grid max-w-[1600px] grid-cols-2 divide-x divide-cream/10 px-5 md:grid-cols-4 md:px-10">
            {stats.map((s) => (
              <div key={s.id} className="flex flex-col gap-1 py-6 pl-4 first:pl-0 md:py-7 md:pl-8">
                <span className="display-tight text-3xl font-semibold text-gold md:text-4xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/60">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="absolute bottom-32 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-cream/60 md:flex" aria-hidden>
          <span className="h-8 w-px overflow-hidden bg-cream/20">
            <span className="block h-3 w-px animate-[scroll-cue_2.2s_ease-in-out_infinite] bg-gold" />
          </span>
          Campus Film · Scroll
        </p>
      </section>

      {/* 02 · ACCREDITATION TICKER (Locomotive identity) */}
      <AccreditationStrip />

      {/* 03 · ABOUT: editorial paper (Aesop identity) */}
      <section className="bg-cream py-24 md:py-36">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:px-10 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col justify-center">
            <SectionLabel index="01" title="About Pine Hills" />
            <SplitText
              text="A premier institute for the caregivers of tomorrow."
              as="h2"
              stagger={65}
              className="mt-8 font-serif text-[clamp(2.2rem,4.6vw,4.2rem)] font-light leading-[1.05] text-pine-900"
            />
            <Reveal delay={200}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-pine-700">{content['about.body']}</p>
            </Reveal>
            <Reveal delay={280} className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="group inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-pine-900"
              >
                Read Our Story
                <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
              </Link>
              <Link href="/admissions" className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.16em] text-gold-3">
                Session 2026 Admissions Open →
              </Link>
            </Reveal>
          </div>
          <div className="relative">
            <Parallax speed={0.12} className="relative">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/real-assets/campus-library.jpg"
                  alt="Pine Hills library reading hall"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -left-4 bottom-8 hidden bg-pine-950 px-7 py-5 text-cream md:block lg:-left-10">
                <p className="display-tight text-3xl font-semibold text-gold">2021</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/60">Established</p>
              </div>
              <div className="absolute -right-3 top-8 hidden border border-gold bg-cream px-5 py-4 md:block" aria-hidden>
                <p className="font-serif text-sm italic text-pine-800">KMU Affiliated</p>
              </div>
            </Parallax>
          </div>
        </div>
      </section>

      {/* 04 · LEADERSHIP: cinematic portraits (Bang & Olufsen identity) */}
      <section className="dark-zone bg-pine-950 py-24 text-cream md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="02" title="Meet the Visionaries" tone="dark" />
              <SplitText text="The minds leading our journey." as="h2" stagger={80} className="display-tight mt-8 text-[clamp(2.4rem,5.5vw,5rem)] font-semibold" />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-cream/70">
                Four decades of education leadership devoted to one dream. An institution that shapes character,
                compassion, and commitment.
              </p>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-px bg-cream/10 md:grid-cols-3">
            {[
              {
                photo: '/real-assets/leader-mushtaq-ghani.jpg',
                role: 'Founder',
                name: 'Mr. Mushtaq Ahmed Ghani',
                title: '40+ years in education',
                quote: 'True education goes beyond classrooms. It nurtures character, compassion, and commitment.',
              },
              {
                photo: '/real-assets/leader-farzana-mushtaq.jpg',
                role: 'Chief Executive Officer',
                name: 'Mrs. Farzana Mushtaq',
                title: '36 years in education',
                quote: 'Knowledge, skill, and compassion come together to prepare future leaders in healthcare.',
              },
              {
                photo: '/real-assets/leader-harmain-ghani-v4.jpg',
                role: 'Executive Director',
                name: 'Mr. Harmain Ghani',
                title: 'Healthcare education leadership',
                quote: 'Every student has the ability to make a meaningful difference in the lives of others.',
              },
            ].map((leader, i) => (
              <Reveal key={leader.name} delay={i * 120} className="group relative overflow-hidden bg-pine-950">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={leader.photo}
                    alt={`${leader.name}, ${leader.role} of Pine Hills INAHS`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pine-950 via-pine-950/20 to-transparent" aria-hidden />
                </div>
                <div className="relative p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">{leader.role}</p>
                  <h3 className="display-tight mt-3 text-2xl font-medium">{leader.name}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-cream/50">{leader.title}</p>
                  <p className="mt-4 font-serif text-sm italic leading-relaxed text-cream/70">
                    &ldquo;{leader.quote}&rdquo;
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200} className="mt-8">
            <Link href="/faculty" className="group inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-gold">
              Meet the full leadership & board
              <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 05 · PROGRAMS: sticky scroll storytelling (Apple AirPods Pro identity) */}
      <section className="bg-cream-2 py-24 md:py-32" id="programs">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="grid gap-12 lg:grid-cols-[380px_1fr] lg:gap-20">
            <div className="lg:sticky lg:top-36 lg:self-start">
              <SectionLabel index="03" title="Our Departments" />
              <SplitText text="Eight programs. One mission." as="h2" stagger={80} className="display-tight mt-8 text-[clamp(2.2rem,4.5vw,4rem)] font-semibold text-pine-900" />
              <Reveal delay={160}>
                <p className="mt-6 max-w-sm text-base leading-relaxed text-pine-700">
                  Every program is KMU-affiliated, clinically grounded, and taught by faculty who have spent their
                  careers in hospitals and classrooms alike.
                </p>
              </Reveal>
              <Reveal delay={220} className="mt-8 space-y-3">
                <Link href="/academics#nursing" className="group flex items-center justify-between border border-line-light bg-cream px-5 py-4">
                  <span className="text-sm font-semibold uppercase tracking-[0.14em]">Nursing</span>
                  <span className="text-xs text-pine-500">02 programs →</span>
                </Link>
                <Link href="/academics#allied-health" className="group flex items-center justify-between border border-line-light bg-cream px-5 py-4">
                  <span className="text-sm font-semibold uppercase tracking-[0.14em]">Allied Health Sciences</span>
                  <span className="text-xs text-pine-500">03 programs →</span>
                </Link>
                <Link href="/academics#diplomas" className="group flex items-center justify-between border border-line-light bg-cream px-5 py-4">
                  <span className="text-sm font-semibold uppercase tracking-[0.14em]">Diplomas</span>
                  <span className="text-xs text-pine-500">03 programs →</span>
                </Link>
              </Reveal>
              <Reveal delay={280} className="mt-8">
                <Link href="/academics" className="group inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-pine-900">
                  View all programs
                  <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
                </Link>
              </Reveal>
            </div>

            <div className="space-y-6">
              {programs.map((p, i) => (
                <Reveal key={p.id} delay={i * 60}>
                  <article
                    className={`group grid overflow-hidden border transition-colors duration-500 md:grid-cols-[220px_1fr] ${
                      i % 2 === 0 ? 'border-line-light bg-cream' : 'border-line-dark bg-pine-950 text-cream'
                    }`}
                  >
                    <div className="relative h-48 overflow-hidden md:h-full md:min-h-[240px]">
                      <Image
                        src={p.image || '/real-assets/programs/bs-nursing.jpg'}
                        alt={p.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 220px"
                        className="object-cover transition-transform duration-700 group-hover:scale-108"
                      />
                    </div>
                    <div className="flex flex-col justify-between gap-6 p-7">
                      <div>
                        <div className="flex items-center justify-between">
                          <p className={`text-[10px] font-bold uppercase tracking-[0.3em] ${i % 2 === 0 ? 'text-gold-3' : 'text-gold'}`}>
                            {String(i + 1).padStart(2, '0')} · {p.department}
                          </p>
                          <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${i % 2 === 0 ? 'text-pine-500' : 'text-cream/50'}`}>
                            {p.level}
                          </p>
                        </div>
                        <h3 className="display-tight mt-3 text-2xl font-semibold md:text-3xl">{p.title}</h3>
                        <p className={`mt-3 max-w-lg text-sm leading-relaxed ${i % 2 === 0 ? 'text-pine-700' : 'text-cream/70'}`}>
                          {p.description}
                        </p>
                      </div>
                      <div className={`flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${i % 2 === 0 ? 'border-line-light' : 'border-line-dark'}`}>
                        <div className={`flex flex-wrap gap-x-6 gap-y-1 text-xs ${i % 2 === 0 ? 'text-pine-600' : 'text-cream/60'}`}>
                          <span>{p.duration}</span>
                          {p.feeTotal ? <span>Rs {p.feeTotal.toLocaleString('en-PK')}</span> : p.feeNote ? <span>{p.feeNote.split('·')[0]}</span> : null}
                        </div>
                        <Link
                          href={`/apply?program=${p.slug}`}
                          className={`text-xs font-bold uppercase tracking-[0.16em] ${i % 2 === 0 ? 'text-pine-900 hover:text-gold-3' : 'text-gold hover:text-gold-2'}`}
                        >
                          Apply →
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 06 · STATS: aurora gradient band (Linear / Stripe identity) */}
      <section className="relative overflow-hidden bg-pine-950 py-24 text-cream md:py-28">
        <div className="aurora animate-[aurora_14s_ease-in-out_infinite_alternate]" aria-hidden>
          <div className="absolute left-[8%] top-[10%] h-96 w-96 rounded-full bg-pine-500/50 blur-3xl" />
          <div className="absolute right-[10%] top-[30%] h-80 w-80 rounded-full bg-gold/25 blur-3xl" />
          <div className="absolute bottom-[5%] left-[40%] h-72 w-72 rounded-full bg-gold-2/20 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="04" title="Why Pine Hills" tone="dark" />
          <SplitText text="Excellence in nursing & allied health education." as="h2" stagger={70} className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.6rem)] font-semibold" />
          <Reveal delay={160}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/70">
              At Pine Hills Institute, we prepare future healthcare leaders with a strong foundation of knowledge,
              practical skills, and ethical values.
            </p>
          </Reveal>
          <div className="mt-16 grid grid-cols-2 gap-px bg-cream/10 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.id} delay={i * 90} className="bg-pine-950/80 p-8 md:p-10">
                <p className="display-tight text-5xl font-semibold text-gold md:text-6xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/60">{s.label}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-6 grid gap-px bg-cream/10 md:grid-cols-3">
            {[
              { name: 'Ayub Medical Complex', role: 'Tertiary-care teaching hospital' },
              { name: 'DHQ Hospital Abbottabad', role: 'District Headquarters Hospital' },
              { name: 'Islamic Dental College Hospital', role: 'Dental teaching hospital' },
            ].map((h, i) => (
              <Reveal key={h.name} delay={i * 80} className="bg-pine-950/80 p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-cream">{h.name}</p>
                <p className="mt-1 text-xs text-cream/50">{h.role}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 07 · CLINICAL JOURNEY: precise timeline (Polestar identity) */}
      <section className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div className="relative order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-5">
                <Parallax speed={0.18} className="overflow-hidden">
                  <div className="aspect-[3/4]">
                    <Image src="/real-assets/clinical-1.webp" alt="Clinical rotation ward practice" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
                  </div>
                </Parallax>
                <Parallax speed={-0.12} className="mt-12 overflow-hidden">
                  <div className="aspect-[3/4]">
                    <Image src="/real-assets/clinical-2.jpg" alt="Skills lab simulation training" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
                  </div>
                </Parallax>
              </div>
              <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-gold px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-pine-950">
                Skills Lab · Simulation · Anatomy · Computer
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <SectionLabel index="05" title="Hands-on Clinical Training" />
              <SplitText text="Learn where life happens. In real hospitals." as="h2" stagger={70} className="mt-8 font-serif text-[clamp(2rem,4vw,3.6rem)] font-light leading-[1.08] text-pine-900" />
              <Reveal delay={180}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-pine-700">
                  With strong affiliations at Ayub Medical Complex, DHQ Teaching Hospital, and IDC, our students rotate
                  through live wards, OTs, labs, and emergency departments. Developing professional confidence long
                  before graduation.
                </p>
              </Reveal>
              <div className="mt-10 space-y-0">
                {[
                  { stage: 'Sem 1-2', title: 'Foundations · Simulation Lab' },
                  { stage: 'Sem 3-4', title: 'Supervised Ward Observation · AMC' },
                  { stage: 'Sem 5-6', title: 'Rotations · OT · Emergency · DHQ' },
                  { stage: 'Sem 7-8', title: 'Independent Practice · Specialty · IDC' },
                ].map((row, i) => (
                  <Reveal key={row.stage} delay={i * 80}>
                    <div className="flex items-center justify-between border-t border-line-light py-5 last:border-b">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-3">{row.stage}</span>
                      <span className="text-right text-sm font-medium text-pine-900">{row.title}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
              <Reveal delay={300} className="mt-8">
                <Link href="/campus-life" className="group inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-pine-900">
                  Explore Campus Life
                  <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 08 · CAMPUS LIFE: kinetic gallery (Locomotive identity) */}
      <section className="overflow-hidden border-y border-line-light bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="06" title="Campus Life" />
              <SplitText text="A campus built for focus, friendship & growth." as="h2" stagger={60} className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.6rem)] font-semibold text-pine-900" />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Modern facilities, green spaces, and a supportive community designed for academic excellence and
                personal development.
              </p>
            </Reveal>
          </div>
        </div>
        <Marquee className="mt-14 border-y border-line-light py-4" slow>
          <span className="display-tight stroke-text-light mx-6 text-[clamp(3rem,8vw,7rem)] font-semibold">HOSTELS · LIBRARY · SKILL LABS · SPORTS · SOCIETIES · SEMINARS · </span>
        </Marquee>
        <div className="mx-auto mt-14 grid max-w-[1600px] grid-cols-2 gap-4 px-5 md:grid-cols-4 md:px-10">
          {[
            { src: '/real-assets/campus-inhas.jpg', label: 'Separate Hostels · 24/7 Security', span: 'row-span-2 aspect-[3/4]' },
            { src: '/real-assets/campus-library.jpg', label: 'Library & e-Library', span: 'aspect-square' },
            { src: '/real-assets/campus-lab.jpg', label: 'Modern Skill Labs', span: 'aspect-square' },
            { src: '/real-assets/campus-sports.jpg', label: 'Sports & Societies', span: 'aspect-[4/3]' },
            { src: '/real-assets/campus-wide.jpg', label: 'Green & Peaceful Campus', span: 'aspect-[4/3]' },
            { src: '/real-assets/event-1.webp', label: 'Capping & Pledge Ceremony', span: 'aspect-[4/3]' },
            { src: '/real-assets/event-3.webp', label: 'Seminars & Workshops', span: 'aspect-square' },
          ].map((item, i) => (
            <Reveal key={item.src + i} delay={i * 70} className={i === 0 ? 'row-span-2' : ''}>
              <Link href="/campus-life" className="group relative block h-full overflow-hidden">
                <div className={`relative ${item.span}`}>
                  <Image
                    src={item.src}
                    alt={item.label}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-pine-950/0 transition-colors duration-500 group-hover:bg-pine-950/35" aria-hidden />
                  <p className="absolute inset-x-3 bottom-3 translate-y-3 text-[10px] font-bold uppercase tracking-[0.18em] text-cream opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    {item.label}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-[1600px] px-5 md:px-10">
          <Reveal>
            <Link href="/campus-life" className="group inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-pine-900">
              Discover campus life
              <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 09 · RECOGNITION: formal credentials (Polestar identity) */}
      <section className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="07" title="Recognition & Affiliations" />
              <SplitText text="Credentials that travel with you." as="h2" stagger={70} className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900" />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Every degree and diploma is anchored in official recognition. The university that awards it, the
                councils that regulate it, and the hospitals that train it.
              </p>
            </Reveal>
          </div>
          <div className="mt-14">
            <RecognitionGrid />
          </div>
          <Reveal delay={150} className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/recognition" className="group inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-pine-900">
              Explore every affiliation
              <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
            </Link>
            <span className="text-xs uppercase tracking-[0.16em] text-pine-500">Verified relationships · precise language</span>
          </Reveal>
        </div>
      </section>

      {/* 10 · NEWS: crisp editorial cards (Stripe identity) */}
      <section className="border-t border-line-light bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex items-end justify-between gap-6">
            <div>
              <SectionLabel index="08" title="Latest News" />
              <SplitText text="Insights & updates from Pine Hills." as="h2" stagger={65} className="display-tight mt-8 text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900" />
            </div>
            <Reveal delay={120}>
              <Link href="/news" className="hidden shrink-0 border border-pine-900 px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-pine-900 transition-colors hover:bg-pine-900 hover:text-cream md:inline-flex">
                All news
              </Link>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {news.map((post, i) => (
              <Reveal key={post.id} delay={i * 100}>
                <Link href={`/news/${post.slug}`} className="group flex h-full flex-col border border-line-light bg-cream transition-shadow duration-500 hover:shadow-[0_20px_60px_-20px_rgba(16,42,35,0.25)]">
                  {post.image && (
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image src={post.image} alt={post.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      <span className="absolute left-4 top-4 bg-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-pine-950">
                        {post.category}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs text-pine-500">
                      {new Date(post.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })} · {post.readMins} min read
                    </p>
                    <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-pine-900 transition-colors group-hover:text-gold-3">
                      {post.title}
                    </h3>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-pine-600">{post.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pine-900">
                      Continue reading
                      <span aria-hidden>→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11 · CTA (RIMOWA / B&O identity) + 12 · Dispatch (Stripe identity) */}
      <CtaBand deadline={content['cta.deadline']} />
      <DispatchBand />
    </>
  )
}
