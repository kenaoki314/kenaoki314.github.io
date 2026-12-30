import { flight } from '../config/flight'
let audio: AudioContext | undefined, engine: GainNode, master: GainNode
export function volume(on: boolean) {
  if (on && !audio) {
    const ctx = (audio = new AudioContext())
    master = ctx.createGain()
    master.connect(ctx.destination)
    engine = ctx.createGain()
    engine.gain.value = 0
    engine.connect(master)
    for (const frequency of [49, 49.24, 98, 32, 65]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain()
      osc.frequency.value = frequency
      osc.type = frequency < 40 ? 'triangle' : 'sine'
      gain.gain.value = frequency >= 49 && frequency !== 65 ? flight.cabin : 0.8
      osc.connect(gain).connect(frequency < 40 || frequency === 65 ? engine : master)
      osc.start()
    }
  }
  if (audio) {
    if (on) void audio.resume()
    master.gain.setTargetAtTime(on ? 1 : 0, audio.currentTime, 0.03)
  }
}
export function vibrate(p: number) {
  if (audio) engine.gain.setTargetAtTime(p * flight.vibration, audio.currentTime, 0.06)
}
export function tick() {
  if (!audio) return
  const t = audio.currentTime,
    o = audio.createOscillator(),
    g = audio.createGain()
  o.frequency.setValueAtTime(760, t)
  o.frequency.exponentialRampToValueAtTime(140, t + 0.04)
  g.gain.setValueAtTime(flight.feedback, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
  o.connect(g).connect(master)
  o.start()
  o.stop(t + 0.09)
}
