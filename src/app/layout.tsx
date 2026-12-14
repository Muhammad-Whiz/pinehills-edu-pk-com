import type { Metadata } from 'next'
import { Oswald, Fraunces, Inter } from 'next/font/google'
import './globals.css'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { Cursor } from '@/components/motion/cursor'
import { SiteHeader } from '@/components/site/nav'
import { SiteFooter } from '@/components/site/footer'

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-oswald',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  style: ['normal', 'italic'],
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://pinehills-edu-pk-com.vercel.app'),
  title: {
    default: 'Pine Hills INAHS Abbottabad | Nursing & Allied Health Sciences Admissions Open 2026',
    template: '%s | Pine Hills INAHS Abbottabad',
  },
  description:
    'Pine Hills Institute of Nursing & Allied Health Sciences, Abbottabad. KMU affiliated, PNC registered, PHC recognized. BS Nursing, Post RN BSN, Radiology, Anesthesia and Surgical technology with hands-on clinical training at Ayub Medical Complex, DHQ and IDC.',
  keywords: [
    'Pine Hills INAHS',
    'nursing college Abbottabad',
    'KMU affiliated nursing',
    'BS Nursing Abbottabad',
    'allied health sciences KP',
    'Post RN BSN',
    'BS Radiology Technology',
    'BS Anesthesia Technology',
    'BS Surgical Technology',
  ],
  icons: { icon: '/real-assets/logo.png', apple: '/real-assets/logo.png' },
  openGraph: {
    title: 'Pine Hills INAHS Abbottabad',
    description: 'Where Compassion Meets Excellence. KMU affiliated nursing and allied health institute in Abbottabad.',
    type: 'website',
    locale: 'en_PK',
    siteName: 'Pine Hills INAHS',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${oswald.variable} ${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-pine-900 antialiased">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <SmoothScroll />
        <Cursor />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
