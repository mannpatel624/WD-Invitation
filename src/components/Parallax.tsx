import { useRef, type ReactNode } from 'react'
import { gsap, MOTION, useGSAP } from '../lib/gsap'

/** A window whose contents drift slowly as it crosses the screen, and open on arrival. */
export function Parallax({ children, className = '', amount = 9, reveal = true }: { children: ReactNode; className?: string; amount?: number; reveal?: boolean }) {
  const frame = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      gsap.fromTo(inner.current, { yPercent: -amount }, { yPercent: amount, ease: 'none', scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      if (reveal) gsap.from(frame.current, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.7, ease: 'power4.inOut', scrollTrigger: { trigger: frame.current!.parentElement, start: 'top 82%' } })
    })
  }, [])

  // The outer element owns the window shape, the inner one the opening wipe.
  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={frame} className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0% 0% 0% 0%)' }}>
        <div ref={inner} className="absolute inset-x-0" style={{ top: `-${amount + 1}%`, bottom: `-${amount + 1}%` }}>{children}</div>
      </div>
    </div>
  )
}
