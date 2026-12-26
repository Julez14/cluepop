// Short, non-musical feedback tones. Initialize only during a user gesture.
let context: AudioContext | undefined
export function unlock() {
  try {
    context ??= new AudioContext()
    if (context.state !== 'running') void context.resume().catch(() => {})
  } catch {
    /* optional on older devices */
  }
}

const tones = {
  correct: [560, 1080, 0.19],
  pass: [330, 165, 0.24],
  tick: [540, 470, 0.1],
  go: [850, 850, 0.27],
  end: [660, 180, 0.55],
  tap: [450, 700, 0.085],
}
export function play(tone: keyof typeof tones) {
  if (!context || context.state !== 'running') return
  const [start, end, length] = tones[tone]
  const time = context.currentTime
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.frequency.setValueAtTime(start, time)
  osc.frequency.exponentialRampToValueAtTime(end, time + length)
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(0.24, time + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.001, time + length)
  osc.connect(gain).connect(context.destination)
  osc.start(time)
  osc.stop(time + length)
}
