import Link from 'next/link'
import Image from 'next/image'
import { Reveal } from '@/components/motion/reveal'
import { Magnetic } from '@/components/motion/magnetic'
import { SectionLabel } from '@/components/site/page-hero'
import { DispatchForm } from '@/components/site/dispatch-form'

// Admissions CTA band (RIMOWA / Bang & Olufsen identity: full-bleed image,
// dark cinematic overlay, magnetic gold button). Shared across pages.
export function CtaBand({
  title = 'Apply Now for Fall 2026 Admissions',
  body = 'Limited seats available. Secure your future in Nursing and Allied Health Sciences at Pine Hills.',
  image = '/real-assets/nursing-college.jpg',
  deadline = 'LAST ADMISSION DATE: DECEMBER 15',
}: {
  title?: string
  body?: string
  image?: string
  deadline?: string
}) {
  return (
    <section className="relative overflow-hidden">
      <Image
        src={image}
        alt="Pine Hills nursing students in clinical practice"
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-pine-950/85 via-pine-950/70 to-pine-950/90" aria-hidden />
      <div className="relative mx-auto flex max-w-[1600px] flex-col items-center px-5 py-28 text-center text-cream md:py-36 md:px-10">
        <Reveal>
          <p className="mb-5 inline-flex items-center gap-3 rounded-full border border-gold/40 bg-gold/10 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            <span className="h-1.5 w-1.5 animate-[pulse-dot_2s_ease-in-out_infinite] rounded-full bg-gold" aria-hidden />
            Fall 2026 · Admissions Open
          </p>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="display-tight max-w-4xl text-[clamp(2.2rem,5.5vw,4.5rem)] font-semibold">{title}</h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/80">{body}</p>
        </Reveal>
        <Reveal delay={240} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Magnetic strength={0.3}>
            <Link
              href="/apply"
              className="inline-flex h-14 items-center bg-gold px-10 text-sm font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
            >
              Apply Online
            </Link>
          </Magnetic>
          <Link
            href="/contact"
            className="inline-flex h-14 items-center border border-cream/30 px-10 text-sm font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:border-gold hover:text-gold"
          >
            Talk to Admissions
          </Link>
        </Reveal>
        <Reveal delay={320}>
          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/50">{deadline}</p>
        </Reveal>
      </div>
    </section>
  )
}

// The Pine Hills Dispatch newsletter band (Stripe-style crisp UI on gold).
export function DispatchBand() {
  return (
    <section className="bg-gold text-pine-950" aria-label="Newsletter">
      <div className="mx-auto grid max-w-[1600px] items-center gap-8 px-5 py-14 md:grid-cols-2 md:px-10">
        <div>
          <SectionLabel index="" title="The Pine Hills Dispatch" tone="light" />
          <h2 className="display-tight mt-4 text-3xl font-semibold md:text-4xl">Admission alerts & campus news, quietly delivered.</h2>
          <p className="mt-3 max-w-md text-sm font-medium text-pine-800">
            Intake openings, merit lists and scholarship notices. Straight to your inbox, never any spam.
          </p>
        </div>
        <DispatchForm />
      </div>
    </section>
  )
}
