import type { HidLamp } from '@/data/hid-era'

type RestrikeTrial = { outage: number; elapsed: number; restart: number | null }
export type HidRun = { lamp: HidLamp; power: boolean; arc: boolean; heat: number; trial?: RestrikeTrial }

// shortcut: scaled teaching curves, replace with measurements to model a dated specimen.
export const HID_MODEL = {
  mh: { warm: 22, cool: 17, start: '#aeadff', middle: '#9ed3f7', steady: '#fff1e0' },
  hps: { warm: 24, cool: 15, start: '#e6a8ff', middle: '#ffb247', steady: '#ffce86' },
} as const
const RESTRIKE_HEAT = 0.27
export const HID_OUTAGES = [1, 5, 15] as const
export const HID_DETECTOR = { min: 0.5, max: 2, step: 0.25, railScale: 0.5 }
export const HID_FIRING_MS = 4200

export function hidDetectorDetent(distance: number) {
  const { min, max, step } = HID_DETECTOR
  return Math.min(max, Math.max(min, Math.round(distance / step) * step))
}

export function hidNeedsTick(run: HidRun) {
  return run.trial?.restart === null || (run.arc ? run.heat < 1 : run.power || run.heat > 0)
}

export function coldHid(lamp: HidLamp): HidRun {
  return { lamp, power: false, arc: false, heat: 0 }
}

function switchCircuit(run: HidRun, power: boolean): HidRun {
  if (run.power === power) return run
  return { ...run, power, arc: power && run.heat <= RESTRIKE_HEAT }
}

export function setHidPower(run: HidRun, power: boolean): HidRun {
  const next = switchCircuit(run, power)
  if (next.trial?.restart !== null) return next
  return { ...next, trial: undefined }
}

export function startHidTrial(run: HidRun, outage: (typeof HID_OUTAGES)[number]): HidRun {
  if (!run.arc) return run
  return { ...switchCircuit(run, false), trial: { outage, elapsed: 0, restart: null } }
}

export function restrikeWait(run: HidRun) {
  return Math.max(0, run.heat - RESTRIKE_HEAT) * HID_MODEL[run.lamp].cool
}

function advanceLamp(run: HidRun, seconds: number): HidRun {
  const { warm, cool } = HID_MODEL[run.lamp]
  if (run.arc) return { ...run, heat: Math.min(1, run.heat + seconds / warm) }
  const wait = restrikeWait(run)
  if (run.power && seconds >= wait) {
    return { ...run, arc: true, heat: Math.min(1, Math.min(run.heat, RESTRIKE_HEAT) + (seconds - wait) / warm) }
  }
  return { ...run, heat: Math.max(0, run.heat - seconds / cool) }
}

export function advanceHid(run: HidRun, seconds: number): HidRun {
  const { trial } = run
  if (!trial || trial.restart !== null) return advanceLamp(run, seconds)

  const untilClose = Math.max(0, trial.outage - trial.elapsed)
  if (seconds < untilClose) {
    return { ...advanceLamp(run, seconds), trial: { ...trial, elapsed: trial.elapsed + seconds } }
  }
  const closed = switchCircuit(advanceLamp(run, untilClose), true)
  const afterClose = seconds - untilClose
  const elapsed = trial.elapsed + untilClose + Math.min(restrikeWait(closed), afterClose)
  const next = advanceLamp(closed, afterClose)
  return { ...next, trial: { ...trial, elapsed, restart: next.arc ? Math.max(0, elapsed - trial.outage) : null } }
}

export function hidStage(run: HidRun) {
  if (!run.power && run.trial?.restart === null) return 'Timed outage'
  if (!run.arc) return run.power ? 'Hot restrike' : run.heat > 0 ? 'Cooling' : 'Off'
  if (run.heat >= 1) return 'Steady output'
  return run.heat < 0.16 ? 'Starting gas' : 'Warming up'
}

export function hidOutput(run: HidRun) {
  return run.arc ? 0.08 + 0.92 * run.heat ** 1.25 : 0
}

export function hidIlluminance(run: HidRun, distance: number) {
  return hidOutput(run) / distance ** 2
}

export function hidFloodTarget(origin: { x: number; z: number }, degrees: number) {
  const yaw = (52 + degrees) * Math.PI / 180
  return { x: origin.x - Math.sin(yaw) * 12.6, z: origin.z - Math.cos(yaw) * 12.6 }
}

function band(wavelength: number, center: number, width: number) {
  return Math.exp(-0.5 * ((wavelength - center) / width) ** 2)
}

export function hidSpectrum({ lamp, heat, arc }: HidRun, wavelength: number) {
  if (!arc) return 0
  const glow = 0.18 * (1 - heat) * (band(wavelength, 438, 10) + 0.8 * band(wavelength, 484, 8))
  if (lamp === 'mh') {
    const mercury = 0.55 * band(wavelength, 436, 3) + 0.69 * band(wavelength, 546, 4)
    const halides = 0.6 * band(wavelength, 535, 5) + 0.93 * band(wavelength, 589, 7) + 0.36 * band(wavelength, 625, 8)
    return Math.min(1, glow + (0.2 + heat * 0.8) * mercury + heat * halides)
  }
  const sodium = band(wavelength, 589, 2.8 + heat * 27)
  const absorption = 1 - 0.91 * heat * band(wavelength, 589, 2.2 + heat * 7)
  return glow + heat * sodium * absorption
}
