'use client'

import { useEffect, useRef } from 'react'

// Lenis-style inertial smooth scrolling: intercepts the wheel, lerps window
// scroll with a rAF loop, and adopts any external scroll (keyboard, touch,
// scrollbar drag, anchor jumps) so native behavior is never broken.
// Disabled on touch devices and for prefers-reduced-motion users.
export function SmoothScroll() {
  const ref = useRef(false)

  useEffect(() => {
    if (ref.current) return
    ref.current = true

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduced || coarse) return

    let target = window.scrollY
    let current = window.scrollY
    let raf = 0
    let lastWheelAt = 0
    let maxScroll = document.documentElement.scrollHeight - window.innerHeight

    const measure = () => {
      maxScroll = document.documentElement.scrollHeight - window.innerHeight
    }
    measure()

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // zoom gestures pass through
      e.preventDefault()
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      lastWheelAt = performance.now()
      target = Math.min(maxScroll, Math.max(0, target + delta))
    }

    // Adopt external scroll sources (keys, touch, scrollbar, find-in-page).
    const onScroll = () => {
      if (performance.now() - lastWheelAt > 120) {
        const y = window.scrollY
        if (Math.abs(y - current) > 1) {
          target = y
          current = y
        }
      }
    }

    const loop = () => {
      current += (target - current) * 0.095
      if (Math.abs(target - current) < 0.5) current = target
      if (Math.abs(window.scrollY - current) > 0.5) window.scrollTo(0, current)
      raf = requestAnimationFrame(loop)
    }

    const onResize = () => {
      measure()
      target = Math.min(target, maxScroll)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    raf = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(raf)
      ref.current = false
    }
  }, [])

  return null
}
