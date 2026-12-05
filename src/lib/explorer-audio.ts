'use client'

/**
 * explorer-audio — fully synthesized sound engine for Light Explorer.
 * Zero audio asset files: every sound is generated with the Web Audio API.
 *
 * Design:
 * - Module-level singleton (`leAudio`). Every method is a safe no-op before
 *   the first user gesture (`unlock()`), in browsers without AudioContext,
 *   and never throws (entry points are try/catch-guarded) so audio problems
 *   can never break the app.
 * - One shared AudioContext + master gain (~0.5) → destination. Muting ramps
 *   the master gain smoothly (no clicks).
 * - Per-play nodes are always stopped and disconnected (onended cleanup) —
 *   no leaks. The vacuum pump and magnetic ballast each use one fading loop.
 */

type AudioContextCtor = new () => AudioContext

/** Live nodes of the looping vacuum-pump hum. */
interface PumpVoice {
  src: AudioBufferSourceNode
  filter: BiquadFilterNode
  gain: GainNode
  lfo: OscillatorNode
  lfoGain: GainNode
}

const MASTER_LEVEL = 0.5
const PUMP_LEVEL = 0.065
const MUTE_RAMP_S = 0.08
const SILENCE = 0.0001

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false
let pump: PumpVoice | null = null
let dynamo: { oscillator: OscillatorNode; gain: GainNode } | null = null
let ballast: { oscillator: OscillatorNode; filter: BiquadFilterNode; gain: GainNode; pan: StereoPannerNode } | null = null
let whiteNoise: AudioBuffer | null = null
let brownNoise: AudioBuffer | null = null

function getCtor(): AudioContextCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as {
    AudioContext?: AudioContextCtor
    webkitAudioContext?: AudioContextCtor
  }
  return w.AudioContext ?? w.webkitAudioContext
}

/** The engine only makes sound after unlock() created the graph. */
function graph(): { c: AudioContext; m: GainNode } | null {
  if (!ctx || !master) return null
  return { c: ctx, m: master }
}

/** Cached 2 s white-noise buffer, shared by every burst. */
function whiteBuffer(c: AudioContext): AudioBuffer {
  if (whiteNoise) return whiteNoise
  const len = Math.floor(c.sampleRate * 2)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  whiteNoise = buf
  return buf
}

/** Cached 2 s brown-noise buffer (heavy, motor-like) for the pump hum. */
function brownBuffer(c: AudioContext): AudioBuffer {
  if (brownNoise) return brownNoise
  const len = Math.floor(c.sampleRate * 2)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = last * 3.5
  }
  brownNoise = buf
  return buf
}

/** Disconnect every node once all of the play's sources have ended. */
function cleanupOnEnd(sources: AudioScheduledSourceNode[], extra: AudioNode[]): void {
  let left = sources.length
  const dispose = () => {
    left -= 1
    if (left > 0) return
    for (const s of sources) {
      try {
        s.disconnect()
      } catch {
        /* already disconnected */
      }
    }
    for (const n of extra) {
      try {
        n.disconnect()
      } catch {
        /* already disconnected */
      }
    }
  }
  for (const s of sources) s.onended = dispose
}

/** Shaped noise burst through a bandpass — the backbone of every click. */
function noiseBurst(
  c: AudioContext,
  out: AudioNode,
  t0: number,
  opts: { freq: number; q: number; peak: number; decay: number; dur: number }
): void {
  const src = c.createBufferSource()
  src.buffer = whiteBuffer(c)
  src.loop = true
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = opts.freq
  bp.Q.value = opts.q
  const g = c.createGain()
  g.gain.setValueAtTime(SILENCE, t0)
  g.gain.exponentialRampToValueAtTime(opts.peak, t0 + 0.004)
  g.gain.exponentialRampToValueAtTime(SILENCE, t0 + opts.decay)
  src.connect(bp)
  bp.connect(g)
  g.connect(out)
  src.start(t0, Math.random() * 1.5)
  src.stop(t0 + opts.dur)
  cleanupOnEnd([src], [bp, g])
}

/** A one-shot may only run on a live clock; nudge suspended contexts back. */
function ready(c: AudioContext): boolean {
  if (c.state !== 'running') {
    try {
      void c.resume()
    } catch {
      /* resume refused — stay silent */
    }
    return false
  }
  return true
}

