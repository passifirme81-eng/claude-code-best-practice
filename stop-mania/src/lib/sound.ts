/** Efeitos sonoros sintetizados na hora (Web Audio): nenhum arquivo para baixar. */
let ctx: AudioContext | null = null
let soundOn = true
let vibrateOn = true

export function configureFeedback(sound: boolean, vibrate: boolean) {
  soundOn = sound
  vibrateOn = vibrate
}

function audio(): AudioContext | null {
  if (!soundOn) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null // navegador sem áudio: o jogo segue mudo
  }
}

function tone(freq: number, at = 0, dur = 0.12, type: OscillatorType = 'triangle', gain = 0.16, slideTo?: number) {
  const c = audio()
  if (!c) return
  const t = c.currentTime + at
  const osc = c.createOscillator()
  const vol = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  vol.gain.setValueAtTime(0.0001, t)
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.008)
  vol.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(vol).connect(c.destination)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}

function noise(at: number, dur: number, gain: number, cutoff: number) {
  const c = audio()
  if (!c) return
  const t = c.currentTime + at
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2
  const src = c.createBufferSource()
  const filter = c.createBiquadFilter()
  const vol = c.createGain()
  src.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.value = cutoff
  vol.gain.value = gain
  src.connect(filter).connect(vol).connect(c.destination)
  src.start(t)
}

const buzz = (pattern: number | number[]) => {
  if (vibrateOn) navigator.vibrate?.(pattern)
}

export const sfx = {
  tap: () => tone(520, 0, 0.06, 'triangle', 0.09, 700),
  tick: () => tone(1150, 0, 0.025, 'square', 0.022),
  hop: () => tone(430, 0, 0.05, 'triangle', 0.07),
  start: () => {
    tone(180, 0, 0.55, 'sawtooth', 0.07, 900)
    noise(0, 0.5, 0.1, 1800)
    buzz(30)
  },
  letter: () => {
    noise(0, 0.4, 0.3, 2600)
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.05, 0.35, 'triangle', 0.15))
    buzz(50)
  },
  theme: () => {
    ;[659, 880, 1175].forEach((f, i) => tone(f, i * 0.07, 0.28, 'sine', 0.16))
    buzz(35)
  },
  player: () => {
    ;[392, 523, 784].forEach((f, i) => tone(f, i * 0.09, 0.3, 'square', 0.06))
    buzz([40, 40, 60])
  },
  good: () => { tone(660, 0, 0.1); tone(990, 0.08, 0.18) },
  bad: () => tone(240, 0, 0.25, 'sawtooth', 0.06, 130),
  countdown: () => tone(880, 0, 0.07, 'square', 0.05),
  stop: () => {
    ;[466, 587, 698].forEach((f) => tone(f, 0, 0.75, 'sawtooth', 0.07))
    noise(0, 0.35, 0.35, 900)
    buzz([120, 50, 160])
  },
  victory: () => {
    ;[523, 523, 523, 698, 880, 1047].forEach((f, i) => tone(f, [0, 0.13, 0.26, 0.39, 0.56, 0.73][i], i === 5 ? 0.8 : 0.22, 'triangle', 0.18))
    ;[262, 349, 440].forEach((f) => tone(f, 0.73, 0.9, 'sine', 0.1))
    buzz([60, 40, 60, 40, 200])
  },
}
