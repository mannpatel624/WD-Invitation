import { wedding } from '../config/wedding'

const { first, second } = wedding.couple

/** The wax is an image; the initials are pressed into it from the config. */
export function Seal({ className = '' }: { className?: string }) {
  return (
    <span className={`relative block aspect-square select-none ${className}`} style={{ containerType: 'inline-size' }}>
      <img src="./images/seal.webp" alt="" width={520} height={520} draggable={false} className="h-full w-full" />
      <span aria-hidden className="font-display absolute inset-0 flex items-center justify-center gap-[0.12em] leading-none" style={{ fontSize: '23cqw', color: '#d9b873', textShadow: '-0.018em -0.022em 0.012em #fdf3d6, 0.022em 0.03em 0.02em #5c3c13, 0.04em 0.055em 0.06em #6d4a1d' }}>
        {first[0]}<span style={{ fontSize: '0.5em' }}>&amp;</span>{second[0]}
      </span>
    </span>
  )
}
