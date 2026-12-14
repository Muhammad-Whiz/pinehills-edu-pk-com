'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { Marquee } from '@/components/motion/marquee'
import { Magnetic } from '@/components/motion/magnetic'
import { SITE } from '@/lib/site'

const LINKS = [
  { href: '/about', label: 'About', group: 'Institution' },
  { href: '/academics', label: 'Academics', group: 'Academics' },
  { href: '/campus-life', label: 'Campus Life', group: 'Experience' },
  { href: '/news', label: 'News', group: 'Discover' },
  { href: '/recognition', label: 'Recognition', group: 'Institution' },
  { href: '/welfare', label: 'Welfare', group: 'Discover' },
  { href: '/faculty', label: 'Leadership', group: 'Institution' },
  { href: '/contact', label: 'Contact', group: 'Discover' },
]

const TICKER_DEFAULT =
  'Session 2026 Admissions Open · Apply Now · Limited Seats Available · LAST ADMISSION DATE: DECEMBER 15 · Apply Before It Closes · Secure Your Future Today'

export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [ticker, setTicker] = useState(TICKER_DEFAULT)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    fetch('/api/site-content?key=ticker.items')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.value && setTicker(d.value))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const id = requestAnimationFrame(() => setOpen(false))
    return () => cancelAnimationFrame(id)
  }, [pathname])

  // Lock body scroll when the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (pathname.startsWith('/admin')) return null

  const solid = scrolled || pathname !== '/'

  return (
    <header className="fixed inset-x-0 top-0 z-[90]">
      {/* Announcement ticker (Locomotive identity): collapses on scroll */}
      <div
        className={`overflow-hidden bg-gold text-pine-900 transition-all duration-500 ${
          scrolled ? 'max-h-0 opacity-0' : 'max-h-9 opacity-100'
        }`}
      >
        <Marquee className="py-1.5" slow>
          {ticker.split('·').map((item, i) => (
            <span key={i} className="flex items-center text-[11px] font-semibold uppercase tracking-[0.18em]">
              <span className="px-4">{item.trim()}</span>
              <span className="h-1 w-1 rounded-full bg-pine-900/60" aria-hidden />
            </span>
          ))}
        </Marquee>
      </div>

      {/* Nav bar */}
      <nav
        aria-label="Primary"
        className={`transition-all duration-500 ${
          solid
            ? 'border-b border-line-light bg-cream/95 text-pine-900 backdrop-blur-md shadow-[0_1px_0_rgba(16,42,35,0.06)]'
            : 'bg-transparent text-cream'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-5 md:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label="Pine Hills INAHS · Home">
            <Image
              src="/real-assets/logo.png"
              alt="Pine Hills INAHS logo"
              width={44}
              height={44}
              sizes="44px"
              className="h-11 w-11 object-contain"
              priority
            />
            <span className="flex flex-col leading-none">
              <span className="display-tight text-[17px] font-semibold">Pine Hills</span>
              <span className={`text-[10px] uppercase tracking-[0.22em] ${solid ? 'text-pine-600' : 'text-cream/70'}`}>
                INAHS · Abbottabad
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 lg:flex">
            {LINKS.slice(0, 6).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`group relative text-[13px] font-medium uppercase tracking-[0.14em] ${
                  pathname === l.href ? 'text-gold' : ''
                }`}
              >
                {l.label}
                <span
                  className={`absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-300 ${
                    pathname === l.href ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-5 lg:flex">
            <a href={`tel:0992390409`} className="text-[13px] font-medium tracking-wide opacity-80 hover:opacity-100">
              0992-390409
            </a>
            <Magnetic strength={0.3}>
              <Link
                href="/apply"
                className="inline-flex h-11 items-center bg-gold px-6 text-[13px] font-bold uppercase tracking-[0.14em] text-pine-950 transition-colors hover:bg-gold-2"
              >
                Apply Now
              </Link>
            </Magnetic>
          </div>

          <button
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className="relative block h-4 w-7">
              <span
                className={`absolute left-0 top-0 h-[2px] w-7 bg-current transition-all duration-300 ${open ? 'translate-y-[7px] rotate-45' : ''}`}
              />
              <span
                className={`absolute left-0 top-[7px] h-[2px] w-7 bg-current transition-all duration-300 ${open ? 'opacity-0' : ''}`}
              />
              <span
                className={`absolute left-0 top-[14px] h-[2px] w-7 bg-current transition-all duration-300 ${open ? '-translate-y-[7px] -rotate-45' : ''}`}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile overlay menu (Locomotive identity): staggered giant links */}
      <div
        className={`fixed inset-0 z-[85] flex flex-col bg-pine-950 text-cream transition-all duration-500 lg:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex flex-1 flex-col justify-center gap-1 px-8 pt-24">
          {[...LINKS.slice(0, 6), ...LINKS.slice(6)].map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              className={`group flex items-baseline gap-4 border-b border-line-dark py-3 transition-all duration-500 ${
                open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
              style={{ transitionDelay: `${80 + i * 55}ms` }}
            >
              <span className="text-[11px] font-medium tracking-[0.2em] text-gold">{String(i + 1).padStart(2, '0')}</span>
              <span className="display-tight text-3xl font-medium group-hover:text-gold">{l.label}</span>
            </Link>
          ))}
        </div>
        <div className="space-y-3 px-8 pb-10">
          <Magnetic strength={0.2}>
            <Link
              href="/apply"
              className="flex h-14 w-full items-center justify-center bg-gold text-sm font-bold uppercase tracking-[0.16em] text-pine-950"
            >
              Apply Now
            </Link>
          </Magnetic>
          <a href="tel:0992390409" className="flex h-12 items-center justify-center border border-line-dark text-sm tracking-wide">
            Call {SITE.name}: 0992-390409
          </a>
        </div>
      </div>
    </header>
  )
}
