import { useEffect, useRef } from 'react'

/**
 * A drone flight to Umiya Mata's temple at Unjha, in WebGL.
 *
 * The real photograph is lifted off its sky and laid over a depth map of the
 * temple's geometry (porch forward, wings turning away, shikhara and domes set
 * back, the plaza running toward you), so as the camera moves the temple has
 * true parallax. Behind it, a live sunset sky with drifting clouds.
 *
 * The flight: a close pass by the flags, pulling back and down to reveal the
 * whole temple, then a slow hovering orbit. Scrolling flies you toward the door.
 */

const SKY_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

const SKY_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying vec3 vWorld;
uniform sampler2D uSky;
uniform float uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}
void main() {
  // the real sky photograph, drifting very slowly as clouds do
  vec2 uv = vUv;
  uv.x += uTime * 0.0016;
  uv = (uv - 0.5) * (1.0 - 0.015 * sin(uTime * 0.05)) + 0.5;
  vec3 col = texture2D(uSky, clamp(uv, 0.001, 0.999)).rgb;
  // high wisps of cirrus sliding across the blue, above the real clouds
  vec2 q = vWorld.xy * vec2(0.16, 0.9) + vec2(uTime * 0.02, 0.0);
  float c = fbm(q + fbm(q * 0.6 - uTime * 0.006));
  c = smoothstep(0.56, 0.86, c) * smoothstep(2.0, 4.5, vWorld.y);
  col = mix(col, vec3(0.96, 0.98, 1.0), c * 0.35);
  // the sun, high and to the right, off the top of the frame
  float d = length((vWorld.xy - vec2(4.5, 8.0)) * vec2(1.0, 0.8));
  col += vec3(1.0, 0.96, 0.85) * pow(max(0.0, 1.0 - d / 7.0), 3.0) * 0.45;
  gl_FragColor = vec4(col, 1.0);
}`

const TEMPLE_VERT = /* glsl */ `
uniform sampler2D uDepth;
uniform float uRelief;
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  float d = texture2D(uDepth, uv).r;
  vDepth = d;
  vec3 p = position + vec3(0.0, 0.0, d * uRelief);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`

const TEMPLE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform float uTime;
varying vec2 vUv;
varying float vDepth;
void main() {
  vec4 c = texture2D(uMap, vUv);
  if (c.a < 0.04) discard;
  // the far courtyard softens into the blue haze; the plaza at your feet sits a little in shade
  vec3 haze = vec3(0.82, 0.88, 0.96);
  vec3 col = mix(c.rgb, haze, (1.0 - smoothstep(0.15, 0.6, vDepth)) * 0.22);
  col *= mix(1.0, 0.82, smoothstep(0.82, 0.18, vUv.y) * smoothstep(0.55, 1.0, vDepth));
  // cloud shadows drifting across the stone
  float shade = smoothstep(0.35, 0.75, sin(vUv.x * 5.0 - uTime * 0.12) * 0.5 + 0.5 + sin(vUv.y * 3.0 + uTime * 0.05) * 0.2);
  col *= 1.0 - shade * 0.07;
  gl_FragColor = vec4(col, c.a);
}`

type Props = { revealed: boolean; onReady?: () => void }

