export type Cue = 'key' | 'portal' | 'awaken'

export class Soundscape {
  private ctx = new AudioContext()
  private mix = this.ctx.createGain()
  private active = false
  private spark: ReturnType<typeof setTimeout> | undefined

  constructor() {
    this.mix.gain.value = 0
    this.mix.connect(this.ctx.destination)
    for (const frequency of [39.2, 58.73, 78.64, 117.32]) {
      const note = this.ctx.createOscillator()
      const level = this.ctx.createGain()
      const wave = this.ctx.createOscillator()
      const depth = this.ctx.createGain()
      note.frequency.value = frequency
      level.gain.value = 0.22
      wave.frequency.value = frequency / 1200
      depth.gain.value = 0.11
      wave.connect(depth).connect(level.gain)
      note.connect(level).connect(this.mix)
      wave.start()
      note.start()
    }
    this.embers()
    document.addEventListener('visibilitychange', this.visibility)
  }

  private embers = () => {
    if (this.active && !document.hidden) {
      const { sampleRate } = this.ctx
      const buffer = this.ctx.createBuffer(1, Math.floor(sampleRate / 16), sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() - .5) * Math.exp(-12 * i / data.length) * .16
      const noise = this.ctx.createBufferSource()
      const filter = this.ctx.createBiquadFilter()
      filter.frequency.value = 1200 + Math.random() * 1100
      noise.buffer = buffer
      noise.connect(filter).connect(this.mix)
      noise.start()
    }
    this.spark = setTimeout(this.embers, 450 + Math.random() * 3100)
  }

  private visibility = () => {
    if (document.hidden) void this.ctx.suspend()
    else if (this.active) void this.ctx.resume()
  }

  async enable() {
    await this.ctx.resume()
    this.active = true
    this.mix.gain.setTargetAtTime(.16, this.ctx.currentTime, .65)
  }

  play(cue: Cue) {
    if (!this.active || document.hidden) return
    const tone = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const now = this.ctx.currentTime
    const duration = cue === 'key' ? .085 : cue === 'portal' ? .68 : 1.6
    tone.frequency.setValueAtTime(cue === 'key' ? 840 : 185, now)
    tone.frequency.exponentialRampToValueAtTime(cue === 'key' ? 520 : 37, now + duration)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(cue === 'key' ? .18 : .7, now + .01)
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration)
    tone.connect(gain).connect(this.mix)
    tone.start(now)
    tone.stop(now + duration + .01)
  }

  dispose() {
    clearTimeout(this.spark)
    this.active = false
    document.removeEventListener('visibilitychange', this.visibility)
    this.mix.gain.setTargetAtTime(0, this.ctx.currentTime, .025)
    setTimeout(() => void this.ctx.close(), 150)
  }
}
