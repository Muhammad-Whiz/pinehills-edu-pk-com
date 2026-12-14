import { getSiteContent } from '@/lib/site'
import { PageHero, SectionLabel } from '@/components/site/page-hero'
import { SplitText } from '@/components/motion/split-text'
import { Reveal } from '@/components/motion/reveal'
import { ContactForm } from '@/components/site/contact-form'
import { CtaBand, DispatchBand } from '@/components/site/cta-band'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Contact',
  description:
    'Contact Pine Hills INAHS Abbottabad: telephone, email, campus address at Kalapul Murree Road, working hours, Facebook page, and a direct message form answered within one working day.',
}

// Split layout identity: the page itself is the split. Dark pine carries the
// institutional details; cream carries the working form. No card nesting.
export default async function ContactPage() {
  const content = await getSiteContent()
  const phone1 = content['contact.phone1']
  const phone2 = content['contact.phone2']
  const email = content['contact.email']
  const address = content['contact.address']
  const hours = content['contact.hours']
  const maps = content['contact.maps']
  const facebook = content['social.facebook']

  const telHref = (raw: string) => `tel:${raw.replace(/[^+\d]/g, '')}`

  return (
    <>
      <PageHero
        kicker="Institutional Contact"
        title="Visitors are welcome during working hours."
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
        tone="pine"
      />

      {/* 01 · The split: details left, form right */}
      <section aria-label="Contact details and form" className="grid lg:grid-cols-2">
        <div className="bg-pine-950 text-cream">
          <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 lg:ml-auto lg:max-w-[840px] lg:px-16 lg:py-24">
            <SectionLabel index="01" title="Reach the institute" tone="dark" />
            <SplitText
              text="Direct lines. Real people."
              as="h2"
              stagger={70}
              className="display-tight mt-8 text-[clamp(2rem,4.5vw,3.6rem)] font-semibold"
            />

            <div className="mt-12 space-y-0">
              <Reveal className="border-t border-line-dark py-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Telephone</p>
                <div className="mt-3 flex flex-col gap-1.5">
                  <a href={telHref(phone1)} className="display-tight text-2xl font-medium text-cream transition-colors hover:text-gold md:text-3xl">
                    {phone1}
                  </a>
                  <a href={telHref(phone2)} className="display-tight text-2xl font-medium text-cream transition-colors hover:text-gold md:text-3xl">
                    {phone2}
                  </a>
                </div>
              </Reveal>

              <Reveal delay={60} className="border-t border-line-dark py-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Correspondence</p>
                <a href={`mailto:${email}`} className="mt-3 inline-block font-serif text-xl italic text-cream transition-colors hover:text-gold md:text-2xl">
                  {email}
                </a>
                <p className="mt-2 text-xs text-cream/50">Prospectus requests &amp; admission enquiries</p>
              </Reveal>

              <Reveal delay={120} className="border-t border-line-dark py-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Campus</p>
                <p className="mt-3 max-w-md font-serif text-xl italic leading-relaxed text-cream md:text-2xl">
                  {address}
                </p>
                <a
                  href={maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-4 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-gold"
                >
                  Open in maps
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
                    <path d="M4 12L12 4M12 4H6M12 4v6" className="stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="h-px w-8 bg-gold transition-all duration-300 group-hover:w-14" aria-hidden />
                </a>
              </Reveal>

              <Reveal delay={180} className="border-t border-line-dark py-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Working hours</p>
                <p className="mt-3 text-base text-cream/80">{hours}</p>
              </Reveal>

              <Reveal delay={240} className="border-y border-line-dark py-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Facebook</p>
                <a
                  href={facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 inline-flex items-center gap-3 text-sm font-semibold text-cream/80 transition-colors hover:text-gold"
                >
                  pinehills.edu.pk on Facebook
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
                    <path d="M4 12L12 4M12 4H6M12 4v6" className="stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </Reveal>
            </div>
          </div>
        </div>

        <div className="bg-cream">
          <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 lg:mr-auto lg:max-w-[840px] lg:px-16 lg:py-24">
            <SectionLabel index="02" title="Write to us" />
            <SplitText
              text="Send the office a message."
              as="h2"
              stagger={70}
              className="display-tight mt-8 text-[clamp(2rem,4.5vw,3.6rem)] font-semibold text-pine-900"
            />
            <Reveal delay={140}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-pine-700">
                The form below reaches the admission office directly. We reply within one working day, Monday to
                Saturday.
              </p>
            </Reveal>
            <Reveal delay={200} className="mt-10">
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 · Map note: big external link card */}
      <section aria-labelledby="map-note" className="bg-cream-2 py-24 md:py-32">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <SectionLabel index="03" title="Find the campus" />
          <Reveal className="mt-12">
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-8 border border-line-light bg-cream p-8 transition-colors duration-500 hover:border-gold md:flex-row md:items-center md:p-12"
              aria-label="Open Pine Hills Kalapul location in Google Maps (opens in a new tab)"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-3">Location</p>
                <h3 className="display-tight mt-4 text-3xl font-semibold text-pine-900 md:text-5xl">
                  Find us at Kalapul, Murree Road, Abbottabad.
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-pine-600">
                  Kalapul is a well-known landmark on Murree Road. Any rickshaw or taxi driver in Abbottabad can bring
                  you to the gate.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <span className="inline-flex h-14 items-center bg-pine-950 px-9 text-xs font-bold uppercase tracking-[0.16em] text-gold transition-colors group-hover:bg-pine-700">
                  Open in maps
                </span>
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-pine-500 transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-gold-3" aria-hidden>
                  <path d="M6 18L18 6M18 6H9M18 6v9" className="stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </a>
          </Reveal>
        </div>
      </section>

      <CtaBand />
      <DispatchBand />
    </>
  )
}
