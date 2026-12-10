import { CELL_BANKS, PRESSURE, THERMAL } from '@/data/delarue-era'

export type Cells = (typeof CELL_BANKS)[number]
export type Wire = 'straight' | 'helix'
export type Vessel = 'grove' | 'legend'

export interface Reading {
  cells: Cells
  wire: Wire
  vessel: Vessel
  kelvin: number
  mmHg: number
}
export interface Trial extends Reading {
  closed: boolean
  fused: boolean
  strokes: number
  heldSeconds: number
  remainder: number
  reading: Reading | null
}
export type Action =
  | { type: 'cells'; cells: Cells }
  | { type: 'wire'; wire: Wire }
  | { type: 'vessel'; vessel: Vessel }
  | { type: 'stroke' | 'contact' | 'replace' }
  | { type: 'tick'; seconds: number }

export function newTrial(): Trial {
  return { cells: 4, wire: 'straight', vessel: 'grove', mmHg: PRESSURE.air, kelvin: THERMAL.ambient,
    closed: false, fused: false, strokes: 0, heldSeconds: 0, remainder: 0, reading: null }
}

// Illustrative equilibrium under resistive heating. Heat retained by close turns
// and lower gas density are separate effects, so either comparison can be held fixed.
const vacuumHelixK: Record<Cells, number> = { 4: 1390, 8: 1935, 12: 2240 }
export function equilibriumK(run: Reading) {
  const relativeCooling = Math.sqrt(run.mmHg / PRESSURE.air)
  return vacuumHelixK[run.cells] - (run.wire === 'straight' ? 215 : 0) - 285 * relativeCooling
}

// A fixed physical clock keeps qualification and fusion independent of the render rate.
const STEP = 0.05
function step(run: Trial) {
  if (run.vessel === 'legend' && run.mmHg < PRESSURE.leak) {
    run.mmHg = PRESSURE.leak + (run.mmHg - PRESSURE.leak) * Math.exp(-STEP / 22)
    if (PRESSURE.leak - run.mmHg < 0.0001) run.mmHg = PRESSURE.leak
  }
  const target = run.closed ? equilibriumK(run) : THERMAL.ambient
  const wasHot = run.kelvin >= THERMAL.qualifying
  run.kelvin = target + (run.kelvin - target) * Math.exp(-STEP / (run.closed ? 1.4 : 2))
  if (!run.closed && run.kelvin - THERMAL.ambient < 0.05) run.kelvin = THERMAL.ambient
  if (run.closed && run.kelvin >= THERMAL.melt) {
    run.kelvin = THERMAL.melt
    run.fused = true
    run.closed = false
  }
  if (!run.closed || run.kelvin < THERMAL.qualifying) run.heldSeconds = 0
  else if (wasHot && run.heldSeconds < THERMAL.seconds) {
    run.heldSeconds = Math.min(THERMAL.seconds, Math.round((run.heldSeconds + STEP) * 100) / 100)
    if (run.heldSeconds === THERMAL.seconds) {
      const { cells, wire, vessel, kelvin, mmHg } = run
      run.reading = { cells, wire, vessel, kelvin, mmHg }
    }
  }
}

export function advanceTrial(state: Trial, seconds: number): Trial {
  if (!Number.isFinite(seconds) || seconds <= 0) return state
  const elapsed = state.remainder + seconds
  const steps = Math.floor((elapsed + 1e-9) / STEP)
  const next = { ...state, remainder: Math.max(0, elapsed - steps * STEP) }
  for (let i = 0; i < steps; i++) step(next)
  return next
}

export function trialReducer(state: Trial, action: Action): Trial {
  switch (action.type) {
    case 'tick': return advanceTrial(state, action.seconds)
    case 'cells':
      if (state.cells === action.cells || state.closed) return state
      return { ...state, cells: action.cells, heldSeconds: 0 }
    case 'wire':
      if (state.wire === action.wire || state.closed) return state
      return { ...state, wire: action.wire, fused: false, kelvin: THERMAL.ambient, mmHg: PRESSURE.air, strokes: 0, heldSeconds: 0 }
    case 'vessel':
      if (state.vessel === action.vessel || state.closed) return state
      return { ...state, vessel: action.vessel, mmHg: PRESSURE.air, strokes: 0, kelvin: THERMAL.ambient, heldSeconds: 0 }
    case 'stroke':
      if (state.vessel !== 'legend' || state.closed) return state
      return { ...state, mmHg: Math.max(PRESSURE.piston, state.mmHg * 0.32), strokes: state.strokes + 1 }
    case 'contact':
      if (state.fused) return state
      return { ...state, closed: !state.closed, heldSeconds: 0 }
    case 'replace':
      if (!state.fused) return state
      return { ...state, fused: false, closed: false, kelvin: THERMAL.ambient, mmHg: PRESSURE.air, strokes: 0, heldSeconds: 0 }
  }
}

export const LECTURE_BATTERY = { cruickshank: 100, wollaston: 132, arcInches: 0.75 } as const
export type LectureStage = 'charged' | 'first-arc' | 'gas-out' | 'relit'
export const LECTURE = {
  charged: { minutes: 0, gas: true, arc: false, soda: false },
  'first-arc': { minutes: 60, gas: true, arc: true, soda: true },
  'gas-out': { minutes: 135, gas: false, arc: false, soda: false },
  relit: { minutes: 135, gas: false, arc: true, soda: false },
} as const
export function advanceLecture(stage: LectureStage): LectureStage {
  return ({ charged: 'first-arc', 'first-arc': 'gas-out', 'gas-out': 'relit', relit: 'charged' } as const)[stage]
}
