import { advanceHid, coldHid, HID_DETECTOR, hidIlluminance, hidNeedsTick, hidOutput, hidSpectrum, setHidPower } from './hid-simulation'
import type { HidRun } from './hid-simulation'

export type HidComparison = { mh: HidRun; hps: HidRun; closedAt: number | null }

export function coldComparison(): HidComparison {
  return { mh: coldHid('mh'), hps: coldHid('hps'), closedAt: null }
}

export function switchComparison(pair: HidComparison, now: number): HidComparison {
  const power = !pair.mh.power
  return { mh: setHidPower(pair.mh, power), hps: setHidPower(pair.hps, power), closedAt: power ? now : null }
}

export function advanceComparison(pair: HidComparison, seconds: number): HidComparison {
  if (!hidNeedsTick(pair.mh) && !hidNeedsTick(pair.hps)) return pair
  return { ...pair, mh: advanceHid(pair.mh, seconds), hps: advanceHid(pair.hps, seconds) }
}

export type HidReading = { at: number; elapsed: number; distance: number; mh: number; hps: number }
export const HID_NOTEBOOK_KEY = 'le-hid-notebook'

export function compareReading(pair: HidComparison, distance: number, now: number, at: number): HidReading | undefined {
  if (!pair.mh.arc || !pair.hps.arc || pair.closedAt === null) return
  return { at, elapsed: Math.max(0, now - pair.closedAt) / 1000, distance,
    mh: hidIlluminance(pair.mh, distance), hps: hidIlluminance(pair.hps, distance) }
}

export function readHidNotebook(raw: string | null): HidReading[] {
  try {
    const data: unknown = JSON.parse(raw ?? '[]')
    if (!Array.isArray(data)) return []
    const numberIn = (value: unknown, min: number, max: number) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
    return data.filter((row): row is HidReading => row !== null && typeof row === 'object'
      && numberIn(row.at, 0, 8.64e15) && numberIn(row.elapsed, 0, Number.MAX_SAFE_INTEGER)
      && numberIn(row.distance, HID_DETECTOR.min, HID_DETECTOR.max)
      && numberIn(row.mh, 0, HID_DETECTOR.min ** -2) && numberIn(row.hps, 0, HID_DETECTOR.min ** -2))
  } catch {
    return []
  }
}

export const HID_TARGETS = [
  { name: 'Red', reflectance: [0.85, 0.047, 0.036] },
  { name: 'Green', reflectance: [0.087, 0.51, 0.08] },
  { name: 'Blue', reflectance: [0.041, 0.105, 0.82] },
  { name: 'Neutral', reflectance: [0.64, 0.64, 0.64] },
] as const

const BANDS = [[620, 40], [541, 30], [449, 27]] as const

function bandEnergy(run: HidRun) {
  return BANDS.map(([center, width]) => {
    let sum = 0
    for (let wavelength = 400; wavelength <= 700; wavelength += 5) {
      sum += hidSpectrum(run, wavelength) * Math.exp(-0.5 * ((wavelength - center) / width) ** 2)
    }
    return sum
  })
}

const REFERENCE = bandEnergy({ ...coldHid('mh'), arc: true, heat: 1 })

export function hidTargetLight(run: HidRun) {
  // shortcut: three broad response bands illustrate color rendering, use measured source spectra and reflectance for colorimetry.
  const energy = bandEnergy(run).map((value, i) => value / REFERENCE[i])
  const peak = Math.max(1, ...energy)
  return energy.map((value) => 0.032 + 0.96 * hidOutput(run) * value / peak)
}

export type HidCheck = 'pilot' | 'meter' | 'starter'
export type HidCause = 'supply' | 'hot' | 'starter'
export type HidFault = { run: HidRun; checks: HidCheck[]; diagnosis: HidCause | null; pulseAt: number | null }
export const HID_CHECKS: { id: HidCheck; action: string; result: string }[] = [
  { id: 'pilot', action: 'Check supply pilot', result: 'The supply pilot is lit.' },
  { id: 'meter', action: 'Read supply meter', result: 'The meter reads normal feed voltage.' },
  { id: 'starter', action: 'Test starter path', result: 'The pulse indicator lights at the starter. The lamp-side indicator stays dark.' },
]
export const HID_CAUSES: { id: HidCause; label: string; result: string }[] = [
  { id: 'supply', label: 'Loss of supply', result: 'The pilot and meter confirm that the supply reached the ballast.' },
  { id: 'hot', label: 'Hot arc tube', result: 'This sample started cold. The missing pulse at the lamp identifies the next place to check.' },
  { id: 'starter', label: 'Open starter lead', result: 'The lead between the starter and the lamp was open. With the connection restored, the lamp strikes.' },
]

export function coldFault(): HidFault {
  return { run: coldHid('hps'), checks: [], diagnosis: null, pulseAt: null }
}

export function switchFault(fault: HidFault): HidFault {
  const power = !fault.run.power
  const run = fault.diagnosis === 'starter' ? setHidPower(fault.run, power) : { ...fault.run, power }
  return { ...fault, run, pulseAt: null }
}

export function checkFault(fault: HidFault, check: HidCheck, now: number): HidFault {
  if (!fault.run.power || fault.diagnosis === 'starter') return fault
  return { ...fault, checks: fault.checks.includes(check) ? fault.checks : [...fault.checks, check],
    pulseAt: check === 'starter' ? now : fault.pulseAt }
}

export function diagnoseFault(fault: HidFault, cause: HidCause): HidFault {
  if (!fault.run.power || fault.checks.length !== HID_CHECKS.length || fault.diagnosis === 'starter') return fault
  return { ...fault, diagnosis: cause, pulseAt: null,
    run: cause === 'starter' ? setHidPower(coldHid(fault.run.lamp), true) : fault.run }
}

export type HidManifold = { opening: number; pressure: number }
export const VENTED_MANIFOLD: HidManifold = { opening: 0, pressure: 1 }
const PUMP_LIMIT = 0.08

export function manifoldPumping({ opening, pressure }: HidManifold) {
  return opening > 0 && pressure > PUMP_LIMIT
}

export function advanceManifold(manifold: HidManifold, seconds: number): HidManifold {
  if (!manifoldPumping(manifold)) return manifold
  const pressure = PUMP_LIMIT + (manifold.pressure - PUMP_LIMIT) * Math.exp(-seconds * manifold.opening * 1.7)
  return { ...manifold, pressure: pressure - PUMP_LIMIT < 0.002 ? PUMP_LIMIT : pressure }
}
