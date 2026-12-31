import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { RevealText } from '../components/RevealText'
import { wedding } from '../config/wedding'
import { clock, longDate, yearNumber } from '../lib/dates'
import { gsap, MOTION, useGSAP } from '../lib/gsap'

const target = new Date(wedding.date).getTime()
const left = () => Math.max(0, Math.floor((target - Date.now()) / 1000))
const two = (n: number) => String(n).padStart(2, '0')

function Digit({ value }: { value: string }) {
  const still = useReducedMotion()
  return (
    <span className="relative inline-grid h-[1.1em] w-[0.56em] justify-center overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          className="col-start-1 row-start-1 text-center leading-[1.1]"
          initial={still ? false : { y: '105%' }}
          animate={{ y: '0%' }}
          exit={still ? { opacity: 0 } : { y: '-105%' }}
          transition={{ duration: 0.6, ease: [0.22, 0.8, 0.2, 1] }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** The time left, set in one quiet row: large figures, fine gold rules, open space. */
export function Countdown() {
  const root = useRef<HTMLElement>(null)
  const [total, setTotal] = useState(left)

  useEffect(() => {
    const id = window.setInterval(() => setTotal(left()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      const scrollTrigger = { trigger: '.c-body', start: 'top 82%' }
      gsap.from('.c-rule', { scaleY: 0, stagger: 0.12, duration: 1.4, scrollTrigger })
      gsap.from('.c-in', { y: 24, autoAlpha: 0, stagger: 0.1, scrollTrigger: { ...scrollTrigger } })
    })
  }, { scope: root })

  const done = total === 0
  const days = Math.floor(total / 86400)
  const units = [
    { label: 'Days', value: String(days) },
    { label: 'Hours', value: two(Math.floor((total % 86400) / 3600)) },
    { label: 'Minutes', value: two(Math.floor((total % 3600) / 60)) },
    { label: 'Seconds', value: two(total % 60) },
  ]

  return (
    <section ref={root} id="countdown" className="bg-ivory px-4 py-32 text-center text-burgundy sm:px-6 lg:py-52">
      <RevealText as="h2" className="mx-auto max-w-[22ch] text-[length:var(--text-chapter)]">
        {done ? wedding.countdown.after : wedding.countdown.title}
      </RevealText>

      <div className="c-body">
        {!done && (
          <div role="timer" aria-label={`${days} days until the wedding`} className="c-row mx-auto mt-16 flex max-w-[76rem] justify-center lg:mt-24">
            {units.map(({ label, value }, i) => (
              <div key={label} aria-hidden className="relative px-[3.4vw] lg:px-[min(3.6vw,3.6rem)]">
                {i > 0 && <span className="c-rule absolute inset-y-[6%] left-0 w-px origin-top bg-gold" />}
                <p className="c-in flex justify-center text-[length:min(12.4vw,8.5rem)] lining-nums leading-none">
                  {value.split('').map((d, n) => <Digit key={value.length - n} value={d} />)}
                </p>
                <p className="c-in mt-3 text-[length:clamp(0.95rem,0.8rem+0.6vw,1.35rem)] text-muted lg:mt-5">{label}</p>
              </div>
            ))}
          </div>
        )}
        <p className="c-in mt-14 text-[length:var(--text-lead)] leading-snug lg:mt-20">
          {longDate(wedding.date)} {yearNumber(wedding.date)}, {clock(wedding.date)}
        </p>
      </div>
    </section>
  )
}
