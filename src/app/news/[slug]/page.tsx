import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function getPost(slug: string) {
  return db.newsPost.findUnique({ where: { slug } }).catch(() => null)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post || !post.published) return { title: 'Story not found' }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      images: post.image ? [post.image] : undefined,
    },
  }
}

const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post || !post.published) notFound()

  const paragraphs = post.body
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <>
      {/* Article hero: dark, editorial, cinematic */}
      <section className="relative overflow-hidden bg-pine-950 pt-[136px] text-cream md:pt-[150px]">
        <div className="relative mx-auto max-w-[1600px] px-5 pb-14 md:px-10 md:pb-20">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
            <Link href="/" className="opacity-60 transition-opacity hover:opacity-100">
              Home
            </Link>
            <span aria-hidden className="opacity-40">/</span>
            <Link href="/news" className="opacity-60 transition-opacity hover:opacity-100">
              News
            </Link>
            <span aria-hidden className="opacity-40">/</span>
            <span className="text-gold">Story</span>
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <span className="bg-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-pine-950">
              {post.category}
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cream/60">
              {fmtDate(post.date)} · {post.readMins} min read
            </span>
          </div>
          <SplitText
            text={post.title}
            as="h1"
            stagger={60}
            className="mt-8 max-w-5xl font-serif text-[clamp(2.2rem,5.5vw,4.8rem)] font-light leading-[1.06] text-cream"
          />
          <Reveal delay={250}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cream/70">{post.excerpt}</p>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
              By {post.author} · Pine Hills INAHS
            </p>
          </Reveal>
        </div>
      </section>

      {/* Article image band */}
      {post.image && (
        <section aria-label="Article image" className="bg-pine-950 pb-20 md:pb-28">
          <div className="mx-auto max-w-[1600px] px-5 md:px-10">
            <Parallax speed={0.06}>
              <div className="relative aspect-[16/9] overflow-hidden md:aspect-[21/9]">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  priority
                />
              </div>
            </Parallax>
          </div>
        </section>
      )}

      {/* Article body */}
      <article className="bg-cream py-20 md:py-28">
        <div className="mx-auto max-w-[760px] px-5 md:px-10">
          {paragraphs.map((para, i) => (
            <Reveal key={i} delay={40}>
              <p
                className={
                  i === 0
                    ? 'font-serif text-xl leading-relaxed text-pine-900 md:text-2xl'
                    : 'mt-8 text-base leading-[1.85] text-pine-800 md:text-lg'
                }
              >
                {para}
              </p>
            </Reveal>
          ))}

          <Reveal className="mt-16 border-t border-line-light pt-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <Link
                href="/news"
                className="group inline-flex items-center gap-4 text-sm font-bold uppercase tracking-[0.16em] text-pine-900"
              >
                <span aria-hidden>←</span>
                Back to all news
                <span className="h-px w-10 bg-gold transition-all duration-300 group-hover:w-16" aria-hidden />
              </Link>
              <Link
                href="/apply"
                className="inline-flex h-12 items-center bg-gold px-8 text-xs font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
              >
                Apply to Pine Hills
              </Link>
            </div>
          </Reveal>
        </div>
      </article>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
