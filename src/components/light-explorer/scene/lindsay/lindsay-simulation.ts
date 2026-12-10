import { BURNERS, CELL_COUNT, INCH_M, PLATE_SIDE_M, type Burner, type RailDistance } from '@/data/lindsay-era'
import { thermalLumens } from '@/lib/thermal-light'

export type Link = 'series' | 'parallel'
export type Branches = 1 | 2 | 3
export type Trial = 'draft' | 'mist' | 'glass-card' | 'candle-card'
export const READABLE_LUX = 1
export const HOLD_SECONDS = 3
const ROOM_K = 293
const CELL_OHMS = 0.000034 / PLATE_SIDE_M ** 2
export const LUX_PER_FOOT_CANDLE = 10.76391

export interface Reading {
  burner: Burner
  branches: Branches
  glass: boolean
  lux: number
  kelvin: number
}
export type Observations = Partial<Record<Branches, Reading>>
export interface LindsayRun {
  plates: boolean
  charged: boolean
  fill: number
  link: Link | null
  burner: Burner | null
  closed: boolean
  glass: boolean
  branches: Branches
  inches: RailDistance
  polarization: number
  agitationSeconds: number
  kelvin: number
  remaining: number
  candle: boolean
  trial: Trial | null
  trialSeconds: number
  observedTrial: Partial<Record<Trial, boolean>>
  atRail: boolean
  steadySeconds: number
  observations: Observations
}

export type LindsayAction =
  | { type: 'plates' | 'refresh' | 'switch' | 'relight' }
  | { type: 'charge'; fraction?: number }
  | { type: 'link'; link: Link }
  | { type: 'mount'; burner: Burner }
  | { type: 'enclose'; glass: boolean }
  | { type: 'branches'; branches: Branches }
  | { type: 'distance'; inches: RailDistance }
  | { type: 'trial'; trial: Trial }
  | { type: 'at-rail'; active: boolean }
  | { type: 'tick'; seconds: number }

export function newLindsayRun(): LindsayRun {
  return {
    plates: false, charged: false, fill: 0, link: null, burner: null, closed: false, glass: false, branches: 1, inches: 6,
    polarization: 0, agitationSeconds: 0, kelvin: ROOM_K, remaining: 1, candle: true, trial: null, trialSeconds: 0,
    observedTrial: {}, atRail: false, steadySeconds: 0, observations: {},
  }
}

export function circuit(run: LindsayRun) {
  const series = run.link === 'series'
  const emf = run.charged && run.link ? 0.94 * (1 - 0.17 * run.polarization) * (series ? CELL_COUNT : 1) : 0
  const internal = CELL_OHMS * (series ? CELL_COUNT : 1 / CELL_COUNT) * (1 + run.polarization)
  const resistance = run.burner ? BURNERS[run.burner].ohms / Math.max(0.16, run.remaining) : 0
  const branchA = run.closed && run.remaining > 0 && resistance ? emf / (resistance + run.branches * internal) : 0
  const amps = branchA * run.branches
  return { volts: emf - amps * internal, amps, branchA, watts: branchA ** 2 * resistance }
}

export function lightAtPage(run: LindsayRun) {
  const lumens = run.burner ? thermalLumens(run.kelvin, BURNERS[run.burner].area * run.remaining) : 0
  const lux = lumens / (4 * Math.PI * (run.inches * INCH_M) ** 2)
  return { lumens, lux, footCandles: lux / LUX_PER_FOOT_CANDLE, readable: lux >= READABLE_LUX }
}

export function canSwitch(run: LindsayRun) {
  return Boolean(run.charged && run.link && run.burner && run.remaining > 0)
}
export function canTry(run: LindsayRun, trial: Trial) {
  if (trial === 'candle-card') return run.candle
  return run.closed && run.kelvin > 850 && (trial !== 'glass-card' || run.glass)
}

