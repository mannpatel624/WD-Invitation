import { useRef } from 'react'
import { Picture } from '../components/Picture'
import { wedding } from '../config/wedding'
import { gsap, MOTION, useGSAP } from '../lib/gsap'

/** A palace window that widens until you are standing inside the photograph. */
export function Interlude() {
  const root = useRef<HTMLElement>(null)
  const { photo, hindi, english } = wedding.interlude

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add({ wide: `(min-width: 1024px) and ${MOTION}`, narrow: `(max-width: 1023px) and ${MOTION}` }, (ctx) => {
      const [top, side] = ctx.conditions!.wide ? [9, 25] : [5, 9]
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=130%', scrub: 0.6, pin: true, anticipatePin: 1 } })
        .fromTo('.i-window', { clipPath: `inset(${top}% ${side}% 0% ${side}% round 50vw 50vw 0vw 0vw)` }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', ease: 'power1.inOut', duration: 1 }, 0)
        .fromTo('.i-photo', { scale: 1.22 }, { scale: 1, ease: 'power1.inOut', duration: 1 }, 0)
        .fromTo('.i-scrim', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6)
        .fromTo('.i-text > *', { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.12, duration: 0.45, ease: 'power2.out' }, 0.62)
        .to({}, { duration: 0.2 })
    })
  }, { scope: root })

  return (
    <section ref={root} id="beginning" className="relative h-svh overflow-hidden bg-ivory text-ivory">
      <div className="i-window absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0% 0% 0% 0% round 0vw)' }}>
        <div className="i-photo h-full w-full"><Picture photo={photo} sizes="100vw" eager /></div>
        <div className="i-scrim absolute inset-0 bg-[linear-gradient(to_top,rgba(53,18,31,.88),rgba(53,18,31,.35)_38%,transparent_62%)]" />
        <div className="i-text absolute inset-x-0 bottom-[7svh] px-6 text-center">
          <p lang="hi" className="font-hindi text-[length:clamp(4.2rem,15vw,13rem)] leading-[1.1]">{hindi}</p>
          <p className="text-[length:var(--text-lead)] italic text-blush">{english}</p>
        </div>
      </div>
    </section>
  )
}
