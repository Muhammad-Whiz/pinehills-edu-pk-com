'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { SplitText } from '@/components/motion/split-text'
import { SITE } from '@/lib/site'

const EXPLORE = [
  { href: '/about', label: 'About' },
  { href: '/faculty', label: 'Leadership & Board' },
  { href: '/recognition', label: 'Recognition & Affiliation' },
  { href: '/welfare', label: 'Student Welfare Hub' },
  { href: '/apply', label: 'Apply Online' },
  { href: '/contact', label: 'Contact' },
]

const PROGRAM_LINKS = [
  { href: '/academics', label: 'Academic Programmes' },
  { href: '/academics#nursing', label: 'Nursing' },
  { href: '/academics#allied-health', label: 'Allied Health Sciences' },
  { href: '/admissions', label: 'Admissions' },
  { href: '/admissions/fee-structure', label: 'Fee Structure' },
  { href: '/campus-life', label: 'Campus Life' },
]

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname.startsWith('/admin')) return null

  return (
    <footer className="mt-auto bg-pine-950 text-cream">
      {/* Giant type footer (Studio Freight identity) */}
      <div className="overflow-hidden px-5 pt-14 md:px-10" aria-hidden>
        <SplitText
          text="PINE HILLS"
          as="div"
          stagger={90}
          className="display-tight stroke-text select-none text-[clamp(4rem,17vw,17rem)] font-semibold leading-[0.85]"
        />
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pb-10 pt-12 md:grid-cols-2 md:px-10 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Image src="/real-assets/logo.png" alt="Pine Hills INAHS logo" width={40} height={40} sizes="40px" className="h-10 w-10 object-contain" />
            <div className="leading-tight">
              <p className="display-tight text-lg font-medium">Pine Hills</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-cream/60">
                Institute of Nursing
                <br />
                & Allied Health Sciences
              </p>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-cream/70">
            A premier KMU-affiliated institution dedicated to excellence in nursing and allied health education, bridging
            theory and practice since 2021.
          </p>
          <p className="text-xs uppercase tracking-[0.16em] text-cream/50">Established 2021 · Abbottabad · Pakistan</p>
          <a
            href="https://www.facebook.com/pinehills.edu.pk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-2"
          >
            Facebook
            <span aria-hidden>↗</span>
          </a>
        </div>

        <nav aria-label="Footer explore">
          <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">Explore</h3>
          <ul className="space-y-2.5">
            {EXPLORE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-cream/75 transition-colors hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Footer programmes">
          <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">Academic Programmes</h3>
          <ul className="space-y-2.5">
            {PROGRAM_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-cream/75 transition-colors hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">Institutional Contact</h3>
          <ul className="space-y-3 text-sm text-cream/75">
            <li>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-cream/50">Telephone</span>
              <a href="tel:0992390409" className="hover:text-gold">0992-390409</a>
              {' · '}
              <a href="tel:+923405999665" className="hover:text-gold">+92 340 599 9665</a>
            </li>
            <li>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-cream/50">Correspondence</span>
              <a href="mailto:pinehillsahs@gmail.com" className="hover:text-gold">pinehillsahs@gmail.com</a>
              <span className="block text-xs text-cream/50">Prospectus requests & admission enquiries.</span>
            </li>
            <li>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-cream/50">Campus</span>
              Pine Hills Kalapul, Murree Rd, Abbottabad, 22010
              <a href="https://maps.google.com/?q=Pine+Hills+Kalapul+Murree+Rd+Abbottabad" target="_blank" rel="noopener noreferrer" className="ml-2 text-gold hover:text-gold-2">
                Open in maps ↗
              </a>
            </li>
            <li>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-cream/50">Working hours</span>
              Monday - Saturday, 08:00 AM - 03:00 PM · Sunday off
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-5 pb-8 md:px-10">
        <div className="rule flex flex-col gap-3 border-t border-line-dark pt-6 text-xs text-cream/50 md:flex-row md:items-center md:justify-between">
          <p>© 2026 {SITE.fullName}, Abbottabad. All rights reserved.</p>
          <p>Affiliated with Khyber Medical University · PNC Registered · HERA KP</p>
          <p>
            Designed & developed by{' '}
            <a href="https://muhammadwhiz.vercel.app" target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-2">
              Muhammad Whiz
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
