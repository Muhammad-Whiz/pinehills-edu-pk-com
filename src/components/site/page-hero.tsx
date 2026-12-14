import Link from 'next/link'
import Image from 'next/image'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'

// Shared inner-page hero. Each page passes a tone so every page carries its
// own identity (owner requirement): pine = dark precision, cream = editorial.
type Props = {
  kicker: string
  title: string
  intro?: string
  crumbs: { label: string; href?: string }[]
  tone?: 'pine' | 'cream' | 'gold'
  image?: string
  children?: React.ReactNode
}

export function PageHero({ kicker, title, intro, crumbs, tone = 'pine', image, children }: Props) {
  const cream = tone !== 'pine'
  return (
    <section
      className={`relative overflow-hidden pt-[136px] md:pt-[150px] ${
        cream ? 'bg-cream text-pine-900' : 'bg-pine-950 text-cream'
      }`}
    >
      {image && (
        <div className="absolute inset-0 opacity-[0.16]" aria-hidden>
          <Image src={image} alt="" fill sizes="100vw" className="h-full w-full object-cover" />
        </div>
      )}
      {tone === 'gold' && (
        <div className="aurora" aria-hidden>
          <div className="absolute left-[10%] top-[20%] h-80 w-80 rounded-full bg-gold/40 blur-3xl" />
          <div className="absolute right-[15%] bottom-[10%] h-72 w-72 rounded-full bg-gold-2/30 blur-3xl" />
        </div>
      )}
      <div className="relative mx-auto max-w-[1600px] px-5 pb-16 md:px-10 md:pb-24">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-2">
              {c.href ? (
                <Link href={c.href} className="opacity-60 transition-opacity hover:opacity-100">
                  {c.label}
                </Link>
              ) : (
                <span className={cream ? 'text-gold-3' : 'text-gold'}>{c.label}</span>
              )}
              {i < crumbs.length - 1 && <span aria-hidden className="opacity-40">/</span>}
            </span>
          ))}
        </nav>
        <p className={`mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] ${cream ? 'text-gold-3' : 'text-gold'}`}>
          <span className="h-px w-10 bg-gold" aria-hidden />
          {kicker}
        </p>
        <SplitText
          text={title}
          as="h1"
          stagger={80}
          className={`display-tight max-w-5xl text-[clamp(2.6rem,7vw,6.5rem)] font-semibold ${cream ? 'text-pine-900' : 'text-cream'}`}
        />
        {intro && (
          <Reveal delay={220}>
            <p className={`mt-8 max-w-2xl text-lg leading-relaxed ${cream ? 'text-pine-700' : 'text-cream/75'}`}>{intro}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  )
}

// Small-caps section label with rule + index number (editorial identity).
export function SectionLabel({
  index,
  title,
  tone = 'light',
  className = '',
}: {
  index?: string
  title: string
  tone?: 'light' | 'dark'
  className?: string
}) {
  const dark = tone === 'dark'
  return (
    <Reveal className={`flex items-center gap-4 ${className}`}>
      {index && (
        <span className={`text-[11px] font-semibold tracking-[0.2em] ${dark ? 'text-gold' : 'text-gold-3'}`}>
          {index}
        </span>
      )}
      <span className={`h-px w-12 ${dark ? 'bg-gold/60' : 'bg-gold-3/60'}`} aria-hidden />
      <span
        className={`text-[11px] font-semibold uppercase tracking-[0.3em] ${dark ? 'text-cream/70' : 'text-pine-600'}`}
      >
        {title}
      </span>
    </Reveal>
  )
}
