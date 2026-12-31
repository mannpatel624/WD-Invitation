import { useRef } from 'react'
import { Petals } from '../components/Petals'
import { RevealText } from '../components/RevealText'
import { wedding } from '../config/wedding'
import { dayNumber, monthName, yearNumber } from '../lib/dates'
import { gsap, MOTION, useGSAP } from '../lib/gsap'

/** Two threads meet and tie: the gathbandhan, the knot at the heart of the ceremony. */
export function Closing({ onReplay }: { onReplay: () => void }) {
  const root = useRef<HTMLElement>(null)
  const { text, sign } = wedding.closing
  const { first, second } = wedding.couple

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      gsap.fromTo('.z-tree', { '--grow': 0 }, { '--grow': 130, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'top -10%', scrub: 0.8 } })
      gsap.utils.toArray<SVGPathElement>('.z-knot path').forEach((path) => {
        const length = path.getTotalLength()
        gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 3, ease: 'power2.inOut', scrollTrigger: { trigger: '.z-knot', start: 'top 82%' } })
      })
    })
  }, { scope: root })

  return (
    <footer ref={root} className="relative overflow-hidden text-ivory" style={{ background: 'linear-gradient(#641d32, #35121f)' }}>
      <div aria-hidden className="z-tree tree-grow absolute bottom-0 left-1/2 aspect-[700/1365] h-[112%] -translate-x-1/2 lg:-left-[4%] lg:translate-x-0"><div className="tree-tint h-full w-full bg-[#8b3f54]/50" /></div>
      <div aria-hidden className="z-tree tree-grow absolute -right-[4%] bottom-0 hidden aspect-[700/1365] h-[112%] lg:block"><div className="tree-tint h-full w-full -scale-x-100 bg-[#8b3f54]/50" /></div>
      <Petals density={1} />

      <div className="relative mx-auto flex min-h-svh max-w-[74rem] flex-col items-center justify-center px-6 pb-20 pt-32 text-center">
        <RevealText as="h2" className="text-[length:clamp(2.7rem,1.5rem+5.6vw,6.6rem)] leading-[1.02]">{text}</RevealText>
        <svg aria-hidden viewBox="0 0 600 120" className="z-knot my-10 w-[min(88vw,34rem)] overflow-visible" fill="none" strokeWidth="2.4" strokeLinecap="round">
          <path stroke="#EBD5D0" d="M0 60C110 60 190 60 250 60C300 60 345 20 372 34C398 48 372 86 340 78C308 70 300 60 300 60" />
          <path stroke="#C6A15B" d="M600 60C490 60 410 60 350 60C300 60 255 100 228 86C202 72 228 34 260 42C292 50 300 60 300 60" />
        </svg>
        <p className="text-[length:var(--text-lead)] italic text-blush">{sign}</p>
        <RevealText by="chars" className="font-display mt-2 text-[length:clamp(2.6rem,0.5rem+10.4vw,11rem)] leading-none">{`${first} & ${second}`}</RevealText>
      </div>

      <div className="relative mx-auto flex max-w-[92rem] flex-col items-center gap-6 px-6 pb-[calc(env(safe-area-inset-bottom)+6rem)] text-center text-blush lg:flex-row lg:items-end lg:justify-between lg:px-12 lg:pb-12 lg:text-left">
        <div>
          <p className="text-[length:var(--text-lead)]">{wedding.hashtag}</p>
          <p className="italic">{dayNumber(wedding.date)} {monthName(wedding.date)} {yearNumber(wedding.date)}{wedding.city && `, ${wedding.city}`}</p>
          <button type="button" onClick={onReplay} className="mt-3 min-h-11"><span className="ulink">Open the envelope again</span></button>
        </div>
        <ul className="max-w-[46ch] space-y-1 text-[0.875rem] leading-snug text-blush/75 lg:mr-28 lg:text-right">
          {[...wedding.credits, ...(wedding.venue.name ? [wedding.venue.credit] : [])].map((credit) => (
            <li key={credit.text}><a href={credit.href} target="_blank" rel="noreferrer" className="underline decoration-blush/30 underline-offset-4 transition-colors hover:text-ivory">{credit.text}</a></li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
