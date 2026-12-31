import { CalendarPlus, MapPin, Navigation } from 'lucide-react'
import { useRef, type CSSProperties } from 'react'
import { Picture } from '../components/Picture'
import { RevealText } from '../components/RevealText'
import { wedding, type WeddingEvent } from '../config/wedding'
import { addToCalendar, clock, dayNumber, monthName, weekday } from '../lib/dates'
import { CINEMA, gsap, MOTION, ScrollTrigger, useGSAP } from '../lib/gsap'

/** Every celebration has its own colour, window and seat on the page. */
const LOOK: Record<WeddingEvent['id'], { window: string; box: string; flip?: boolean }> = {
  haldi: { window: 'rounded-full', box: 'aspect-square cinema:h-[min(70svh,40vw)]' },
  mameru: { window: 'win-ogee', box: 'aspect-[4/5] cinema:h-[min(78svh,46vw)]' },
  garba: { window: 'win-arch', box: 'aspect-[3/4] cinema:h-[min(80svh,46vw)]', flip: true },
  wedding: { window: 'win-flame', box: 'aspect-[5/6] cinema:h-[min(84svh,46vw)]', flip: true },
}

const directions = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`

/** The venue as a ticket: the date on the stub, the place on the ticket, a perforation between them. */
function Ticket({ event }: { event: WeddingEvent }) {
  const { ground, ink, accent } = event.colours
  const { venue } = event
  return (
    <div className="e-detail e-ticket relative mt-7 flex max-w-[30rem] overflow-hidden rounded-[18px] cinema:mt-[3.2svh]" style={{ background: `color-mix(in srgb, ${ink} 9%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${accent} 55%, transparent)` }}>
      <div className="flex w-[6.4rem] shrink-0 flex-col items-center justify-center px-3 py-4 text-center" style={{ background: accent, color: ground }}>
        <span className="text-[0.72rem] uppercase tracking-[0.2em]">{weekday(event.start).slice(0, 3)}</span>
        <span className="font-display text-[2.7rem] leading-[0.95]">{dayNumber(event.start)}</span>
        <span className="text-[0.8rem] uppercase tracking-[0.16em]">{monthName(event.start).slice(0, 3)}</span>
        <span className="mt-1.5 border-t pt-1.5 text-[0.82rem]" style={{ borderColor: `color-mix(in srgb, ${ground} 35%, transparent)` }}>{clock(event.start)}</span>
      </div>
      {/* the perforation, with a bite out of the top and bottom */}
      <span aria-hidden className="absolute -top-2.5 left-[6.4rem] h-5 w-5 -translate-x-1/2 rounded-full" style={{ background: ground }} />
      <span aria-hidden className="absolute -bottom-2.5 left-[6.4rem] h-5 w-5 -translate-x-1/2 rounded-full" style={{ background: ground }} />
      <span aria-hidden className="absolute inset-y-3 left-[6.4rem] border-l-2 border-dotted" style={{ borderColor: `color-mix(in srgb, ${ground} 50%, transparent)` }} />
      <div className="min-w-0 flex-1 px-5 py-4">
        <p className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-[0.22em]" style={{ color: accent }}><MapPin size={13} strokeWidth={1.8} aria-hidden /> Venue</p>
        <p className="font-display mt-1 text-[length:clamp(1.25rem,1rem+0.8vw,1.6rem)] leading-tight">{venue?.name ?? 'To be announced'}</p>
        {venue ? (<>
        <address className="mt-1 text-[0.95rem] not-italic leading-snug opacity-80">{venue.address.map((line) => <span key={line} className="block">{line}</span>)}</address>
        <a href={directions(venue.map)} target="_blank" rel="noreferrer" className="ulink mt-2.5 inline-flex items-center gap-1.5 text-[0.95rem]" style={{ color: ink }}>
          <Navigation size={14} strokeWidth={1.8} aria-hidden /> Directions
        </a>
        </>) : <p className="mt-1 text-[0.95rem] leading-snug opacity-80">We will share the address with you soon.</p>}
      </div>
    </div>
  )
}

function EventPanel({ event }: { event: WeddingEvent }) {
  const look = LOOK[event.id]
  const { ground, ink, accent } = event.colours
  const couple = `${wedding.couple.first} & ${wedding.couple.second}`

  return (
    <article className="e-panel group relative flex shrink-0 items-center overflow-hidden px-6 py-20 cinema:h-svh cinema:w-[92vw] cinema:px-[5vw] cinema:py-0" style={{ background: ground, color: ink }} aria-labelledby={`event-${event.id}`}>
      <p aria-hidden lang="gu" className={`e-hindi font-gujarati pointer-events-none absolute top-[2%] whitespace-nowrap text-[length:clamp(8rem,34vw,17rem)] leading-none opacity-[.11] cinema:bottom-[-3svh] cinema:top-auto cinema:text-[52svh] ${look.flip ? 'left-[2vw]' : 'right-[2vw]'}`}>{event.gujarati}</p>

      <div className={`relative mx-auto flex w-full max-w-[34rem] flex-col gap-10 cinema:mx-0 cinema:max-w-none cinema:items-center cinema:gap-[5vw] ${look.flip ? 'cinema:flex-row-reverse' : 'cinema:flex-row'}`}>
        <div className={`e-window relative w-[min(78vw,24rem)] shrink-0 overflow-hidden transition-transform duration-1000 ease-silk cinema:w-auto cinema:group-hover:scale-[1.025] ${look.flip ? 'self-end cinema:self-auto' : ''} ${look.window} ${look.box}`}>
          <div className="e-photo absolute inset-y-0 -inset-x-[12%]">
            <div className="h-full w-full transition-transform duration-[1600ms] ease-silk cinema:group-hover:scale-[1.07]">
              <Picture photo={event.photo} sizes="(min-width: 1024px) 70vh, 92vw" />
            </div>
          </div>
        </div>

        <div className="min-w-0 cinema:max-w-[33rem]">
          <h3 id={`event-${event.id}`} className="e-title relative z-10 -mt-[4.6rem] text-[length:clamp(4.4rem,21vw,8rem)] leading-[0.85] cinema:mt-0 cinema:text-[length:min(8vw,21svh)]">{event.name}</h3>
          <p className="e-detail mt-3 text-[length:var(--text-lead)] italic leading-snug" style={{ color: accent }}>{event.kicker}</p>
          <p className="e-detail mt-4 max-w-[40ch] cinema:mt-[2svh]">{event.text}</p>
          <p className="e-detail mt-2 max-w-[40ch] italic opacity-85">Wear: {event.dress.toLowerCase()}.</p>
          <Ticket event={event} />
          <div className="e-detail mt-7 cinema:mt-[3.4svh]">
            <button type="button" onClick={() => addToCalendar(event, couple, event.venue ? [event.venue.name, ...event.venue.address].join(', ') : '')} className="btn btn-line" style={{ '--fill': ink, '--over': ground } as CSSProperties}>
              <CalendarPlus size={18} strokeWidth={1.5} aria-hidden /> Add to calendar
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export function Events() {
  const root = useRef<HTMLElement>(null)
  const { title, intro, list } = wedding.events

  useGSAP(() => {
    const mm = gsap.matchMedia()

    // Desktop: the celebrations pass by sideways, like a procession.
    mm.add(CINEMA, () => {
      const section = root.current!
      const track = section.querySelector<HTMLElement>('.e-track')!
      const distance = () => track.scrollWidth - window.innerWidth
      const ride = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      gsap.utils.toArray<HTMLElement>('.e-panel', section).forEach((panel) => {
        const q = gsap.utils.selector(panel)
        const through = () => ({ trigger: panel, containerAnimation: ride, start: 'left right', end: 'right left', scrub: true })
        gsap.fromTo(q('.e-photo'), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: through() })
        gsap.fromTo(q('.e-hindi'), { x: '14vw' }, { x: '-14vw', ease: 'none', scrollTrigger: through() })
        gsap.from(q('.e-title'), { x: '9vw', autoAlpha: 0, duration: 1.3, scrollTrigger: { trigger: panel, containerAnimation: ride, start: 'left 62%' } })
        gsap.from(q('.e-detail'), { x: 46, autoAlpha: 0, stagger: 0.09, duration: 1.1, scrollTrigger: { trigger: panel, containerAnimation: ride, start: 'left 50%' } })
      })
      // Keyboard users: bring the focused celebration into view.
      const focus = (e: FocusEvent) => {
        const target = e.target as HTMLElement
        const panel = target.closest<HTMLElement>('.e-panel')
        if (!panel || !ride.scrollTrigger || !target.matches(':focus-visible')) return
        section.scrollLeft = 0
        window.scrollTo({ top: ride.scrollTrigger.start + Math.min(distance(), panel.offsetLeft - window.innerWidth * 0.04) })
      }
      section.addEventListener('focusin', focus)
      return () => section.removeEventListener('focusin', focus)
    })

    // Phones: the same scenes, told vertically.
    mm.add(`(max-width: 1023px) and ${MOTION}`, () => {
      gsap.utils.toArray<HTMLElement>('.e-panel', root.current).forEach((panel) => {
        const q = gsap.utils.selector(panel)
        gsap.fromTo(q('.e-photo'), { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } })
        gsap.from(q('.e-window'), { y: 80, scale: 0.9, autoAlpha: 0, duration: 1.4, scrollTrigger: { trigger: panel, start: 'top 72%' } })
        gsap.from(q('.e-title'), { yPercent: 40, autoAlpha: 0, duration: 1.2, scrollTrigger: { trigger: q('.e-title')[0], start: 'top 92%' } })
        q('.e-detail').forEach((line) => gsap.from(line, { y: 28, autoAlpha: 0, duration: 1, scrollTrigger: { trigger: line, start: 'top 94%' } }))
      })
      ScrollTrigger.sort()
    })
  }, { scope: root })

  return (
    <section ref={root} id="events" className="relative overflow-hidden bg-ivory">
      <div className="e-track flex flex-col cinema:w-max cinema:flex-row">
        <header className="relative shrink-0 px-6 pb-20 pt-10 cinema:flex cinema:h-svh cinema:w-[76vw] cinema:flex-col cinema:justify-center cinema:px-0 cinema:py-0 cinema:pl-[8vw]">
          <RevealText as="h2" by="chars" className="max-w-[9ch] text-[length:clamp(3.3rem,1.6rem+6.8vw,9.5rem)] leading-[0.9] text-burgundy">{title}</RevealText>
          <RevealText className="mt-8 max-w-[30ch] text-[length:var(--text-lead)] leading-snug text-muted">{intro}</RevealText>
          <img src="./images/vine.webp" alt="" aria-hidden width={82} height={226} loading="lazy" className="absolute right-8 top-6 h-40 w-auto rotate-12 cinema:right-[6vw] cinema:top-1/2 cinema:h-[46svh] cinema:-translate-y-1/2" />
        </header>
        {list.map((event) => <EventPanel key={event.id} event={event} />)}
      </div>
    </section>
  )
}
