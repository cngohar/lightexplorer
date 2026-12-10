import { BATTERIES, CELL_BANKS, GLOBE, POWDERS, THERMAL } from '@/data/demoleyns-era'

import { thermalLumens } from '@/lib/thermal-light'

export type Battery = keyof typeof BATTERIES
export type Powder = keyof typeof POWDERS
export type Cells = (typeof CELL_BANKS)[number]
export type Feed = 'off' | 'trickle' | 'flood'
export type Spiral = 'upper' | 'lower'
export type Reading = { battery: Battery; cells: Cells; powder: Powder; kelvin: number; mmHg: number; soot: number }
export interface Trial {
  battery: Battery
  assembled: boolean
  leads: boolean
  cells: Cells
  charge: number
  upper: boolean
  lower: boolean
  powder: Powder
  hopper: number
  feed: Feed
  strokes: number
  mmHg: number
  kelvin: number
  soot: number
  closed: boolean
  fused: boolean
  held: number
  remainder: number
  reading: Reading | null
}
export type ToolAction =
  | { type: 'battery'; battery: Battery }
  | { type: 'cells'; cells: Cells }
  | { type: 'fit'; spiral: Spiral }
  | { type: 'load'; powder: Powder }
  | { type: 'feed'; feed: Feed }
  | { type: 'assemble' | 'leads' | 'recharge' | 'stroke' | 'vent' | 'switch' | 'clean' }
type Action = ToolAction | { type: 'tick'; seconds: number }

export function newTrial(): Trial {
  return {
    battery: 'membrane', assembled: false, leads: false, cells: 4, charge: 1,
    upper: false, lower: false, powder: 'boxwood', hopper: 0, feed: 'off',
    strokes: 0, mmHg: GLOBE.air, kelvin: THERMAL.ambient, soot: 0, closed: false,
    fused: false, held: 0, remainder: 0, reading: null,
  }
}

export function canClose(s: Trial) {
  return s.assembled && s.leads && s.upper && s.lower && !s.fused && s.charge > 0 && s.soot < GLOBE.blackout
}

export function transmittedLumens(s: Trial) {
  // Reconstructed emitting area (m²). Use the same photopic weighting as the other benches.
  return thermalLumens(s.kelvin, 0.00004) * Math.max(0, 1 - s.soot / GLOBE.blackout)
}

export function trialHint(s: Trial) {
  if (s.fused) return 'Platinum fused. Fit a new upper spiral at the globe bench.'
  if (s.soot >= GLOBE.blackout) return 'The globe has blackened. Open the globe and wipe the glass.'
  if (!s.assembled) return 'Fit the cell partitions at the battery bench.'
  if (!s.leads) return 'Seat the caoutchouc-insulated leads on the battery posts.'
  if (s.charge <= 0) return 'The primary cells are exhausted. Renew the bank at the battery bench.'
  if (!s.upper || !s.lower) return 'Fit both opposing platinum spirals at the globe bench.'
  if (s.hopper <= 0) return 'The feed tube is empty. Load powder at the globe bench.'
  if (s.feed === 'off') return 'Open the feed to bridge the gap between the spirals.'
  if (!s.closed) return 'Close the contact at the ignition bench.'
  if (s.feed === 'flood') return 'Excess powder is shorting the bridge and coating the glass.'
  if (s.mmHg > 100) return 'Residual air consumes the hot grains. Open the contact to try the piston pump.'
  return s.held >= THERMAL.seconds ? 'Ten-second reading entered in the patent ledger.' : 'Watch the heat, supply and glass transmission.'
}

const STEP = 0.05
const bankRise: Record<Cells, number> = { 4: 1160, 8: 1680, 12: 2020 }