export function TempleFlight({ revealed, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const state = useRef({ revealed, revealAt: 0 })

  useEffect(() => {
    state.current.revealed = revealed
    if (revealed && !state.current.revealAt) state.current.revealAt = performance.now()
  }, [revealed])

  useEffect(() => {
    const el = host.current!
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import('three')
      if (disposed) return
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      if (!gl) return

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
      canvas.className = 'absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1200ms]'
      el.appendChild(canvas)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)

      const loader = new THREE.TextureLoader()
      const big = Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio, 2) > 1600
      const [map, depth, skyMap] = await Promise.all([
        loader.loadAsync(`./images/flight-temple-${big ? 2304 : 1280}.webp`),
        loader.loadAsync('./images/flight-depth.png'),
        loader.loadAsync('./images/flight-sky.webp'),
      ])
      if (disposed) { renderer.dispose(); return }
      map.anisotropy = renderer.capabilities.getMaxAnisotropy()
      map.generateMipmaps = true
      map.minFilter = THREE.LinearMipmapLinearFilter

      const uniforms = { uTime: { value: 0 } }
      // the sky photograph is 1280 x 1753: its clouds sit low, behind the courtyard walls
      const sky = new THREE.Mesh(
        new THREE.PlaneGeometry(17, 17 * (1753 / 1280)),
        new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: { ...uniforms, uSky: { value: skyMap } }, depthWrite: false }),
      )
      sky.position.set(0, -4.6 + (17 * (1753 / 1280)) / 2, -9)
      scene.add(sky)

      // the photograph is 4:3; 4 x 3 world units, the plaza's front edge at y = -1.5
      const temple = new THREE.Mesh(
        new THREE.PlaneGeometry(4, 3, 320, 240),
        new THREE.ShaderMaterial({
          vertexShader: TEMPLE_VERT, fragmentShader: TEMPLE_FRAG, transparent: true,
          uniforms: { uMap: { value: map }, uDepth: { value: depth }, uRelief: { value: 1.15 }, uTime: uniforms.uTime },
        }),
      )
      scene.add(temple)

      // framing: keep the flags in view, never show the photograph's edges
      const frame = { cy: 0, dist: 8 }
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight
        if (!w || !h) return
        renderer.setSize(w, h, false)
        const a = w / h
        camera.aspect = a
        camera.updateProjectionMatrix()
        const hs = a >= 1 ? 3.55 : THREE.MathUtils.clamp(2.6 + (0.95 * (a - 0.45)) / 0.2, 2.6, 3.55)
        const vs = hs / a
        const bottom = Math.max(-1.3, 1.5 - vs)
        frame.cy = bottom + vs / 2
        frame.dist = vs / 2 / Math.tan(THREE.MathUtils.degToRad(17.5)) + 1.15 * 0.68
      }
      const watch = new ResizeObserver(resize)
      watch.observe(el)
      resize()

      // pointer and scroll
      const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1
      }
      window.addEventListener('pointermove', onMove, { passive: true })
      let scroll = 0
      const onScroll = () => { scroll = THREE.MathUtils.clamp(window.scrollY / Math.max(1, el.clientHeight), 0, 1) }
      window.addEventListener('scroll', onScroll, { passive: true })

      // render only while the scene is on screen and the tab is visible
      let visible = true
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
      io.observe(el)

      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
      const pos = new THREE.Vector3(), look = new THREE.Vector3()
      let raf = 0, shown = false
      const t0 = performance.now()

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick)
        if (!visible || document.hidden) return
        const time = (now - t0) / 1000
        uniforms.uTime.value = time

        const s = state.current
        const k = s.revealAt ? ease(Math.min(1, (now - s.revealAt) / 6500)) : 0
        const hover = s.revealAt ? Math.min(1, Math.max(0, (now - s.revealAt) / 1000 - 5.5) / 3) : 0
        pointer.sx += (pointer.x - pointer.sx) * 0.04
        pointer.sy += (pointer.y - pointer.sy) * 0.04

        const { cy, dist } = frame
        // start: close by the flags, up high and off to the right
        const start = { x: 0.55, y: 1.0, z: dist * 0.42, lx: -0.35, ly: 1.05 }
        const end = { x: 0, y: cy, z: dist, lx: 0, ly: cy }
        const orbit = hover * Math.sin(time * 0.11)
        pos.set(
          THREE.MathUtils.lerp(start.x, end.x, k) + orbit * 0.42 + pointer.sx * 0.12,
          THREE.MathUtils.lerp(start.y, end.y, k) + hover * Math.sin(time * 0.17) * 0.06 - pointer.sy * 0.05,
          THREE.MathUtils.lerp(start.z, end.z, k) * (1 - scroll * 0.38),
        )
        look.set(
          THREE.MathUtils.lerp(start.lx, end.lx, k) + orbit * 0.12,
          THREE.MathUtils.lerp(start.ly, end.ly, k) - scroll * 0.55,
          0.3,
        )
        camera.position.copy(pos)
        camera.lookAt(look)
        renderer.render(scene, camera)
        if (!shown) { shown = true; canvas.style.opacity = '1'; onReady?.() }
      }
      raf = requestAnimationFrame(tick)

      cleanup = () => {
        cancelAnimationFrame(raf)
        watch.disconnect(); io.disconnect()
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('scroll', onScroll)
        temple.geometry.dispose(); sky.geometry.dispose()
        ;(temple.material as import('three').Material).dispose(); (sky.material as import('three').Material).dispose()
        map.dispose(); depth.dispose(); skyMap.dispose(); renderer.dispose()
        canvas.remove()
      }
    })()

    return () => { disposed = true; cleanup() }
  }, [onReady])

  return <div ref={host} aria-hidden className="absolute inset-0" />
}