function step(run: LindsayRun, dt: number): LindsayRun {
  const load = circuit(run)
  const spec = run.burner ? BURNERS[run.burner] : null
  const activeTrial = run.trialSeconds > 0 ? run.trial : null
  const cooling = run.glass ? 0.96 : activeTrial === 'mist' ? 1.65 : activeTrial === 'draft' ? 1.28 : 1
  // An effective radiating area and a fourth-power loss law approximate each hot specimen.
  const nominalWatts = spec ? (0.94 * CELL_COUNT / (spec.ohms + CELL_COUNT * CELL_OHMS)) ** 2 * spec.ohms : 1
  const target = spec ? (ROOM_K ** 4 + (spec.thermalK ** 4 - ROOM_K ** 4) * load.watts / (nominalWatts * cooling)) ** 0.25 : ROOM_K
  const kelvin = target + (run.kelvin - target) * Math.exp(-dt / (load.amps ? 0.52 : 0.8))
  const hot = Math.max(0, Math.min(1, (kelvin - 800) / 750))
  const wear = (spec?.wear ?? 0) * hot * (run.glass ? 0.1 : 1) * dt
  const remaining = spec && kelvin >= spec.meltsK ? 0 : Math.max(0, run.remaining - wear)
  const polarization = load.amps
    ? 1 - (1 - run.polarization) * Math.exp(-dt * load.amps / 100)
    : run.polarization * Math.exp(-dt / 35)
  const next = { ...run, kelvin, remaining, polarization, closed: run.closed && remaining > 0,
    trialSeconds: Math.max(0, run.trialSeconds - dt), agitationSeconds: Math.max(0, run.agitationSeconds - dt) }
  const { lux, readable } = lightAtPage(next)
  const steady = next.atRail && next.closed && next.inches === 18 && readable && Math.abs(target - kelvin) < 35
  next.steadySeconds = steady ? Math.min(HOLD_SECONDS, run.steadySeconds + dt) : 0
  if (next.steadySeconds >= HOLD_SECONDS && run.steadySeconds < HOLD_SECONDS && next.burner) {
    const reading: Reading = { burner: next.burner, branches: next.branches, glass: next.glass, lux, kelvin }
    next.observations = { ...run.observations, [next.branches]: reading }
  }
  return next
}

export function lindsayReducer(run: LindsayRun, action: LindsayAction): LindsayRun {
  switch (action.type) {
    case 'plates': return run.plates ? run : { ...run, plates: true }
    case 'charge': {
      const fill = Math.min(1, action.fraction ?? 1)
      return run.plates && fill > run.fill ? { ...run, fill, charged: fill === 1 } : run
    }
    case 'link': return run.charged && action.link !== run.link ? { ...run, link: action.link, closed: false, steadySeconds: 0 } : run
    case 'refresh': return run.charged ? { ...run, polarization: 0, agitationSeconds: 1.2, steadySeconds: 0 } : run
    case 'mount': return { ...run, burner: action.burner, closed: false, remaining: 1, kelvin: ROOM_K, steadySeconds: 0 }
    case 'switch': return canSwitch(run) ? { ...run, closed: !run.closed, steadySeconds: 0 } : run
    case 'enclose': return { ...run, glass: action.glass, steadySeconds: 0 }
    case 'branches': return { ...run, branches: action.branches, steadySeconds: 0 }
    case 'distance': return { ...run, inches: action.inches, steadySeconds: 0 }
    case 'at-rail': return run.atRail === action.active ? run : { ...run, atRail: action.active, steadySeconds: 0 }
    case 'relight': return { ...run, candle: true }
    case 'trial':
      if (!canTry(run, action.trial)) return run
      return { ...run, trial: action.trial, trialSeconds: 2.5, candle: run.candle && action.trial !== 'draft' && action.trial !== 'mist',
        observedTrial: { ...run.observedTrial, [action.trial]: run.glass }, steadySeconds: 0 }
    case 'tick': {
      if (!Number.isFinite(action.seconds) || action.seconds <= 0) return run
      let next = run
      const seconds = Math.min(120, action.seconds)
      const steps = Math.ceil(seconds / 0.1)
      for (let i = 0; i < steps; i++) next = step(next, seconds / steps)
      return next
    }
  }
}
