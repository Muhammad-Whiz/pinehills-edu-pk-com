'use client'

import { useEffect, useRef } from 'react'

// Scroll parallax (Locomotive-style): translateY based on element position
// within the viewport. speed > 0 moves slower (background), < 0 drifts up.
type Props = {
  children: React.ReactNode
  className?: string
  speed?: number
  scale?: boolean
}

export function Parallax({ children, className = '', speed = 0.15, scale = false }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let active = false

    const update = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (rect.bottom < -200 || rect.top > vh + 200) {
        raf = requestAnimationFrame(update)
        return
      }
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh // -1..1 approx
      const y = -progress * speed * 140
      const s = scale ? 1 + Math.abs(progress) * 0.06 : 1
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`
      raf = requestAnimationFrame(update)
    }

    active = true
    raf = requestAnimationFrame(update)
    return () => {
      active = false
      cancelAnimationFrame(raf)
    }
  }, [speed, scale])

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  )
}
