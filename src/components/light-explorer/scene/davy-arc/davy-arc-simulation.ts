import { ARC_PRESETS, BANK_IDS, CHARCOAL_DIAMETER, INCH, type Atmosphere, type BankId } from '@/data/davy-arc-era'
import { thermalLumens } from '@/lib/thermal-light'
import { advancePour, emptyCharge, prepareCharge, startPour, type BatteryCharge, type ChargeAction } from '../voltaic/battery-charge'

const ROOM_K = 293
const POUR_SECONDS = 1.4
const HOLD_SECONDS = 1
export const GAP_STEP = 0.25
export const MAX_GAP_IN = 8

type Phase = 'idle' | 'contact' | 'arc' | 'blown' | 'spent'
export type ArcReading = { gapIn: number; amps: number; volts: number; plasmaK: number; tipK: number; lumens: number; wear: number }
export type ArcObservations = Partial<Record<Atmosphere, ArcReading>>
export type ArcRun = BatteryCharge & {
  links: readonly BankId[]
  fitted: boolean; closed: boolean; mode: Atmosphere; phase: Phase
  gapIn: number; recessionIn: number; wear: number; tipK: number; strikeAge: number; held: number
  observations: ArcObservations; probeFused: boolean
}
export type ArcAction = ChargeAction
  | { type: 'pour' | 'link' | 'lift'; bank: BankId }
  | { type: 'mode'; mode: Atmosphere } | { type: 'gap'; inches: number } | { type: 'step'; direction: number }
  | { type: 'fit' | 'contact' | 'feed' | 'probe' | 'pause-pour' } | { type: 'tick'; seconds: number }

export function newArcRun(): ArcRun {
  return { ...emptyCharge(), links: [], fitted: false,
    closed: false, mode: 'air', phase: 'idle', gapIn: 0.5, recessionIn: 0, wear: 0,
    tipK: ROOM_K, strikeAge: 0, held: 0, observations: {}, probeFused: false }
}
export function bankReady(run: ArcRun) {
  return BANK_IDS.every((id) => run.installed.includes(id) && run.levels[id] === 1 && run.links.includes(id))
}
export function arcActive(run: ArcRun) {
  return run.pouring !== null || run.phase === 'contact' || run.phase === 'arc' || run.tipK > ROOM_K
}
function strike(run: ArcRun): ArcRun {
  return { ...run, phase: 'contact', tipK: Math.max(run.tipK, 2200), strikeAge: 0, held: 0 }
}
function changeGap(run: ArcRun, inches: number): ArcRun {
  if (!run.fitted || !Number.isFinite(inches)) return run
  const gapIn = Math.max(0, Math.min(MAX_GAP_IN, inches))
  const next = { ...run, gapIn, recessionIn: 0 }
  if (!run.closed || run.phase === 'spent') return next
  if (gapIn === 0) return run.phase === 'contact' ? next : strike(next)
  if (run.phase !== 'arc' && run.phase !== 'contact') return next
  const preset = ARC_PRESETS[run.mode]
  if (gapIn > preset.blowoutIn) return { ...next, phase: 'blown', held: 0 }
  return { ...next, phase: 'arc', held: gapIn < preset.observedIn ? 0 : run.held }
}

export function arcReducer(run: ArcRun, action: ArcAction): ArcRun {
  switch (action.type) {
    case 'plates': case 'measure': case 'draw': return prepareCharge(run, 'porcelain', action)
    case 'lift':
      if (!run.installed.includes(action.bank)) return run
      return { ...run, installed: run.installed.filter(id => id !== action.bank), links: run.links.filter(id => id !== action.bank),
        closed: false, phase: run.phase === 'spent' ? 'spent' : 'idle', held: 0 }
    case 'pour': return startPour(run, 'porcelain', action.bank)
    case 'pause-pour': return run.pouring === null ? run : { ...run, pouring: null }
    case 'link': {
      if (run.levels[action.bank] < 1 || !run.installed.includes(action.bank)) return run
      const links = run.links.includes(action.bank) ? run.links.filter((bank) => bank !== action.bank) : [...run.links, action.bank]
      return { ...run, links, closed: false, phase: run.phase === 'spent' ? 'spent' : 'idle', held: 0 }
    }
    case 'fit':
      if (run.closed || (run.fitted && !run.wear)) return run
      return { ...run, fitted: true, phase: 'idle', gapIn: 0.5, recessionIn: 0, wear: 0, tipK: ROOM_K }
    case 'contact':
      if (run.closed) return { ...run, closed: false, phase: 'idle', held: 0 }
      if (!run.fitted || run.wear >= 1 || !bankReady(run)) return run
      return run.gapIn === 0 ? strike({ ...run, closed: true }) : { ...run, closed: true }
    case 'mode':
      if (run.mode === action.mode) return run
      return { ...run, mode: action.mode, closed: false, probeFused: false, phase: run.phase === 'spent' ? 'spent' : 'idle', held: 0, gapIn: 0.5, recessionIn: 0 }
    case 'gap': return changeGap(run, action.inches)
    case 'step': return changeGap(run, Math.round(run.gapIn / GAP_STEP + action.direction) * GAP_STEP)
    case 'feed': return run.recessionIn > 0 ? changeGap(run, run.gapIn - run.recessionIn) : run
    case 'probe': return run.phase === 'arc' && !run.probeFused ? { ...run, probeFused: true } : run
    case 'tick': return advanceArc(run, action.seconds)
  }
}

