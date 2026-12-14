'use client'

import { useEffect, useRef } from 'react'

// Split-line kinetic type (Studio Freight / Locomotive): words rise out of
// clipped masks with staggered expo-out easing when scrolled into view.
type Props = {
  text: string
  className?: string
  wordClassName?: string
  stagger?: number
  delay?: number
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'
}

export function SplitText({ text, className = '', wordClassName = '', stagger = 70, delay = 0, as = 'h2' }: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const words = text.split(' ')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('in')
            io.disconnect()
          }
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -6% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const Tag = as as 'h2'
  return (
    <Tag ref={ref as never} className={`rise-mask ${className}`} aria-label={text}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom" aria-hidden>
          <span
            className={`rise-item ${wordClassName}`}
            style={{ transitionDelay: `${delay + i * stagger}ms` }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  )
}
