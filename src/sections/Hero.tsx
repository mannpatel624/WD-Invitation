import { useRef, useState, type CSSProperties } from 'react'
import { Petals } from '../components/Petals'
import { TempleFlight } from '../components/TempleFlight'
import { wedding } from '../config/wedding'
import { clock, dayNumber, monthName, weekday, yearNumber } from '../lib/dates'
import { gsap, MOTION, SplitText, useGSAP } from '../lib/gsap'

const { first, second } = wedding.couple
const { blessing, alt } = wedding.temple
const longest = Math.max(first.length, second.length)

/** A loose flock of birds crossing the sky: each with its own height, size, speed and wingbeat. */
const BIRDS = Array.from({ length: 9 }, (_, i) => ({
  top: `${8 + ((i * 37) % 38)}%`,
  size: 14 + ((i * 5) % 12),
  delay: -((i * 2.9) % 26) - (i > 4 ? 13 : 0),
  duration: 26 + ((i * 7) % 14),
  flap: 0.55 + ((i * 3) % 5) * 0.08,
}))

/**
 * Opening scene: Umiya Mata's temple at Unjha at golden hour, full screen,
 * with the couple's names written into the dusk sky around it.
 */
export function Hero({ revealed }: { revealed: boolean }) {
  const root = useRef<HTMLElement>(null)
  // the 3D flight needs WebGL and a visitor who is happy with motion; everyone else sees the photograph
  const [fly] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      gsap.set(['.h-in', '.h-frame'], { autoAlpha: 0 })
      gsap.set('.h-photo', { scale: 1.18, filter: 'brightness(0.55)' })
      if (!revealed) return
      const names = SplitText.create('.h-name', { type: 'chars' })
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .to('.h-photo', { scale: 1, filter: 'brightness(1)', duration: 3.6, ease: 'power2.out' }, 0)
        .to('.h-frame', { autoAlpha: 1, duration: 1.6 }, 0.8)
        .set('.h-in', { autoAlpha: 1 }, 0.9)
        .from(names.chars, { yPercent: 40, autoAlpha: 0, filter: 'blur(12px)', stagger: { each: 0.07, from: 'center' }, duration: 1.8, clearProps: 'filter' }, 1)
        .from('.h-amp', { scale: 0, autoAlpha: 0, duration: 1.2, ease: 'back.out(1.6)' }, 1.8)
        .fromTo('.h-line', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.14, duration: 1.3 }, 1.7)
        // the slow breath of the camera
        .to('.h-photo', { scale: 1.06, duration: 22, ease: 'sine.inOut', repeat: -1, yoyo: true }, 3.6)
      // the scene sinks away as you scroll
      const leave = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.h-parallax', { yPercent: 18, ease: 'none', scrollTrigger: leave })
      gsap.fromTo('.h-words', { yPercent: 0, opacity: 1 }, { yPercent: -35, opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: leave })
    })
  }, { scope: root, dependencies: [revealed], revertOnUpdate: true })

  const nameSize = { fontSize: 'min(11.5svh, calc(29vw / (var(--n) * 0.62)))' }
  const ivory = 'text-[#fffaf0] [text-shadow:0_2px_18px_rgba(10,28,62,.55),0_0_2px_rgba(10,28,62,.35)]'

  return (
    <>
      <section ref={root} id="top" className="relative h-svh min-h-[36rem] overflow-hidden bg-[#1d4f93]" style={{ '--n': longest } as CSSProperties}>
        <h1 className="sr-only">{first} &amp; {second}. {wedding.headline}</h1>

        {/* the photograph */}
        <div className="h-parallax absolute inset-0">
          <picture>
            <source media="(min-aspect-ratio: 4/5)" srcSet="./images/hero-wide-1280.webp 1280w, ./images/hero-wide-2304.webp 2304w" sizes="100vw" />
            <img
              src="./images/hero-tall-1500.webp" srcSet="./images/hero-tall-900.webp 900w, ./images/hero-tall-1500.webp 1500w" sizes="100vw"
              width={1500} height={2427} alt={alt} fetchPriority="high"
              className="h-photo absolute inset-0 h-full w-full origin-[50%_70%] object-cover object-[50%_100%] [@media(min-aspect-ratio:4/5)]:object-[30%_40%]"
            />
          </picture>
        </div>
        {fly && <TempleFlight revealed={revealed} />}

        {/* light: deeper blue at the top for the names, the courtyard settling into shade below */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,30,72,.5)_0%,rgba(8,30,72,0)_36%,rgba(40,20,20,0)_66%,rgba(53,18,31,.7)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,30,72,.3)_0%,rgba(8,30,72,0)_30%,rgba(8,30,72,0)_62%,rgba(8,30,72,.42)_100%)] lg:block" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_55%,rgba(8,20,48,.35)_100%)]" />

        {/* birds */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {BIRDS.map((b, i) => (
            <span key={i} className="h-bird absolute left-0" style={{ top: b.top, animationDelay: `${b.delay}s`, animationDuration: `${b.duration}s` }}>
              <svg viewBox="0 0 40 16" width={b.size} height={b.size * 0.4} className="h-wing block" style={{ animationDuration: `${b.flap}s` }}>
                <path d="M0 6C7 1 14 2 20 9C26 2 33 1 40 6C33 4 26 6 20 13C14 6 7 4 0 6Z" fill="rgba(22,30,48,.78)" />
              </svg>
            </span>
          ))}
        </div>

        {/* a fine gold frame, like the border of a printed card */}
        <div aria-hidden className="h-frame pointer-events-none absolute inset-[clamp(10px,1.6vw,22px)] border border-gold/70">
          <div className="absolute inset-[5px] border border-gold/35" />
        </div>

        {blessing && <p lang="gu" className="h-in h-line font-gujarati absolute inset-x-0 top-[max(1.6rem,3.4svh)] z-10 text-center text-[length:clamp(0.95rem,0.85rem+0.5vw,1.3rem)] font-medium tracking-wide text-[#f3d08a]">{blessing}</p>}

        <div className="h-words absolute inset-0 z-10">
          {/* phones and tablets: written in the dusk above the temple */}
          <div className={`h-in flex flex-col items-center px-6 pt-[12svh] text-center lg:hidden ${ivory}`}>
            <p className="h-line text-[length:clamp(1.05rem,3.9vw,1.35rem)] italic leading-snug text-[#f6dcc0]">{wedding.headline}</p>
            <div aria-hidden className="font-display mt-[1.8svh] uppercase leading-[0.84]" style={{ fontSize: 'min(9svh, calc(80vw / (var(--n) * 0.62)))' }}>
              <span className="h-name block">{first}</span>
              <span className="h-amp my-[0.05em] block text-[0.4em] leading-none text-[#f3d08a]">&amp;</span>
              <span className="h-name block">{second}</span>
            </div>
            <p className="h-line mt-[2svh] flex items-center gap-3 whitespace-nowrap text-[length:min(3svh,1.3rem)] tracking-[0.08em]">
              <span className="h-px w-6 bg-[#f3d08a]/70" />
              <span className="font-display">{dayNumber(wedding.date)} · {monthName(wedding.date)} · {yearNumber(wedding.date)}</span>
              <span className="h-px w-6 bg-[#f3d08a]/70" />
            </p>
          </div>

          {/* desktop: written into the open sky to the right of the shikhara */}
          <div className={`h-in absolute right-[4.5vw] top-[9svh] hidden w-[31vw] text-center lg:block ${ivory}`}>
            <p className="h-line text-[length:var(--text-lead)] italic text-[#f6dcc0]">{wedding.headline}</p>
            <div aria-hidden className="font-display mt-[2svh] uppercase leading-[0.84]" style={nameSize}>
              <span className="h-name block">{first}</span>
              <span className="h-amp my-[0.04em] block text-[0.36em] leading-none text-[#f3d08a]">&amp;</span>
              <span className="h-name block">{second}</span>
            </div>
            <time dateTime={wedding.date} className="h-line mt-[3svh] block">
              <span className="flex items-center justify-center gap-4 whitespace-nowrap">
                <span className="h-px w-10 bg-[#f3d08a]/70" />
                <span className="font-display text-[length:clamp(1.4rem,0.8rem+1.4vw,2.3rem)] leading-none">{dayNumber(wedding.date)} {monthName(wedding.date)} {yearNumber(wedding.date)}</span>
                <span className="h-px w-10 bg-[#f3d08a]/70" />
              </span>
              <span className="mt-2 block italic text-[#f6dcc0]">{weekday(wedding.date)}, {wedding.city || clock(wedding.date)}</span>
            </time>
          </div>
        </div>

        <Petals density={0.5} className="z-20" />
      </section>

      {/* the invitation line, under the photograph */}
      <div className="relative bg-ivory px-6 py-[clamp(3rem,8vw,6rem)] text-center">
        <p className="mx-auto max-w-[32ch] text-[length:var(--text-lead)] leading-snug text-ink">{wedding.subtitle}</p>
        <p className="mt-4 italic text-muted lg:hidden">{weekday(wedding.date)}, {wedding.city || clock(wedding.date)}</p>
      </div>
    </>
  )
}
