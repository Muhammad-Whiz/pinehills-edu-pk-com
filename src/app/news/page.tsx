import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'News & Insights',
  description:
    'Stories from the Pine Hills INAHS community: ceremonies, clinical education, healthcare education insights and campus announcements from Abbottabad.',
}

const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })

// Editorial list identity: one featured spread, then quiet ruled rows.
// Strict typography, no card noise.
export default async function NewsPage() {
  const posts = await db.newsPost
    .findMany({ where: { published: true }, orderBy: { date: 'desc' } })
    .catch(() => [])

  const [featured, ...rest] = posts

  return (
    <>
      <PageHero
        kicker="News & Insights"
        title="Stories from the Pine Hills community."
        intro="Announcements, healthcare education insights, and updates from campus, written by the people who live it."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'News' }]}
        tone="cream"
      />

      {featured && (
        <>
          {/* 01 · Featured story: large split spread */}
          <section aria-labelledby="featured" className="bg-cream pb-24 md:pb-32">
            <div className="mx-auto max-w-[1600px] px-5 md:px-10">
              <SectionLabel index="01" title="Featured story" />
              <Reveal className="mt-12">
                <Link
                  href={`/news/${featured.slug}`}
                  className="group grid overflow-hidden border border-line-light bg-cream transition-shadow duration-500 hover:shadow-[0_30px_80px_-30px_rgba(16,42,35,0.35)] lg:grid-cols-2"
                >
                  <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[480px]">
                    {featured.image && (
                      <Image
                        src={featured.image}
                        alt={featured.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                        priority
                      />
                    )}
                    <span className="absolute left-5 top-5 bg-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-pine-950">
                      {featured.category}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center p-8 md:p-12 lg:p-16">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pine-500">
                      {fmtDate(featured.date)} · {featured.readMins} min read
                    </p>
                    <h2 className="mt-5 font-serif text-3xl font-light leading-[1.12] text-pine-900 transition-colors duration-500 group-hover:text-gold-3 md:text-5xl">
                      {featured.title}
                    </h2>
                    <p className="mt-6 text-base leading-relaxed text-pine-700 md:text-lg">{featured.excerpt}</p>
                    <span className="mt-10 inline-flex items-center gap-4 text-xs font-bold uppercase tracking-[0.18em] text-pine-900">
                      Read the story
                      <span className="h-px w-12 bg-gold transition-all duration-300 group-hover:w-20" aria-hidden />
                    </span>
                    <p className="mt-8 text-[11px] uppercase tracking-[0.2em] text-pine-500">By {featured.author}</p>
                  </div>
                </Link>
              </Reveal>
            </div>
          </section>

          {/* 02 · More stories: editorial rows */}
          {rest.length > 0 && (
            <section aria-labelledby="more-stories" className="bg-cream-2 py-24 md:py-32">
              <div className="mx-auto max-w-[1600px] px-5 md:px-10">
                <SectionLabel index="02" title="More stories" />
                <SplitText
                  text="From the notice board & beyond."
                  as="h2"
                  stagger={65}
                  className="display-tight mt-8 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-semibold text-pine-900"
                />
                <div className="mt-12">
                  {rest.map((post, i) => (
                    <Reveal key={post.id} delay={i * 70}>
                      <Link
                        href={`/news/${post.slug}`}
                        className="group grid gap-6 border-t border-line-light py-10 transition-colors duration-500 last:border-b hover:bg-cream md:grid-cols-[170px_1fr_auto] md:items-baseline md:gap-10 md:px-4 lg:px-6"
                      >
                        <div>
                          <p className="text-sm font-semibold text-pine-900">{fmtDate(post.date)}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-pine-500">
                            {post.readMins} min read
                          </p>
                        </div>
                        <div>
                          <span className="inline-block border border-gold-2/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-3">
                            {post.category}
                          </span>
                          <h3 className="mt-3 font-serif text-2xl font-light leading-snug text-pine-900 transition-colors duration-500 group-hover:text-gold-3 md:text-3xl">
                            {post.title}
                          </h3>
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-pine-600 md:text-base">
                            {post.excerpt}
                          </p>
                        </div>
                        <span
                          className="hidden shrink-0 text-2xl text-pine-300 transition-all duration-500 group-hover:translate-x-1 group-hover:text-gold md:block"
                          aria-hidden
                        >
                          →
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {posts.length === 0 && (
        <section className="bg-cream py-24">
          <div className="mx-auto max-w-[1600px] px-5 md:px-10">
            <p className="border border-line-light bg-cream-2 p-10 text-center text-base text-pine-600">
              No stories published yet. The first dispatch is being written.
            </p>
          </div>
        </section>
      )}

      {/* 03 · Info strip: notices */}
      <section aria-label="Notices" className="border-t border-line-light bg-cream">
        <div className="mx-auto grid max-w-[1600px] gap-px bg-line-light md:grid-cols-3">
          {[
            { label: 'Admissions open', value: 'Apply before seats fill.' },
            { label: 'Merit lists', value: 'Displayed on notice board & website.' },
            { label: 'Classes begin', value: 'September for Fall intake.' },
          ].map((item) => (
            <Reveal key={item.label} className="bg-cream px-8 py-10">
              <p className="display-tight text-2xl font-semibold text-pine-900">{item.label}</p>
              <p className="mt-2 text-sm text-pine-600">{item.value}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
