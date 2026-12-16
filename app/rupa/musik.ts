// A slow four-chord loop played by the browser itself, so there is no audio file and no licence to track.
const CHORDS = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]
const TUNE = [72, 76, 79, 76, 74, 0, 72, 69, 71, 74, 79, 0, 76, 74, 71, 67, 69, 72, 77, 76, 0, 72, 74, 69, 67, 71, 76, 0, 79, 76, 74, 72]
const BEAT = 60 / 74
export const BAR = BEAT * 4
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

function note(ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, freq: number, at: number, attack: number, length: number, level: number) {
  const osc = new OscillatorNode(ctx, { type, frequency: freq })
  const gain = new GainNode(ctx, { gain: 0 })
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(level, at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + length)
}

/** Builds the mixer and returns a function that writes one bar of music at a given time. */
export function band(ctx: BaseAudioContext, out: AudioNode) {
  const soft = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1500 })
  const echo = new DelayNode(ctx, { delayTime: BEAT * 0.75, maxDelayTime: 2 })
  const again = new GainNode(ctx, { gain: 0.34 })
  soft.connect(out)
  soft.connect(echo).connect(again).connect(echo)
  again.connect(out)
  return (bar: number, at: number) => {
    const chord = CHORDS[bar % 4]!
    for (const n of chord) note(ctx, soft, 'triangle', hz(n), at, 0.7, BAR * 1.15, 0.05)
    note(ctx, out, 'sine', hz(chord[0]! - 12), at, 0.04, BEAT * 2, 0.15)
    note(ctx, out, 'sine', hz(chord[0]! - 12), at + BEAT * 2.5, 0.04, BEAT * 1.4, 0.11)
    for (let i = 0; i < 8; i++) {
      const n = TUNE[(bar % 4) * 8 + i]
      if (n) note(ctx, soft, 'sine', hz(n), at + i * BEAT / 2, 0.012, 1.1, 0.1)
    }
  }
}

/** Starts playing; call it from a click, because browsers block sound before one. */
export function createMusic() {
  const ctx = new AudioContext()
  const master = new GainNode(ctx, { gain: 0 })
  master.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 1)
  master.connect(ctx.destination)
  const write = band(ctx, master)
  let bar = 0
  let next = ctx.currentTime + 0.1
  // Two bars ahead, because background tabs run timers only about once a second.
  const fill = () => { while (next < ctx.currentTime + BAR * 2) { write(bar++, next); next += BAR } }
  fill()
  const timer = setInterval(fill, 500)
  return {
    // The context's clock stops too, so the song continues from the same note.
    pause: () => ctx.suspend(),
    play: () => ctx.resume(),
    close: () => { clearInterval(timer); return ctx.close() },
  }
}
