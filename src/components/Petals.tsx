import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/gsap'

type Petal = { x: number; y: number; size: number; speed: number; sway: number; phase: number; spin: number; angle: number; tumble: number; sprite: number; depth: number }

const TONES = [['#f3dcd7', '#d9a7a3'], ['#e9bfbb', '#b9616e'], ['#c96f7d', '#8a2c42'], ['#f7e7de', '#dcb9a8']]

/** Paint each petal once, then only move the bitmap: cheap enough for phones. */
function paint([light, deep]: string[]) {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')!
  g.translate(48, 48)
  g.beginPath()
  g.moveTo(0, 38)
  g.bezierCurveTo(-34, 18, -36, -22, -12, -36)
  g.bezierCurveTo(-4, -40, 0, -34, 2, -31)
  g.bezierCurveTo(8, -38, 18, -38, 24, -28)
  g.bezierCurveTo(38, -6, 26, 22, 0, 38)
  const fill = g.createRadialGradient(-6, -18, 4, 0, 10, 58)
  fill.addColorStop(0, light)
  fill.addColorStop(1, deep)
  g.fillStyle = fill
  g.fill()
  g.clip()
  g.strokeStyle = deep
  g.globalAlpha = 0.28
  g.lineWidth = 0.8
  for (let i = -3; i <= 3; i++) {
    g.beginPath()
    g.moveTo(0, 38)
    g.quadraticCurveTo(i * 11, 4, i * 9, -36)
    g.stroke()
  }
  return c
}

export function Petals({ density = 1, className = '' }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const sprites = TONES.map(paint)
    let width = 0, height = 0, raf = 0, last = 0, visible = false
    let petals: Petal[] = []

    const make = (anywhere: boolean): Petal => {
      const depth = Math.random()
      return {
        x: Math.random() * width, y: anywhere ? Math.random() * height : -40,
        size: 9 + depth * 17, speed: 16 + depth * 30, sway: 14 + Math.random() * 30, phase: Math.random() * 7,
        spin: (Math.random() - 0.5) * 0.9, angle: Math.random() * 7, tumble: 0.5 + Math.random() * 1.1,
        sprite: Math.floor(Math.random() * sprites.length), depth,
      }
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(30, 9 + width / 70) * density)
      petals = Array.from({ length: count }, (_, i) => petals[i] ?? make(true))
    }
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, width, height)
      petals.forEach((p, i) => {
        p.y += p.speed * dt
        p.angle += p.spin * dt
        if (p.y > height + 40) petals[i] = make(false)
        const x = p.x + Math.sin(t * 0.55 + p.phase) * p.sway
        ctx.save()
        ctx.translate(x, p.y)
        ctx.rotate(p.angle)
        ctx.scale(Math.cos(t * p.tumble + p.phase) * 0.75 + 0.25, 1)
        ctx.globalAlpha = 0.45 + p.depth * 0.5
        ctx.drawImage(sprites[p.sprite], -p.size, -p.size, p.size * 2, p.size * 2)
        ctx.restore()
      })
      if (visible) raf = requestAnimationFrame(draw)
    }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) { last = performance.now(); raf = requestAnimationFrame(draw) }
    })
    const size = new ResizeObserver(resize)
    resize()
    watch.observe(canvas)
    size.observe(canvas)
    return () => { cancelAnimationFrame(raf); watch.disconnect(); size.disconnect() }
  }, [density])

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
