import type { Photo } from '../config/wedding'

type Props = { photo: Photo; sizes: string; eager?: boolean; className?: string; plain?: boolean }

export const src = (name: string, width: 800 | 1600) => `./images/${name}-${width}.webp`

export function Picture({ photo, sizes, eager, className = '', plain }: Props) {
  return (
    <img
      src={src(photo.name, 1600)}
      srcSet={`${src(photo.name, 800)} 800w, ${src(photo.name, 1600)} ${photo.width}w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={photo.focus ? { objectPosition: photo.focus } : undefined}
      className={plain ? className : `h-full w-full object-cover ${className}`}
    />
  )
}
