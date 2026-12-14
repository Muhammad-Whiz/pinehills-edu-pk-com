import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'
import { FACILITIES, CAMPUS_IDENTITY } from '@/lib/site'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'
import { Marquee } from '@/components/motion/marquee'
import { GalleryFilter } from '@/components/site/gallery-filter'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Campus Life',
  description:
    'Life at Pine Hills INAHS Abbottabad: separate hostels, library and e-library, modern labs, sports and societies, green spaces, and the moments between classes that shape a caregiver.',
}

function CheckBullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-sm leading-relaxed text-pine-700">
      <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden>
        <path d="M4 10.5l3.5 3.5L16 6.5" className="stroke-gold-3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </li>
  )
}

// Kinetic gallery identity: alternating editorial facility spreads, a
// stroke-type marquee interlude, numbered identity rows and a filterable
// masonry pulled live from the database.
export default async function CampusLifePage() {
  const gallery = await db.galleryItem.findMany({ orderBy: { order: 'asc' } }).catch(() => [])

  return (
    <>
      <PageHero
        kicker="Campus Life"
        title="Live well. Learn harder."
        intro="A balanced environment where students focus on academics while enjoying a vibrant, supportive campus, from hostels and libraries to labs and green spaces."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Campus Life' }]}
        tone="cream"
      >
        <Reveal delay={280} className="mt-10">
          <Link
            href="/contact"
            className="inline-flex h-14 items-center bg-pine-950 px-10 text-sm font-bold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-pine-700"
          >
            Book a campus visit
          </Link>
        </Reveal>
      </PageHero>

      {/* 01 · Facilities: alternating editorial spreads */}
      <section aria-labelledby="facilities" className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="01" title="Facilities" />
          <SplitText
            text="Built for the work of studying care."
            as="h2"
            stagger={65}
            className="display-tight mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
          />
          <div className="mt-16 space-y-20 md:space-y-28">
            {FACILITIES.map((f, i) => {
              const flipped = i % 2 === 1
              return (
                <Reveal
                  as="article"
                  key={f.title}
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                >
                  <div className={flipped ? 'lg:order-2' : ''}>
                    <div className="relative">
                      <Parallax speed={0.08}>
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <Image
                            src={f.image}
                            alt={f.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover"
                          />
                        </div>
                      </Parallax>
                      <span
                        className="absolute -bottom-3 hidden bg-gold px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-pine-950 md:block"
                        style={flipped ? { left: 0 } : { right: 0 }}
                        aria-hidden
                      >
                        {String(i + 1).padStart(2, '0')} · Facility
                      </span>
                    </div>
                  </div>
                  <div className={flipped ? 'lg:order-1' : ''}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-3">
                      {String(i + 1).padStart(2, '0')} · {f.title}
                    </p>
                    <h3 className="mt-4 font-serif text-3xl font-light leading-tight text-pine-900 md:text-4xl">
                      {f.tagline}
                    </h3>
                    <span className="my-7 block h-px w-16 bg-gold" aria-hidden />
                    <ul className="space-y-3.5">
                      {f.points.map((point) => (
                        <CheckBullet key={point}>{point}</CheckBullet>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* 02 · Marquee interlude: stroke type */}
      <section aria-hidden className="border-y border-line-light bg-cream-2 py-6">
        <Marquee slow>
          <span className="display-tight stroke-text-light mx-6 text-[clamp(3rem,9vw,8rem)] font-semibold">
            CARE IN MOTION · EVERY SINGLE DAY · CARE IN MOTION · EVERY SINGLE DAY ·
          </span>
        </Marquee>
      </section>

      {/* 03 · Campus identity: numbered rows */}
      <section aria-labelledby="identity" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="02" title="Campus identity" />
              <SplitText
                text="The unwritten curriculum."
                as="h2"
                stagger={70}
                className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Dress code, societies, green quiet, support services and public events: the habits that turn students
                into professionals.
              </p>
            </Reveal>
          </div>
          <div className="mt-14">
            {CAMPUS_IDENTITY.map((row, i) => (
              <Reveal key={row.title} delay={i * 60}>
                <div className="group grid items-start gap-4 border-t border-line-light py-8 transition-colors duration-500 last:border-b hover:bg-cream md:grid-cols-[120px_1fr_1.6fr] md:items-baseline md:py-9">
                  <span className="display-tight text-4xl font-semibold text-gold-3/40 transition-colors duration-500 group-hover:text-gold-3 md:text-5xl">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="display-tight text-2xl font-medium text-pine-900 md:text-3xl">{row.title}</h3>
                  <p className="max-w-2xl text-sm leading-relaxed text-pine-700 md:text-base">{row.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Gallery: filterable masonry (client island) */}
      <section aria-labelledby="gallery" className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="03" title="Campus gallery" />
              <SplitText
                text="Moments from the Pine Hills year."
                as="h2"
                stagger={60}
                className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
              />
            </div>
            <Reveal delay={150}>
              <p className="max-w-md text-base leading-relaxed text-pine-700">
                Filter by category. Hover any frame for its story. Everything here was photographed on our own campus
                and in our partner hospitals.
              </p>
            </Reveal>
          </div>
          <div className="mt-14">
            <GalleryFilter
              items={gallery.map((g) => ({ id: g.id, title: g.title, category: g.category, image: g.image }))}
            />
          </div>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
