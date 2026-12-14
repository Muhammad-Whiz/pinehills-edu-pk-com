'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

// Honest application error screen: shows the real message, never hides it.
export default function AppErrorPage({ error }: { error: Error & { digest?: string } }) {
  const router = useRouter()

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-pine-950 pt-[136px] text-cream">
      <div className="aurora animate-[aurora_14s_ease-in-out_infinite_alternate]" aria-hidden>
        <div className="absolute left-[10%] top-[20%] h-96 w-96 rounded-full bg-maroon/30 blur-3xl" />
        <div className="absolute bottom-[10%] right-[10%] h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-24 md:px-10">
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
          <span className="h-px w-10 bg-gold" aria-hidden />
          Unexpected error
        </p>

        <h1 className="display-tight mt-8 max-w-4xl text-[clamp(2.6rem,7vw,6rem)] font-semibold">
          Something broke on our side.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/70">
          The page hit an error while loading. It is our fault, not yours. Retry below; if it keeps happening, call the
          office at 0992-390409 and we will sort it out.
        </p>

        <p className="mt-8 max-w-2xl break-words border border-line-dark bg-pine-900/60 px-5 py-4 font-mono text-xs leading-relaxed text-cream/60">
          {error.message || 'Unknown error'}
          {error.digest ? ` · digest: ${error.digest}` : ''}
        </p>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex h-14 min-h-[44px] items-center bg-gold px-10 text-sm font-bold uppercase tracking-[0.16em] text-pine-950 transition-colors hover:bg-gold-2"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-14 min-h-[44px] items-center border border-cream/30 px-10 text-sm font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:border-gold hover:text-gold"
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}
