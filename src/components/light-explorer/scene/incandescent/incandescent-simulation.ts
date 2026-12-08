import { INCANDESCENT_BENCH_RATINGS, INCANDESCENT_COIL_SPEC } from '@/data/incandescent-era'
import { LANGMUIR_COILED_SPEC } from '@/data/langmuir-era'
import { NOMINAL_VOLTAGE, SAFE_OPERATING_HEAT, powerAt } from '@/lib/explorer-physics'
import { blackeningRate, gasEquilibriumHeat, relativeEfficacy } from '@/lib/langmuir-physics'

export type IncCoilKind = 'coiled' | 'double-coil'
export type IncRatingWatts = (typeof INCANDESCENT_BENCH_RATINGS)[number]['watts']

export type IncRun = {
  power: boolean
  coil: IncCoilKind
  watts: IncRatingWatts
  voltage: number
  gasFill: number
  insideFrost: boolean
  heat: number
  blackening: number
  broken: boolean
}

export const INC_DEFAULT_WATTS: IncRatingWatts = 60

export function coldIncandescent(coil: IncCoilKind = 'double-coil', watts: IncRatingWatts = INC_DEFAULT_WATTS): IncRun {
  return {
    power: false,
    coil,
    watts,
    voltage: NOMINAL_VOLTAGE,
    gasFill: 1,
    insideFrost: true,
    heat: 0,
    blackening: 0,
    broken: false,
  }
}

export function setIncandescentPower(run: IncRun, power: boolean): IncRun {
  if (run.broken) return { ...run, power: false }
  return { ...run, power }
}

export function incCoilSpec(coil: IncCoilKind) {
  return coil === 'double-coil' ? INCANDESCENT_COIL_SPEC : LANGMUIR_COILED_SPEC
}

export function advanceIncandescent(run: IncRun, dt: number): IncRun {
  const step = Math.min(Math.max(dt, 0), 0.25)
  const spec = incCoilSpec(run.coil)
  const target = run.power && !run.broken ? gasEquilibriumHeat(run.voltage, run.gasFill, spec) : 0
  const heat = run.heat + (target - run.heat) * (1 - Math.exp(-step * 5.2))
  const broken = run.broken || heat >= spec.stressCap * 1.15
  const rate = !broken && heat > 0.55 ? blackeningRate(heat, run.gasFill, spec) : 0
  const blackening = Math.min(0.82, run.blackening + rate * step)
  return {
    ...run,
    power: broken ? false : run.power,
    heat: broken ? 0 : heat,
    blackening,
    broken,
  }
}

export function incandescentNeedsTick(run: IncRun) {
  if (run.power) return true
  return run.heat > 0.003
}

export function incandescentMetrics(run: IncRun) {
  const spec = incCoilSpec(run.coil)
  const settledHeat = gasEquilibriumHeat(run.voltage, run.gasFill, spec)
  const settled = run.power && !run.broken && Math.abs(run.heat - settledHeat) < 0.008
  const rating = INCANDESCENT_BENCH_RATINGS.find((r) => r.watts === run.watts) ?? INCANDESCENT_BENCH_RATINGS[1]
  // Scale model relative efficacy around nominal 1936 rating boost (~10–15%) while keeping Langmuir physics core.
  const baseRel = relativeEfficacy(run.heat, powerAt(run.voltage, run.heat))
  const ratingFactor = run.coil === 'double-coil' ? rating.doubleGain / INCANDESCENT_BENCH_RATINGS[1].doubleGain : 1
  const wallFactor = Math.max(0.45, 1 - run.blackening * 0.65)
  const efficacyPct = run.power && !run.broken ? Math.round(100 * baseRel * ratingFactor * wallFactor) : 0
  const electricalWatts = run.power && !run.broken ? Math.round(run.watts * Math.pow(run.voltage / NOMINAL_VOLTAGE, 1.54) * 10) / 10 : 0
  const canRecord = run.power && !run.broken && run.gasFill >= 0.995 && run.voltage === NOMINAL_VOLTAGE && settled
  return { settledHeat, safeHeat: SAFE_OPERATING_HEAT, settled, efficacyPct, electricalWatts, canRecord, rating }
}
