import type { ReactNode } from 'react'

// Infinite marquee (Locomotive identity). Content is duplicated for a
// seamless loop; hover pauses via .marquee-wrap CSS.
type Props = {
  children: ReactNode
  className?: string
  slow?: boolean
  pauseOnHover?: boolean
}

export function Marquee({ children, className = '', slow = false, pauseOnHover = true }: Props) {
  return (
    <div className={`marquee-wrap overflow-hidden ${className}`}>
      <div className={`marquee-track ${slow ? 'slow' : ''}`}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}