// An illustrative source with series losses and a length-dependent column drop.
// The luminous estimate integrates a thermal continuum over the two hot tips and
// the column. Neither the electrical fit nor the spectrum is a period measurement.
export function arcLoad(run: ArcRun) {
  const column = run.phase === 'arc', contact = run.phase === 'contact'
  const receiver = run.mode === 'receiver'
  const volts = column ? 28 + run.gapIn * (receiver ? 9 : 18) : contact ? 2 : 0
  const amps = column || contact ? (180 - volts) / 12 : 0
  return { amps, volts }
}
export function arcReadings(run: ArcRun): ArcReading {
  const { amps, volts } = arcLoad(run)
  const column = run.phase === 'arc', receiver = run.mode === 'receiver'
  const plasmaK = column ? (receiver ? 4200 : 5100) + 36 * amps : 0
  const tipArea = 2 * Math.PI * (CHARCOAL_DIAMETER / 2) ** 2
  const lumens = (run.fitted ? thermalLumens(run.tipK, tipArea * 0.8) : 0) +
    (column ? thermalLumens(plasmaK, run.gapIn * INCH * 0.00006) : 0)
  return { gapIn: run.gapIn, amps, volts, plasmaK, tipK: run.tipK, lumens, wear: run.wear }
}
export const archHeight = (gapIn: number) => gapIn * INCH * 0.37

function approachTemperature(start: number, target: number, seconds: number, tau: number) {
  const kelvin = target + (start - target) * Math.exp(-seconds / tau)
  return target === ROOM_K && kelvin < ROOM_K + 0.5 ? ROOM_K : kelvin
}
export function advanceArc(run: ArcRun, seconds: number): ArcRun {
  if (!Number.isFinite(seconds) || seconds <= 0 || !arcActive(run)) return run
  const next = { ...advancePour(run, seconds / POUR_SECONDS) }
  if (run.phase === 'contact') {
    next.strikeAge += seconds
    next.tipK = approachTemperature(run.tipK, 3000, seconds, 0.45)
    return next
  }
  if (run.phase !== 'arc') {
    next.tipK = approachTemperature(run.tipK, ROOM_K, seconds, 1.6)
    return next
  }

  // Integrate to each event in real seconds so that a slow frame cannot skip
  // an observation, consume an extinguished point or heat past blowout.
  const preset = ARC_PRESETS[run.mode]
  const wearRate = run.mode === 'air' ? 0.009 : 0.005
  const gapRate = 2 * wearRate // two one-inch rods recede together
  const toBlowout = Math.max(0, (preset.blowoutIn - run.gapIn) / gapRate)
  const toSpent = (1 - run.wear) / wearRate
  const live = Math.min(seconds, toBlowout, toSpent)
  const targetK = run.mode === 'air' ? 3650 : 3200
  const atTime = (t: number) => ({
    gapIn: run.gapIn + gapRate * t, recessionIn: run.recessionIn + gapRate * t,
    wear: Math.min(1, run.wear + wearRate * t), tipK: approachTemperature(run.tipK, targetK, t, 0.65),
  })
  Object.assign(next, atTime(live))
  next.strikeAge += live
  const toSpan = Math.max(0, (preset.observedIn - run.gapIn) / gapRate)
  next.held = Math.min(HOLD_SECONDS, run.held + Math.max(0, live - toSpan))
  const recordAt = toSpan + HOLD_SECONDS - run.held
  if (!run.observations[run.mode] && recordAt <= live + 1e-9) {
    next.observations = { ...run.observations, [run.mode]: arcReadings({ ...run, ...atTime(recordAt) }) }
  }
  if (live === toSpent || live === toBlowout) {
    next.phase = toSpent <= toBlowout ? 'spent' : 'blown'
    next.closed = next.phase !== 'spent'
    if (next.phase === 'spent') next.wear = 1
    next.held = 0
    next.tipK = approachTemperature(next.tipK, ROOM_K, seconds - live, 1.6)
  }
  return next
}
