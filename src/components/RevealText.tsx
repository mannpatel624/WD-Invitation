import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, MOTION, SplitText, useGSAP } from '../lib/gsap'

type Props = { as?: ElementType; children: ReactNode; className?: string; by?: 'lines' | 'chars'; delay?: number; start?: string }

/** Lines (or letters) rise from behind a mask when they reach the reader. */
export function RevealText({ as: Tag = 'p', children, className, by = 'lines', delay = 0, start = 'top 86%' }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      const split = SplitText.create(ref.current!, {
        type: by === 'chars' ? 'words,chars' : 'lines',
        mask: by === 'chars' ? undefined : 'lines',
        linesClass: 'line',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(by === 'chars' ? self.chars : self.lines, {
            yPercent: by === 'chars' ? 60 : 110,
            opacity: by === 'chars' ? 0 : 1,
            rotate: by === 'chars' ? 4 : 0,
            duration: by === 'chars' ? 1.3 : 1.15,
            stagger: by === 'chars' ? 0.035 : 0.09,
            delay,
            scrollTrigger: { trigger: ref.current, start, once: true },
          }),
      })
      return () => split.revert()
    })
  }, [children])

  return <Tag ref={ref} className={className}>{children}</Tag>
}
