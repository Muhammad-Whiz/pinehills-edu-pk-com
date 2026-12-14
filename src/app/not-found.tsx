import Link from 'next/link'

export const metadata = {
  title: 'Page Not Found',
}

// Dark pine 404: huge stroke type, one honest serif line, two exits.
// Footer still renders (no CTA band here by design).
export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-pine-950 pt-[136px] text-cream">
      <div className="aurora animate-[aurora_14s_ease-in-out_infinite_alternate]" aria-hidden>
        <div className="absolute left-[10%] top-[20%] h-96 w-96 rounded-full bg-pine-500/40 blur-3xl" />
        <div className="absolute bottom-[10%] right-[10%] h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-24 md:px-10">
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
          <span className="h-px w-10 bg-gold" aria-hidden />
          Error · Page not found
        </p>

        <p
          className="display-tight mt-8 select-none text-[clamp(6rem,26vw,20rem)] font-semibold leading-[0.85] stroke-text"
          aria-hidden
        >
          404
        </p>

        <h1 className="sr-only">Page not found</h1>
        <p className="mt-6 max-w-2xl font-serif text-2xl italic leading-snug text-cream/85 md:text-4xl">
          This page wandered off the ward.
        </p>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/60">
          The link is old, mistyped, or the page has been retired. The rest of the institute is exactly where you left
          it.
        </p>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="inline-flex h-14 items-center bg-gold px-10 text-sm font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
          >
            Back to home
          </Link>
          <Link
            href="/admissions"
            className="inline-flex h-14 items-center border border-cream/30 px-10 text-sm font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:border-gold hover:text-gold"
          >
            Explore admissions
          </Link>
        </div>
      </div>
    </section>
  )
}
