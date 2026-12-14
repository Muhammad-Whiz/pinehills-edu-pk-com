'use client'

// Admin CMS shell: dark pine sidebar, cream content area, gold accents.
// Renders children bare on /admin/login; everywhere else it first verifies
// the admin session (GET /api/admin/me) and redirects to login on 401.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BookUser,
  ExternalLink,
  FileText,
  GraduationCap,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  Users,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Toaster } from '@/components/ui/toaster'
import { cn } from '@/lib/utils'

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/applications', label: 'Applications', icon: FileText },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
  { href: '/admin/subscribers', label: 'Subscribers', icon: Users },
  { href: '/admin/content', label: 'Site Content', icon: Settings },
  { href: '/admin/programs', label: 'Programs', icon: GraduationCap },
  { href: '/admin/faculty', label: 'Faculty', icon: BookUser },
  { href: '/admin/news', label: 'News', icon: Newspaper },
  { href: '/admin/gallery', label: 'Gallery', icon: Images },
]

function LogoMark() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/50 bg-pine-900 display-tight text-lg text-gold">
        PH
      </span>
      <span className="min-w-0">
        <span className="block display-tight text-lg leading-none text-cream">Pine Hills</span>
        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.3em] text-cream/50">
          Admin CMS
        </span>
      </span>
    </div>
  )
}

function SidebarContent({
  pathname,
  onNavigate,
  onLogout,
  loggingOut,
}: {
  pathname: string
  onNavigate: () => void
  onLogout: () => void
  loggingOut: boolean
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Link href="/admin" onClick={onNavigate} aria-label="Admin dashboard home">
          <LogoMark />
        </Link>
      </div>
      <div className="border-t border-line-dark" />
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {NAV.map((item) => {
          const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm transition-colors',
                active
                  ? 'border-gold bg-white/5 font-semibold text-gold'
                  : 'border-transparent text-cream/70 hover:border-line-dark hover:bg-white/5 hover:text-cream'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-line-dark px-3 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-cream/70 transition-colors hover:text-cream"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          View site
        </Link>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-cream/70 transition-colors hover:text-gold disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const isLogin = pathname === '/admin/login'

  useEffect(() => {
    if (isLogin) return
    let alive = true
    fetch('/api/admin/me', { cache: 'no-store' })
      .then((res) => {
        if (!alive) return
        if (res.ok) {
          setReady(true)
        } else {
          const next = encodeURIComponent(pathname)
          router.replace(`/admin/login?next=${next}`)
        }
      })
      .catch(() => {
        if (alive) router.replace('/admin/login')
      })
    return () => {
      alive = false
    }
  }, [isLogin, pathname, router])

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    const id = requestAnimationFrame(() => setNavOpen(false))
    return () => cancelAnimationFrame(id)
  }, [pathname])

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
    } catch {
      // Cookie could not be cleared server-side; the session check will still
      // fail on the login route, so redirecting is always safe.
    }
    router.replace('/admin/login')
  }

  if (isLogin) {
    return (
      <>
        {children}
        <Toaster />
      </>
    )
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pine-950 text-cream">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center border border-gold/50 bg-pine-900 display-tight text-lg text-gold">
            PH
          </span>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/50">
            Pine Hills Admin
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line-dark bg-pine-950 text-cream lg:block">
        <SidebarContent pathname={pathname} onNavigate={() => {}} onLogout={handleLogout} loggingOut={loggingOut} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line-dark bg-pine-950 px-4 text-cream lg:hidden">
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          aria-label="Open admin menu"
          className="flex h-11 w-11 items-center justify-center text-cream transition-colors hover:text-gold"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="display-tight text-lg text-cream">Pine Hills · Admin</span>
        <span className="w-11" aria-hidden="true" />
      </header>

      {/* Mobile drawer */}
      {navOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 bg-pine-950/70"
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-line-dark bg-pine-950 text-cream shadow-xl">
            <div className="flex justify-end px-3 pt-3 lg:hidden">
              <button
                type="button"
                onClick={() => setNavOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-cream/70 hover:text-cream"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <SidebarContent
              pathname={pathname}
              onNavigate={() => setNavOpen(false)}
              onLogout={handleLogout}
              loggingOut={loggingOut}
            />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <main id="admin-main" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      <Toaster />
    </div>
  )
}
