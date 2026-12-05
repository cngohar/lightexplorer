import type { CflVariantId } from '@/data/cfl-era'

export type CflStarterPhase = 'off' | 'preheat' | 'ignited'

export type CflRun = {
  power: boolean
  starterPhase: CflStarterPhase
  elapsed: number
  /** Simulated warm-up progress (0..1), compressed from collector-observed 3-4 min run-up. */
  warmth: number
  /** Show an illustrative 100 Hz modulation trace (twice 50 Hz mains). */
  show100Hz: boolean
  variant: CflVariantId
}

// shortcut: compressed teaching run-up (~12 s simulated vs 3-4 min collector observation on a 1983 magnetic SL*18).
export const CFL_IGNITION_S = 1.6
export const CFL_WARMUP_S = 12
export const CFL_COOL_S = 16

export function coldCfl(variant: CflVariantId = 'uk-1980-prismatic'): CflRun {
  return { power: false, starterPhase: 'off', elapsed: 0, warmth: 0, show100Hz: false, variant }
}

export function cflNeedsTick(run: CflRun) {
  return run.power ? run.warmth < 1 || run.starterPhase !== 'ignited' : run.warmth > 0
}

export function setCflPower(run: CflRun, power: boolean): CflRun {
  if (run.power === power) return run
  if (!power) return { ...run, power: false, starterPhase: 'off', elapsed: 0 }
  return { ...run, power: true, starterPhase: 'preheat', elapsed: 0 }
}

export function advanceCfl(run: CflRun, seconds: number): CflRun {
  const dt = Math.max(0, seconds)
  if (!run.power) {
    if (run.warmth <= 0) return run
    return { ...run, warmth: Math.max(0, run.warmth - dt / CFL_COOL_S) }
  }
  const elapsed = run.elapsed + dt
  if (run.starterPhase === 'preheat' && elapsed < CFL_IGNITION_S) {
    return { ...run, elapsed }
  }
  const warmDt = run.starterPhase === 'preheat' ? elapsed - CFL_IGNITION_S : dt
  const starterPhase: CflStarterPhase = 'ignited'
  const warmth = Math.min(1, run.warmth + warmDt / CFL_WARMUP_S)
  return { ...run, elapsed, starterPhase, warmth }
}

export function cflStage(run: CflRun) {
  if (!run.power) return run.warmth > 0.05 ? 'Cooling' : 'Off'
  if (run.starterPhase === 'preheat') return 'Starter preheat (<2 s claim)'
  if (run.warmth < 1) return 'Simulated run-up'
  return 'Steady discharge'
}

export function cflOutput(run: CflRun) {
  if (!run.power) return 0
  if (run.starterPhase === 'preheat') return 0.04
  return 0.28 + 0.72 * run.warmth ** 0.85
}

export const SL18_DIMENSIONS = {
  lengthMm: 160,
  diameterMm: 72,
  massGrams: 520,
} as const

export const CFL_HOLDERS = [
  {
    id: 'enclosed-shade',
    name: 'Compact enclosed ceiling bowl',
    maxLengthMm: 130,
    maxDiameterMm: 65,
    maxMassGrams: 600,
    verdict: 'Does not fit: the 160 × 72 mm SL-18 is longer and wider than the enclosed shade allows.',
  },
  {
    id: 'light-pendant',
    name: 'Unreinforced pendant cord',
    maxLengthMm: 220,
    maxDiameterMm: 120,
    maxMassGrams: 300,
    verdict: 'Unsupported weight: the 520 g magnetic SL-18 exceeds a light cord’s mechanical rating.',
  },
  {
    id: 'reinforced-table',
    name: 'Open reinforced table holder',
    maxLengthMm: 210,
    maxDiameterMm: 110,
    maxMassGrams: 800,
    verdict: 'Fits safely: clears 160 × 72 mm with ventilation and supports the 520 g lamp mass.',
  },
] as const

export type CflHolderId = (typeof CFL_HOLDERS)[number]['id']

export function evaluateCflFit(holderId: CflHolderId) {
  const holder = CFL_HOLDERS.find((item) => item.id === holderId) ?? CFL_HOLDERS[0]
  const clearsSize = SL18_DIMENSIONS.lengthMm <= holder.maxLengthMm && SL18_DIMENSIONS.diameterMm <= holder.maxDiameterMm
  const supportsWeight = SL18_DIMENSIONS.massGrams <= holder.maxMassGrams
  return { holder, clearsSize, supportsWeight, fits: clearsSize && supportsWeight }
}
