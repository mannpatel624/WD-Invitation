import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion()

/** A ring of gold thread that trails the pointer and names what it finds. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const [on] = useState(canHover)
  const [label, setLabel] = useState('')
  const [over, setOver] = useState(false)

  useEffect(() => {
    if (!on) return
    gsap.set(ring.current, { xPercent: -50, yPercent: -50, autoAlpha: 0 })
    const x = gsap.quickTo(ring.current, 'x', { duration: 0.55 })
    const y = gsap.quickTo(ring.current, 'y', { duration: 0.55 })
    const show = gsap.quickTo(ring.current, 'opacity', { duration: 0.3 })
    const move = (e: PointerEvent) => {
      gsap.set(ring.current, { visibility: 'inherit' })
      show(1)
      x(e.clientX)
      y(e.clientY)
      const hit = (e.target as Element).closest?.('[data-cursor], a, button, label, input, textarea')
      setLabel(hit?.getAttribute('data-cursor') ?? '')
      setOver(Boolean(hit))
    }
    const leave = () => show(0)
    const pressed = () => setLabel('')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('click', pressed)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('click', pressed)
    }
  }, [on])

  if (!on) return null
  const look = label ? 'size-24 bg-ivory text-burgundy' : over ? 'size-14 ring-1 ring-gold' : 'size-8 ring-1 ring-gold/80'
  return (
    <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70]">
      <div className={`grid place-items-center rounded-full text-lg italic transition-all duration-500 ease-silk ${look}`}>{label}</div>
    </div>
  )
}
