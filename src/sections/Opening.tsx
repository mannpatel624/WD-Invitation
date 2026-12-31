import { useEffect, useRef, useState } from 'react'
import { Petals } from '../components/Petals'
import { Seal } from '../components/Seal'
import { wedding } from '../config/wedding'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'
import { longDate, yearNumber } from '../lib/dates'

type Props = { onOpen: () => void; onRevealed: () => void; onGone: () => void }

const guest = new URLSearchParams(window.location.search).get('guest')?.trim().slice(0, 48) || wedding.opening.guest

/**
 * The envelope is five stacked layers: back, card, pocket, and a two-sided flap
 * that turns in real 3D. Midway through its turn the flap drops behind the card.
 */
export function Opening({ onOpen, onRevealed, onGone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const envelope = useRef<HTMLDivElement>(null)
  const [opening, setOpening] = useState(false)
  const { first, second } = wedding.couple

  const { contextSafe } = useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.o-tree', { '--grow': 0, duration: 3.2, ease: 'power2.inOut', stagger: 0.2 }, 0)
      .from('.o-env', { y: 90, rotateX: -24, autoAlpha: 0, duration: 1.7 }, 0.3)
      .from('.o-seal', { scale: 1.7, autoAlpha: 0, duration: 0.7, ease: 'power4.in' }, 1.35)
      .from('.o-copy > *', { y: 26, autoAlpha: 0, stagger: 0.14, duration: 1.2 }, 0.75)
    gsap.to('.o-float', { y: -9, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 })
  }, { scope: root })

  // The envelope leans gently towards the pointer.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return
    const tilt = (rotateX: number, rotateY: number) => gsap.to(envelope.current, { rotateX, rotateY, duration: 1.1, overwrite: 'auto' })
    const move = (e: PointerEvent) => tilt((0.5 - e.clientY / window.innerHeight) * 9, (e.clientX / window.innerWidth - 0.5) * 12)
    if (!opening) window.addEventListener('pointermove', move)
    else tilt(0, 0)
    return () => window.removeEventListener('pointermove', move)
  }, [opening])

  const open = contextSafe(() => {
    if (opening) return
    setOpening(true)
    onOpen()
    if (prefersReducedMotion()) {
      onRevealed()
      gsap.to(root.current, { autoAlpha: 0, duration: 0.4, onComplete: onGone })
      return
    }
    const q = gsap.utils.selector(root)
    const card = q('.o-card')[0] as HTMLElement
    const height = envelope.current!.offsetHeight
    gsap.killTweensOf('.o-float')

    gsap.timeline()
      .to(q('.o-float'), { y: 0, duration: 0.5 }, 0)
      .to(q('.o-copy'), { autoAlpha: 0, y: -14, duration: 0.6, ease: 'power2.in' }, 0)
      .to(q('.o-seal'), { scale: 0.93, duration: 0.16, ease: 'power2.in' }, 0.1)
      .to(q('.o-seal'), { scale: 1, duration: 0.4 }, 0.26)
      // flap
      .to(q('.o-flap'), { rotateX: 90, duration: 0.75, ease: 'power2.in' }, 0.5)
      .set(q('.o-flapbox'), { zIndex: 5 }, 1.25)
      .to(q('.o-flap'), { rotateX: 180, duration: 0.85, ease: 'power2.out' }, 1.25)
      .to(q('.o-flap-shade'), { opacity: 0, duration: 0.85 }, 1.25)
      // card
      .to(card, { y: -height * 0.8, duration: 1.35, ease: 'power3.inOut' }, 1.75)
      .set(card, { zIndex: 60 }, 3.0)
      .to(q('.o-shell'), { y: height * 1.5, autoAlpha: 0, duration: 1.15, ease: 'power2.in' }, 2.95)
      .to(card, {
        x: () => window.innerWidth / 2 - (envelope.current!.getBoundingClientRect().left + card.offsetLeft + card.offsetWidth / 2),
        y: () => window.innerHeight / 2 - (envelope.current!.getBoundingClientRect().top + card.offsetTop + card.offsetHeight / 2),
        duration: 1.05, ease: 'power3.inOut',
      }, 3.0)
      // the card becomes the page
      .to(q('.o-card-copy'), { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 4.35)
      .to(card, {
        scale: () => Math.max(window.innerWidth / card.offsetWidth, window.innerHeight / card.offsetHeight) * 1.08,
        duration: 1.15, ease: 'power3.inOut',
      }, 4.45)
      .add(onRevealed, 5.4)
      .to(root.current, { autoAlpha: 0, duration: 0.5, ease: 'none' }, 5.6)
      .add(onGone)
  })

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={wedding.opening.title} className="fixed inset-0 z-50 overflow-hidden text-ivory" style={{ background: 'radial-gradient(120% 90% at 50% 42%, #7a2a41 0%, #641d32 38%, #35121f 100%)' }}>
      <div aria-hidden className="o-tree tree-grow absolute -bottom-[6%] -left-[38%] h-[104%] aspect-[700/1365] sm:-left-[14%] lg:left-[1%]"><div className="tree-tint h-full w-full bg-[#8b3f54]/55" /></div>
      <div aria-hidden className="o-tree tree-grow absolute -bottom-[6%] -right-[38%] h-[104%] aspect-[700/1365] sm:-right-[14%] lg:right-[1%]"><div className="tree-tint h-full w-full -scale-x-100 bg-[#8b3f54]/55" /></div>
      <Petals density={0.8} />

      <div className="relative flex h-full flex-col items-center justify-center gap-[clamp(0.9rem,4.6svh,3.4rem)] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <div className="o-copy text-center">
          <p className="text-[length:var(--text-body)] italic text-blush">For {guest}</p>
          <h1 className="mt-2 text-[length:min(clamp(2.5rem,1.4rem+4.6vw,5.2rem),12svh)] leading-[0.98]">{wedding.opening.title}</h1>
        </div>

        <div className="o-float" style={{ perspective: 1700 }}>
          <div className="o-env">
            <div ref={envelope} onClick={open} className={`relative aspect-[3/2] w-[min(86vw,35rem,66svh)] [@media(max-height:30rem)]:w-[58svh] ${opening ? '' : 'cursor-pointer'}`} style={{ perspective: 1700 }}>
              {/* back */}
              <div className="o-shell absolute inset-0 z-0 rounded-[3px] bg-[linear-gradient(#c9a9a2,#dcc0b9_60%)] shadow-[0_40px_70px_-18px_rgba(20,4,10,.75)]" />

              {/* card */}
              <div className="o-card absolute inset-x-[4.5%] top-[4%] z-10 h-[91%] rounded-[2px] bg-ivory text-burgundy shadow-[0_6px_22px_rgba(53,18,31,.35)]">
                <div className="o-card-copy absolute inset-[5%] flex flex-col items-center justify-center text-center ring-1 ring-gold/70">
                  <img src="./images/sprig-crown.webp" alt="" width={288} height={257} className="h-[30%] w-auto" />
                  <p className="font-display mt-[3%] text-[length:clamp(1.5rem,6.2vw,2.7rem)] leading-none">{first} &amp; {second}</p>
                  <p className="mt-[2.5%] text-[length:clamp(.8rem,2.6vw,1.05rem)] italic text-muted">{longDate(wedding.date)} {yearNumber(wedding.date)}</p>
                </div>
              </div>

              {/* pocket */}
              <svg viewBox="0 0 600 400" aria-hidden className="o-shell absolute inset-0 z-20 h-full w-full overflow-visible">
                <defs>
                  <linearGradient id="pl" x1="0" x2="1"><stop stopColor="#e6cdc7" /><stop offset="1" stopColor="#f0ddd8" /></linearGradient>
                  <linearGradient id="pr" x1="1" x2="0"><stop stopColor="#dfc3bc" /><stop offset="1" stopColor="#ecd7d1" /></linearGradient>
                  <linearGradient id="pb" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#f5e6e1" /><stop offset="1" stopColor="#e4cac3" /></linearGradient>
                  <filter id="fold" x="-5%" y="-10%" width="110%" height="120%"><feDropShadow dx="0" dy="-2" stdDeviation="5" floodColor="#4b1526" floodOpacity=".28" /></filter>
                </defs>
                <path d="M0 3Q0 0 3 2L306 226 3 398Q0 400 0 397Z" fill="url(#pl)" />
                <path d="M600 3Q600 0 597 2L294 226 597 398Q600 400 600 397Z" fill="url(#pr)" />
                <path d="M0 397Q0 400 3 400H597Q600 400 600 397L316 192Q300 180 284 192Z" fill="url(#pb)" filter="url(#fold)" />
                <path d="M0 397L284 192Q300 180 316 192L600 397" fill="none" stroke="#fffaf6" strokeOpacity=".8" strokeWidth="1.2" />
              </svg>

              {/* flap */}
              <div className="o-shell o-flapbox absolute inset-x-0 top-0 h-[62%]" style={{ perspective: 1700, zIndex: 30 }}>
                <div className="o-flap absolute inset-0 origin-top" style={{ transformStyle: 'preserve-3d' }}>
                  <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
                    <svg viewBox="0 0 600 248" aria-hidden className="h-full w-full overflow-visible" style={{ filter: 'drop-shadow(0 5px 7px rgba(75,21,38,.34))' }}>
                      <defs><linearGradient id="fo" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ecd6d0" /><stop offset="1" stopColor="#f7e9e4" /></linearGradient></defs>
                      <path d="M3 0H597Q602 0 598 4L319 234Q300 248 281 234L2 4Q-2 0 3 0Z" fill="url(#fo)" />
                      <path d="M2 4L281 234Q300 248 319 234L598 4" fill="none" stroke="#c9a59d" strokeOpacity=".5" strokeWidth="1" />
                    </svg>
                    <span className="o-seal absolute left-1/2 top-[90%] w-[21%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_5px_6px_rgba(53,18,31,.5)]"><Seal className="w-full" /></span>
                  </div>
                  <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }}>
                    <svg viewBox="0 0 600 248" aria-hidden className="h-full w-full">
                      <defs>
                        <clipPath id="liner"><path d="M24 248L286 26Q300 14 314 26L576 248Z" /></clipPath>
                        <linearGradient id="ls" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#35121f" stopOpacity="0" /><stop offset="1" stopColor="#35121f" stopOpacity=".42" /></linearGradient>
                      </defs>
                      <path d="M3 248H597Q602 248 598 244L319 14Q300 0 281 14L2 244Q-2 248 3 248Z" fill="#ecd6d0" />
                      <g clipPath="url(#liner)">
                        <image href="./images/liner.webp" x="0" y="-90" width="600" height="421" preserveAspectRatio="xMidYMid slice" />
                        <rect width="600" height="248" fill="url(#ls)" />
                        <rect className="o-flap-shade" width="600" height="248" fill="#35121f" opacity=".6" />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="o-copy">
          <button type="button" autoFocus onClick={open} disabled={opening} className="btn btn-solid" style={{ '--base': '#FFF8ED', '--text': '#641D32', '--fill': '#C6A15B', '--over': '#35121F' } as React.CSSProperties}>
            {wedding.opening.button}
          </button>
        </div>
      </div>
    </div>
  )
}
