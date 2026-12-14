'use client'

import { useEffect, useRef, useState } from 'react'

// Eased count-up numerals (Stripe / Linear stat bands). Triggers once when
// the element enters the viewport.
type Props = {
  value: number
  suffix?: string
  className?: string
  duration?: number
}

export function Counter({ value, suffix = '', className = '', duration = 1600 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started.current) {
            started.current = true
            if (reduced) {
              setDisplay(value)
              return
            }
            const t0 = performance.now()
            const tick = (t: number) => {
              const p = Math.min(1, (t - t0) / duration)
              const eased = 1 - Math.pow(1 - p, 4)
              setDisplay(Math.round(eased * value))
              if (p < 1) requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
            io.disconnect()
          }
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [value, duration])

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  )
}
