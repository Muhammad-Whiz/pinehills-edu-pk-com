import Image from 'next/image'
import { Reveal } from '@/components/motion/reveal'
import { ACCREDITATIONS } from '@/lib/site'

// Accreditation ticker (gold on pine, Locomotive identity). Server component.
export function AccreditationStrip() {
  const items = [...ACCREDITATIONS, ...ACCREDITATIONS]
  return (
    <section aria-label="Recognitions and affiliations" className="border-y border-line-dark bg-pine-900 py-5">
      <div className="marquee-wrap overflow-hidden">
        <div className="marquee-track slow">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              {items.map((item, i) => (
                <span
                  key={`${item}-${i}`}
                  className="flex items-center gap-3 px-7 text-[13px] font-semibold uppercase tracking-[0.22em] text-gold"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Partner logo grid (Polestar identity: quiet, formal, spaced).
export function RecognitionGrid({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark'
  return (
    <Reveal className="grid grid-cols-2 gap-px overflow-hidden border sm:grid-cols-3 lg:grid-cols-6" delay={100}>
      {[
        { src: '/real-assets/partners/kmu-logo.png', alt: 'Khyber Medical University' },
        { src: '/real-assets/partners/pnc-logo.png', alt: 'Pakistan Nursing and Midwifery Council' },
        { src: '/real-assets/partners/phc-logo.png', alt: 'Pakistan Nursing Council' },
        { src: '/real-assets/partners/hera-logo.png', alt: 'Healthcare Regulation Authority KP' },
        { src: '/real-assets/partners/ahpc-logo.png', alt: 'Allied Health Professional Council' },
        { src: '/real-assets/partners/hec-logo.png', alt: 'Higher Education Commission' },
      ].map((p) => (
        <div
          key={p.alt}
          className={`flex h-28 items-center justify-center p-4 ${
            dark ? 'bg-pine-900' : 'bg-cream'
          }`}
        >
          <Image src={p.src} alt={p.alt} width={120} height={60} sizes="120px" className="max-h-14 w-auto object-contain opacity-80 grayscale transition-all duration-500 hover:grayscale-0" />
        </div>
      ))}
    </Reveal>
  )
}
