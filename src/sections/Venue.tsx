import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useRef, useState, type CSSProperties } from 'react'
import { Picture } from '../components/Picture'
import { RevealText } from '../components/RevealText'
import { wedding } from '../config/wedding'
import { gsap, MOTION, useGSAP } from '../lib/gsap'

export function Venue() {
  const root = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const { name, address, text, travel, photo, mapQuery } = wedding.venue
  const query = encodeURIComponent(mapQuery)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      gsap.fromTo('.v-photo', { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.v-view', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.v-in', { y: 36, autoAlpha: 0, stagger: 0.12, scrollTrigger: { trigger: '.v-body', start: 'top 78%' } })
      gsap.from('.v-map', { yPercent: 14, autoAlpha: 0, duration: 1.6, scrollTrigger: { trigger: '.v-map', start: 'top 92%' } })
    })
  }, { scope: root })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText([name, ...address].join(', '))
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard blocked: the address is still selectable on the page.
    }
  }

  return (
    <section ref={root} id="venue" className="relative bg-ivory pb-28 lg:pb-44">
      <div className="v-view relative h-[62svh] overflow-hidden lg:h-[92svh]">
        <div className="v-photo absolute inset-x-0 -inset-y-[10%]"><Picture photo={photo} sizes="(max-width: 1023px) 160vw, 100vw" /></div>
      </div>

      <div className="relative z-10 mx-auto max-w-[84rem] px-6 lg:px-12">
        <RevealText as="h2" className="mt-10 text-[length:clamp(3.7rem,1rem+12.2vw,14rem)] leading-[0.9] text-burgundy lg:mt-14">{name}</RevealText>

        <div className="v-body mt-12 grid items-end gap-16 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="v-in max-w-[30ch] text-[length:var(--text-lead)] leading-snug">{text}</p>
            <address className="v-in mt-10 not-italic leading-relaxed">
              {address.map((line) => <span key={line} className="block">{line}</span>)}
            </address>
            <p className="v-in mt-5 max-w-[38ch] text-muted">{travel}</p>
            <div className="v-in mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <a className="btn btn-solid" style={{ '--base': '#641D32', '--text': '#FFF8ED', '--fill': '#C6A15B', '--over': '#35121F' } as CSSProperties} href={`https://www.google.com/maps/dir/?api=1&destination=${query}`} target="_blank" rel="noreferrer">
                Get Directions <ArrowUpRight size={19} strokeWidth={1.5} aria-hidden />
              </a>
              <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2.5 text-burgundy">
                {copied ? <Check size={18} strokeWidth={1.5} aria-hidden /> : <Copy size={18} strokeWidth={1.5} aria-hidden />}
                <span className="ulink" aria-live="polite">{copied ? 'Address copied' : 'Copy address'}</span>
              </button>
            </div>
          </div>

          <div className="v-map win-arch relative aspect-[4/5] w-full max-w-[34rem] overflow-hidden bg-blush lg:col-span-5 lg:col-start-8">
            <iframe title={`Map showing ${name}`} src={`https://www.google.com/maps?q=${query}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-x-0 -top-28 h-[calc(100%+14rem)] w-full border-0 [filter:sepia(.45)_saturate(.75)_hue-rotate(-12deg)]" />
          </div>
        </div>
      </div>
    </section>
  )
}