export const leAudio = {
  /**
   * Create (or resume) the AudioContext inside a user gesture.
   * Applies the current mute preference to the fresh master gain.
   */
  unlock(): void {
    try {
      if (ctx && master) {
        if (ctx.state === 'suspended') void ctx.resume()
        return
      }
      const Ctor = getCtor()
      if (!Ctor) return
      const c = new Ctor()
      const m = c.createGain()
      m.gain.value = muted ? SILENCE : MASTER_LEVEL
      m.connect(c.destination)
      ctx = c
      master = m
      if (c.state === 'suspended') void c.resume()
    } catch {
      /* audio unavailable — the experience runs silently */
    }
  },

  /** Smoothly ramp the master gain (avoid clicks). */
  setMuted(m: boolean): void {
    muted = m
    try {
      if (!ctx || !master) return
      const t = ctx.currentTime
      const g = master.gain
      g.cancelScheduledValues(t)
      g.setValueAtTime(Math.max(g.value, SILENCE), t)
      g.exponentialRampToValueAtTime(m ? SILENCE : MASTER_LEVEL, t + MUTE_RAMP_S)
    } catch {
      /* noop */
    }
  },

  /** Tab hidden — halt every voice (pump hum must not drone). */
  suspend(): void {
    try {
      if (ctx && ctx.state === 'running') void ctx.suspend()
    } catch {
      /* noop */
    }
  },

  /** Tab visible again — resume only when the user wants sound. */
  resumeIfUnmuted(isMuted: boolean): void {
    muted = isMuted
    try {
      if (ctx && ctx.state === 'suspended' && !isMuted) void ctx.resume()
    } catch {
      /* noop */
    }
  },

  /** Knife switch: closing = lower + louder clack, opening = snappier. */
  switchClick(on: boolean): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      noiseBurst(
        g.c,
        g.m,
        t0,
        on
          ? { freq: 2400, q: 1.1, peak: 0.5, decay: 0.05, dur: 0.08 }
          : { freq: 3300, q: 1.4, peak: 0.42, decay: 0.035, dur: 0.06 }
      )
      // copper blade settling — short filtered square blip
      const osc = g.c.createOscillator()
      osc.type = 'square'
      const lp = g.c.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1200
      const og = g.c.createGain()
      const f0 = on ? 210 : 300
      osc.frequency.setValueAtTime(f0, t0)
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.72, t0 + 0.03)
      og.gain.setValueAtTime(SILENCE, t0)
      og.gain.exponentialRampToValueAtTime(on ? 0.16 : 0.13, t0 + 0.003)
      og.gain.exponentialRampToValueAtTime(SILENCE, t0 + (on ? 0.045 : 0.028))
      osc.connect(lp)
      lp.connect(og)
      og.connect(g.m)
      osc.start(t0)
      osc.stop(t0 + 0.07)
      cleanupOnEnd([osc], [lp, og])
    } catch {
      /* audio is best-effort */
    }
  },

  /** Looping vacuum-pump hum. Idempotent — never stacks a second loop. */
  pumpStart(): void {
    try {
      const g = graph()
      if (!g || pump) return
      const t0 = g.c.currentTime
      const src = g.c.createBufferSource()
      src.buffer = brownBuffer(g.c)
      src.loop = true
      const filter = g.c.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 210
      filter.Q.value = 0.7
      const gain = g.c.createGain()
      gain.gain.setValueAtTime(SILENCE, t0)
      gain.gain.exponentialRampToValueAtTime(PUMP_LEVEL, t0 + 0.35)
      // slow piston wobble
      const lfo = g.c.createOscillator()
      lfo.type = 'sine'
      lfo.frequency.value = 7.2
      const lfoGain = g.c.createGain()
      lfoGain.gain.value = PUMP_LEVEL * 0.3
      src.connect(filter)
      filter.connect(gain)
      gain.connect(g.m)
      lfo.connect(lfoGain)
      lfoGain.connect(gain.gain)
      src.start(t0)
      lfo.start(t0)
      pump = { src, filter, gain, lfo, lfoGain }
    } catch {
      /* audio is best-effort */
    }
  },

  /**
   * Pump workload — as the vacuum deepens the pump works against less
   * air, so the hum tightens (brighter lowpass, slightly faster piston
   * wobble). Safe no-op while the loop is not running.
   */
  pumpWork(level: number): void {
    try {
      if (!ctx || !pump) return
      const t = ctx.currentTime
      const k = Math.min(1, Math.max(0, level))
      pump.filter.frequency.setTargetAtTime(210 + k * 150, t, 0.5)
      pump.lfo.frequency.setTargetAtTime(7.2 + k * 1.8, t, 0.5)
    } catch {
      /* audio is best-effort */
    }
  },

  /** Fade the pump out and disconnect everything. No-op when not running. */
  pumpStop(): void {
    try {
      if (!ctx || !pump) return
      const voice = pump
      pump = null // freed immediately — a new pumpStart may begin at once
      const t = ctx.currentTime
      const fade = (p: AudioParam) => {
        p.cancelScheduledValues(t)
        p.setValueAtTime(Math.max(p.value, SILENCE), t)
        p.exponentialRampToValueAtTime(SILENCE, t + 0.22)
      }
      fade(voice.gain.gain)
      fade(voice.lfoGain.gain)
      voice.src.stop(t + 0.3)
      voice.lfo.stop(t + 0.3)
      cleanupOnEnd([voice.src, voice.lfo], [voice.filter, voice.gain, voice.lfoGain])
    } catch {
      /* audio is best-effort */
    }
  },

  /** Soft magnetic buzz, positioned by the HID floor. */
  ballastHum(level: number, pan = 0): void {
    try {
      const g = graph()
      if (!g) return
      const now = g.c.currentTime
      if (level < 0.003 || muted) {
        if (!ballast) return
        const voice = ballast
        ballast = null
        voice.gain.gain.setTargetAtTime(SILENCE, now, 0.034)
        voice.oscillator.stop(now + 0.16)
        cleanupOnEnd([voice.oscillator], [voice.filter, voice.gain, voice.pan])
        return
      }
      if (g.c.state !== 'running') return
      if (!ballast) {
        const oscillator = g.c.createOscillator()
        oscillator.type = 'triangle'
        oscillator.frequency.value = 120
        const filter = g.c.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 360
        const gain = g.c.createGain()
        gain.gain.value = SILENCE
        const stereo = g.c.createStereoPanner()
        oscillator.connect(filter).connect(gain).connect(stereo).connect(g.m)
        oscillator.start(now)
        ballast = { oscillator, filter, gain, pan: stereo }
      }
      ballast.gain.gain.setTargetAtTime(SILENCE + Math.min(1, level) * 0.047, now, 0.085)
      ballast.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, 0.085)
    } catch {
      /* audio is best-effort */
    }
  },

  mercuryTick(): void {
    try {
      const g = graph()
      if (!g || muted || g.c.state !== 'running') return
      noiseBurst(g.c, g.m, g.c.currentTime, { freq: 590, q: 6, peak: 0.19, decay: 0.038, dur: 0.05 })
    } catch { /* audio is best-effort */ }
  },

  dynamoHum(running: boolean): void {
    try {
      const g = graph()
      if (!g) return
      const now = g.c.currentTime
      if (!running && dynamo) {
        const { oscillator, gain } = dynamo
        dynamo = null
        gain.gain.setTargetAtTime(SILENCE, now, 0.05)
        oscillator.stop(now + 0.25)
        cleanupOnEnd([oscillator], [gain])
      } else if (running && !dynamo) {
        const oscillator = g.c.createOscillator()
        const gain = g.c.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = 94
        gain.gain.value = SILENCE
        oscillator.connect(gain).connect(g.m)
        oscillator.start(now)
        gain.gain.setTargetAtTime(0.038, now, 0.16)
        dynamo = { oscillator, gain }
      }
    } catch { /* audio is best-effort */ }
  },

  basketRustle(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      noiseBurst(g.c, g.m, g.c.currentTime, { freq: 1550, q: 0.8, peak: 0.16, decay: 0.12, dur: 0.14 })
    } catch { /* audio is best-effort */ }
  },

  /**
   * Gas valve — a short filtered-noise hiss (the nitrogen line breathing
   * into the bulb). One-shot on every valve open/close; no loop to manage.
   */
  gasValveHiss(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      const src = g.c.createBufferSource()
      src.buffer = brownBuffer(g.c)
      const bp = g.c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.setValueAtTime(2600, t0)
      bp.frequency.exponentialRampToValueAtTime(4200, t0 + 0.4)
      bp.Q.value = 0.9
      const gain = g.c.createGain()
      gain.gain.setValueAtTime(SILENCE, t0)
      gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.03)
      gain.gain.exponentialRampToValueAtTime(SILENCE, t0 + 0.55)
      src.connect(bp)
      bp.connect(gain)
      gain.connect(g.m)
      src.start(t0)
      src.stop(t0 + 0.6)
      cleanupOnEnd([src], [bp, gain])
    } catch {
      /* audio is best-effort */
    }
  },

  /** Glass tip sealed — two detuned sine partials with a start gliss. */
  sealTing(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      const partial = (freq: number, peak: number, decay: number) => {
        const osc = g.c.createOscillator()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq * 1.05, t0)
        osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.035)
        const og = g.c.createGain()
        og.gain.setValueAtTime(SILENCE, t0)
        og.gain.exponentialRampToValueAtTime(peak, t0 + 0.004)
        og.gain.exponentialRampToValueAtTime(SILENCE, t0 + decay)
        osc.connect(og)
        og.connect(g.m)
        osc.start(t0)
        osc.stop(t0 + decay + 0.05)
        cleanupOnEnd([osc], [og])
      }
      partial(2100, 0.075, 0.9)
      partial(3150, 0.045, 0.65)
      noiseBurst(g.c, g.m, t0, { freq: 5200, q: 2, peak: 0.04, decay: 0.02, dur: 0.03 })
    } catch {
      /* audio is best-effort */
    }
  },

  /** Filament burns through: crack, thump, trailing crackles (~0.6 s). */
  burnout(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      // sharp glassy crack
      noiseBurst(g.c, g.m, t0, { freq: 3800, q: 0.8, peak: 0.5, decay: 0.07, dur: 0.1 })
      // low body thump
      const thump = g.c.createOscillator()
      thump.type = 'sine'
      thump.frequency.setValueAtTime(170, t0)
      thump.frequency.exponentialRampToValueAtTime(58, t0 + 0.22)
      const tg = g.c.createGain()
      tg.gain.setValueAtTime(SILENCE, t0)
      tg.gain.exponentialRampToValueAtTime(0.42, t0 + 0.008)
      tg.gain.exponentialRampToValueAtTime(SILENCE, t0 + 0.3)
      thump.connect(tg)
      tg.connect(g.m)
      thump.start(t0)
      thump.stop(t0 + 0.35)
      cleanupOnEnd([thump], [tg])
      // tiny delayed crackle ticks
      const delays = [0.12, 0.24, 0.38, 0.52]
      for (let i = 0; i < delays.length; i++) {
        noiseBurst(g.c, g.m, t0 + delays[i], {
          freq: 2800 + i * 700 + Math.random() * 400,
          q: 3,
          peak: 0.11 - i * 0.018,
          decay: 0.03,
          dur: 0.045,
        })
      }
    } catch {
      /* audio is best-effort */
    }
  },

  /** Woody tick for build-step advances (< 80 ms, very quiet). */
  buildTick(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      const f = 640 * (0.96 + Math.random() * 0.08)
      const osc = g.c.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = f
      const bp = g.c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = f
      bp.Q.value = 4
      const og = g.c.createGain()
      og.gain.setValueAtTime(SILENCE, t0)
      og.gain.exponentialRampToValueAtTime(0.07, t0 + 0.003)
      og.gain.exponentialRampToValueAtTime(SILENCE, t0 + 0.055)
      osc.connect(bp)
      bp.connect(og)
      og.connect(g.m)
      osc.start(t0)
      osc.stop(t0 + 0.08)
      cleanupOnEnd([osc], [bp, og])
      noiseBurst(g.c, g.m, t0, { freq: f, q: 5, peak: 0.04, decay: 0.02, dur: 0.03 })
    } catch {
      /* audio is best-effort */
    }
  },

  /** Camera-shutter double click for snapshots (< 150 ms). */
  shutter(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      noiseBurst(g.c, g.m, t0, { freq: 3400, q: 1.6, peak: 0.3, decay: 0.02, dur: 0.035 })
      noiseBurst(g.c, g.m, t0 + 0.07, { freq: 2300, q: 1.4, peak: 0.24, decay: 0.025, dur: 0.04 })
    } catch {
      /* audio is best-effort */
    }
  },

  /**
   * OSRAM easter egg — five soft bell notes rising with the letters
   * (one per letter, 0.16 s apart, warm major arpeggio). Each note is
   * two detuned sine partials with a long glassy decay, very quiet —
   * a chime, not a fanfare.
   */
  osramChime(): void {
    try {
      const g = graph()
      if (!g || muted || !ready(g.c)) return
      const t0 = g.c.currentTime
      const notes = [659.3, 784, 987.8, 1318.5, 1568] // E5 G5 B5 E6 G6
      notes.forEach((f, i) => {
        const at = t0 + i * 0.16
        const partial = (freq: number, peak: number, decay: number) => {
          const osc = g.c.createOscillator()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq * 1.02, at)
          osc.frequency.exponentialRampToValueAtTime(freq, at + 0.04)
          const og = g.c.createGain()
          og.gain.setValueAtTime(SILENCE, at)
          og.gain.exponentialRampToValueAtTime(peak, at + 0.006)
          og.gain.exponentialRampToValueAtTime(SILENCE, at + decay)
          osc.connect(og)
          og.connect(g.m)
          osc.start(at)
          osc.stop(at + decay + 0.05)
          cleanupOnEnd([osc], [og])
        }
        partial(f, 0.085 - i * 0.008, 1.15)
        partial(f * 2.01, (0.03 - i * 0.003) > 0 ? 0.03 - i * 0.003 : 0.012, 0.7)
      })
    } catch {
      /* audio is best-effort */
    }
  },
}