// Exhibit calibration. Gas cooling, oxidation, primary-cell depletion and light loss
// have separate effects so a visitor can change one condition at a time.
function tick(s: Trial) {
  if (s.mmHg < GLOBE.leak) {
    s.mmHg = GLOBE.leak + (s.mmHg - GLOBE.leak) * Math.exp(-STEP / 25)
    if (GLOBE.leak - s.mmHg < 0.001) s.mmHg = GLOBE.leak
  }
  const feeding = s.feed !== 'off' && s.hopper > 0
  const live = s.closed && feeding
  const flooded = s.feed === 'flood'
  const air = s.mmHg / GLOBE.air
  const powder = POWDERS[s.powder]
  const wasHot = s.kelvin >= THERMAL.qualifying
  let target: number = THERMAL.ambient
  if (live) {
    const supply = (s.battery === 'napier' ? 1.018 : 1) * (0.84 + 0.16 * s.charge)
    target += bankRise[s.cells] * supply * Math.sqrt(powder.resistance) * (flooded ? 0.32 : 1) - 255 * Math.sqrt(air)
    s.charge = Math.max(0, s.charge - STEP * (s.cells / 8) * (flooded ? 0.015 : 0.0042))
  }
  s.kelvin = target + (s.kelvin - target) * Math.exp(-STEP / (live ? 1.1 : 1.7))
  if (!live && s.kelvin - THERMAL.ambient < 0.05) s.kelvin = THERMAL.ambient
  if (feeding) {
    const heat = Math.max(0, Math.min(1.4, (s.kelvin - 700) / 1000))
    s.hopper = Math.max(0, s.hopper - STEP * ((flooded ? 0.085 : 0.003) + heat * (0.005 + 0.28 * air * powder.oxidation)))
    s.soot = Math.min(1, s.soot + STEP * (heat * (0.008 + 0.068 * air) + (flooded ? 0.14 : 0)))
  }
  if (s.kelvin >= THERMAL.melt) {
    s.kelvin = THERMAL.melt
    s.upper = false
    s.fused = true
  }
  if (s.fused || s.soot >= GLOBE.blackout || s.charge <= 0 || (feeding && s.hopper <= 0)) {
    s.closed = false
    s.feed = 'off'
  }
  if (!s.closed || s.feed !== 'trickle' || s.kelvin < THERMAL.qualifying) s.held = 0
  else if (wasHot && s.held < THERMAL.seconds) {
    s.held = Math.min(THERMAL.seconds, Math.round((s.held + STEP) * 100) / 100)
    if (s.held === THERMAL.seconds) {
      const { battery, cells, powder: material, kelvin, mmHg, soot } = s
      s.reading = { battery, cells, powder: material, kelvin, mmHg, soot }
    }
  }
}

export function needsTick(s: Trial) {
  return s.feed !== 'off' || s.kelvin > THERMAL.ambient || s.mmHg < GLOBE.leak
}

const openedGlobe = { mmHg: GLOBE.air, strokes: 0, feed: 'off', held: 0 } as const
export function trialReducer(s: Trial, action: Action): Trial {
  if (action.type === 'tick') {
    if (!Number.isFinite(action.seconds) || action.seconds <= 0 || !needsTick(s)) return s
    const elapsed = s.remainder + action.seconds
    const count = Math.floor((elapsed + 1e-9) / STEP)
    const next = { ...s, remainder: Math.max(0, elapsed - count * STEP) }
    for (let i = 0; i < count && needsTick(next); i++) tick(next)
    return next
  }
  if (action.type === 'switch') {
    if (!s.closed && !canClose(s)) return s
    return { ...s, closed: !s.closed, held: 0 }
  }
  if (action.type === 'feed') {
    if (s.feed === action.feed || s.hopper <= 0 || s.fused || s.soot >= GLOBE.blackout) return s
    return { ...s, feed: action.feed, held: 0 }
  }
  if (s.closed) return s
  switch (action.type) {
    case 'battery': return s.battery === action.battery ? s : { ...s, battery: action.battery, assembled: false, leads: false, charge: 1 }
    case 'assemble': return s.assembled ? s : { ...s, assembled: true }
    case 'leads': return s.assembled && !s.leads ? { ...s, leads: true } : s
    case 'cells': return s.assembled ? { ...s, cells: action.cells } : s
    case 'recharge': return s.assembled ? { ...s, charge: 1 } : s
    case 'fit': return s[action.spiral] ? s : { ...s, ...openedGlobe, [action.spiral]: true, fused: false, kelvin: THERMAL.ambient }
    case 'load': return { ...s, ...openedGlobe, powder: action.powder, hopper: 1 }
    case 'clean': return { ...s, ...openedGlobe, soot: 0 }
    case 'vent': return { ...s, ...openedGlobe }
    case 'stroke': return { ...s, mmHg: Math.max(GLOBE.floor, s.mmHg * 0.22), strokes: s.strokes + 1 }
  }
}
