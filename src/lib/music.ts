/**
 * A small generative score: a tanpura drone with plucked strings wandering
 * through Raga Yaman. Everything is synthesised, so there is nothing to licence.
 * Give `music` a file in the config to play a recording instead.
 */
const SA = 146.83
const SCALE = [0.9375, 1, 1.125, 1.25, 1.40625, 1.5, 1.6875, 1.875, 2, 2.25, 2.5, 3] // Yaman, just intonation

function pluck(ctx: BaseAudioContext, freq: number, seconds: number, decay: number, softness: number) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate)
  const out = buffer.getChannelData(0)
  const n = Math.max(2, Math.round(rate / freq))
  const ring = new Float32Array(n)
  let smooth = 0
  for (let i = 0; i < n; i++) ring[i] = smooth += (Math.random() * 2 - 1 - smooth) * softness
  for (let i = 0, p = 0; i < out.length; i++) {
    const next = (p + 1) % n
    out[i] = ring[p]
    ring[p] = (ring[p] + ring[next]) * 0.5 * decay
    p = next
  }
  return buffer
}

function hall(ctx: BaseAudioContext, seconds: number) {
  const buffer = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buffer.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2)
  }
  return buffer
}

export class Score {
  private ctx?: AudioContext
  private master?: GainNode
  private notes: AudioBuffer[] = []
  private drone: AudioBuffer[] = []
  private timer = 0
  private nextDrone = 0
  private nextNote = 0
  private droneStep = 0
  private position = 5
  private audio?: HTMLAudioElement
  private file: string

  constructor(file: string) {
    this.file = file
  }

  async play() {
    if (this.file) {
      this.audio ??= Object.assign(new Audio(this.file), { loop: true, volume: 0.6 })
      await this.audio.play()
      return
    }
    if (!this.ctx) this.build()
    const ctx = this.ctx!
    await ctx.resume()
    this.nextDrone = this.nextDrone < ctx.currentTime ? ctx.currentTime + 0.1 : this.nextDrone
    this.nextNote = ctx.currentTime + 2.4
    this.master!.gain.cancelScheduledValues(ctx.currentTime)
    this.master!.gain.setTargetAtTime(0.55, ctx.currentTime, 0.9)
    window.clearInterval(this.timer)
    this.timer = window.setInterval(() => this.schedule(), 200)
    this.schedule()
  }

  pause() {
    this.audio?.pause()
    if (!this.ctx) return
    window.clearInterval(this.timer)
    this.master!.gain.cancelScheduledValues(this.ctx.currentTime)
    this.master!.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25)
  }

  private build() {
    const ctx = (this.ctx = new AudioContext())
    const master = (this.master = ctx.createGain())
    master.gain.value = 0
    const reverb = ctx.createConvolver()
    reverb.buffer = hall(ctx, 3.6)
    const wet = ctx.createGain()
    wet.gain.value = 0.5
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 3400
    master.connect(tone).connect(ctx.destination)
    tone.connect(reverb).connect(wet).connect(ctx.destination)
    this.notes = SCALE.map((r) => pluck(ctx, SA * 2 * r, 3.6, 0.9975, 0.42))
    this.drone = [0.75, 1, 1, 0.5].map((r) => pluck(ctx, SA * r, 6, 0.9992, 0.2))
  }

  private strike(buffer: AudioBuffer, at: number, level: number, pan: number) {
    const ctx = this.ctx!
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const gain = ctx.createGain()
    gain.gain.value = level
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    source.connect(gain).connect(panner).connect(this.master!)
    source.start(at)
  }

  private schedule() {
    const ctx = this.ctx!
    const ahead = ctx.currentTime + 0.6
    while (this.nextDrone < ahead) {
      this.strike(this.drone[this.droneStep % 4], this.nextDrone, 0.3, this.droneStep % 2 ? 0.25 : -0.25)
      this.nextDrone += this.droneStep % 4 === 3 ? 1.7 : 1.05
      this.droneStep++
    }
    while (this.nextNote < ahead) {
      const step = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]
      this.position = Math.min(SCALE.length - 1, Math.max(0, this.position + step))
      const resting = this.position === 1 || this.position === 8
      this.strike(this.notes[this.position], this.nextNote, 0.26 + Math.random() * 0.1, 0.1)
      this.nextNote += resting ? 2.6 + Math.random() * 1.6 : [0.52, 0.52, 1.05, 1.55][Math.floor(Math.random() * 4)]
    }
  }
}
