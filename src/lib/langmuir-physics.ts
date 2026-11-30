/**
 * 1913 Langmuir era — the gas-filled lamp model.
 *
 * Historical anchor (GE Research Laboratory, Schenectady, 1913):
 * Irving Langmuir found that filling a tungsten lamp with an INERT gas
 * (nitrogen) instead of leaving it evacuated lets the filament run far
 * longer — evaporated tungsten atoms are slowed by the gas and redeposit
 * before they can blacken the bulb. The gas does steal heat from the
 * filament (his heat-loss measurements made him famous), so the naive
 * fill of an old straight filament runs DIMMER. The 1913 lamp pairs the
 * fill with a thick, tightly coiled filament whose trapped pocket of hot
 * gas loses far less heat — restoring the brightness at a fraction of
 * the evaporation.
 *
 * Everything here is an EDUCATIONAL MODEL, calibrated so the story's
 * beats land at the bench supply's 110 V:
 *
 *   straight filament, vacuum   → heat ≈ 1.00 (the 1904 baseline)
 *   straight filament, N₂ full  → heat ≈ 0.78 (the "naive fill fails")
 *   coiled filament, vacuum     → heat ≈ 1.23 (dazzling, self-destructive)
 *   coiled filament, N₂ full    → heat ≈ 0.97 (the 1913 lamp — bright AND clear)
 *
 * The two era specs share their electrical anchors with the 1904 lamp
 * (rCold 14 Ω / rHot 195 Ω) so the socket, supply and V-I readouts stay
 * honest across eras; the filament GEOMETRY differs, not the metal.
 */

import { MathUtils } from 'three'
import type { FilamentSpec } from './explorer-physics'
import { setActiveFilament } from './explorer-physics'

const clamp = MathUtils.clamp

/**
 * SIMULATED — gas conduction/convection loss coefficient: the extra
 * cooling power (W at heat 1.0) added by a FULL fill on the reference
 * straight filament. Calibrated so a straight 1904-style filament in a
 * full nitrogen fill settles at heat ≈ 0.78 on the same 110 V supply.
 */
export const GAS_LOSS_COEF = 51.5

/**
 * SIMULATED — how strongly a full inert fill suppresses tungsten
 * evaporation. Gas atoms stop the flying tungsten and redeposit it on
 * the filament instead of the glass: the blackening/life rates fall to
 * a few percent of the vacuum values (educational order-of-magnitude).
 */
export const GAS_EVAP_SUPPRESSION = 0.97 // → ×0.03 evaporation at full fill
export const GAS_LIFE_SUPPRESSION = 0.94 // → ×0.06 life drain at full fill

/**
 * SIMULATED — seconds of burn at the reference rate (hot vacuum, full
 * geometry factor) needed to blacken the demo bulb completely. Chosen so
 * the live bulb visibly browns within about half a minute of real time —
 * the historical process took weeks, the model compresses it honestly.
 */
export const BLACKEN_TIME = 40 // s

/**
 * FilamentSpec extension for the 1913 era: the geometry factor of the
 * mounted filament. A thick coiled wire presents far less surface to
 * BOTH the gas (heat loss) and the vacuum (evaporation) than the thin
 * straight rods. 1.0 = the straight reference filament.
 * Optional on the shared FilamentSpec — every other era behaves as 1.
 */
export interface LangmuirFilamentSpec extends FilamentSpec {
  /** Heat-loss and evaporation multiplier of the filament geometry. */
  gasLossFactor?: number
  evapFactor?: number
}

/** Effective gas heat-loss multiplier at a given fill level. */
export function gasLossFactorOf(spec: FilamentSpec, fill: number): number {
  const f = (spec as LangmuirFilamentSpec).gasLossFactor ?? 1
  return f
}

/** Effective evaporation/life multiplier: geometry × gas suppression. */
export function evapFactorOf(spec: FilamentSpec, fill: number): number {
  const geo = (spec as LangmuirFilamentSpec).evapFactor ?? 1
  const gas = 1 - GAS_EVAP_SUPPRESSION * clamp(fill, 0, 1)
  return geo * gas
}

/** Life-clock multiplier: geometry × gas suppression (life weights). */
export function lifeFactorOf(spec: FilamentSpec, fill: number): number {
  const geo = (spec as LangmuirFilamentSpec).evapFactor ?? 1
  const gas = 1 - GAS_LIFE_SUPPRESSION * clamp(fill, 0, 1)
  return geo * gas
}

/**
 * SIMULATED — steady-state filament heat under an inert-gas fill.
 * Same power balance as the base model, plus the gas conduction term
 *  GAS_LOSS_COEF × gasLossFactor × fill × t^1.15  on the cooling side.
 * Deterministic bisection (heatIn decreasing, heatOut increasing →
 * single crossing), identical shape to explorer-physics.equilibriumHeat.
 *
 * Engine note: the sim loop calls this every step while the bench is
 * powered; the solution depends only on (voltage, fill, spec), so the
 * last result is memoized — during the steady burn the bisection does
 * not rerun at all, and it re-runs at most once per fill change while
 * a valve is open.
 */
let gasEqCache: { v: number; fill: number; spec: FilamentSpec; heat: number } | null = null

export function gasEquilibriumHeat(voltage: number, fill: number, spec: FilamentSpec): number {
  if (voltage <= 0) return 0
  if (gasEqCache && gasEqCache.v === voltage && gasEqCache.fill === fill && gasEqCache.spec === spec) {
    return gasEqCache.heat
  }
  const loss = GAS_LOSS_COEF * ((spec as LangmuirFilamentSpec).gasLossFactor ?? 1) * clamp(fill, 0, 1)
  const heatIn = (t: number) => {
    const r = spec.rCold + (spec.rHot - spec.rCold) * Math.min(t, 1)
    return (voltage * voltage) / r
  }
  const heatOut = (t: number) => spec.operatingPower * Math.pow(t, 1.7) + loss * Math.pow(t, 1.15)

  let lo = 0
  let hi = 2.4
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (heatIn(mid) > heatOut(mid)) lo = mid
    else hi = mid
  }
  const heat = (lo + hi) / 2
  gasEqCache = { v: voltage, fill, spec, heat }
  return heat
}

/**
 * SIMULATED — temperature sensitivity of tungsten evaporation. Real
 * tungsten evaporation is explosively temperature-dependent (vapor
 * pressure rises by orders of magnitude across the incandescent band);
 * t^10 across the normalized heat range is the educational stand-in —
 * it is what makes overdriving a vacuum lamp blacken the glass in
 * seconds while the 1913 fill keeps the same glass clear.
 */
export const EVAPORATION_EXPONENT = 10

/**
 * SIMULATED — bulb-blackening rate per second at a given heat/fill
 * (1.0 = fully blackens the demo bulb in BLACKEN_TIME seconds).
 * Evaporation-driven (≈ t^10): overdriving a vacuum lamp blackens it
 * dramatically; a full nitrogen fill suppresses it to almost nothing.
 */
export function blackeningRate(heat: number, fill: number, spec: FilamentSpec): number {
  if (heat <= 0) return 0
  const geo = (spec as LangmuirFilamentSpec).evapFactor ?? 1
  const gas = 1 - GAS_EVAP_SUPPRESSION * clamp(fill, 0, 1)
  return Math.pow(clamp(heat, 0, 2), EVAPORATION_EXPONENT) * geo * gas / BLACKEN_TIME
}

/**
 * SIMULATED — life-clock drain per second (the fast-overload clock's
 * companion): mirrors the 1904 model's over² shape with the era's
 * geometry × gas factors applied.
 */
export function lifeDrainRate(heat: number, fill: number, spec: FilamentSpec): number {
  const over = (clamp(heat, 0, 2) - 0.55) / 0.45
  if (over <= 0) return 0
  return over * over * lifeFactorOf(spec, fill) / 260
}

/**
 * SIMULATED — relative luminous efficacy index. Visible radiation of a
 * hot body rises far faster than the power that feeds it, so "light per
 * watt" climbs steeply with filament heat; ∝ t^4.8 across the incandescent
 * range is the educational approximation used here. Normalized to 100 %
 * at the 1904 baseline operating point (heat 1.0 on the shared anchors).
 */
export const EFFICACY_EXPONENT = 4.8
/** P at the reference point on the shared anchors: 110² / 195 Ω. */
export const EFFICACY_REFERENCE_POWER = (110 * 110) / 195

export function relativeEfficacy(heat: number, power: number): number {
  if (power <= 0 || heat <= 0) return 0
  const idx = Math.pow(clamp(heat, 0, 2), EFFICACY_EXPONENT) / power
  return idx / (1 / EFFICACY_REFERENCE_POWER)
}

/**
 * SIMULATED — projected bulb-life label for the readout strip: how long
 * the CURRENT setting would keep a lamp commercially usable. Purely
 * comparative (the model compresses months into seconds); expressed as
 * a plain-language band keyed off the life-drain rate.
 */
export function projectedLifeLabel(heat: number, fill: number, spec: FilamentSpec): string {
  const rate = lifeDrainRate(heat, fill, spec)
  if (!heat) return '—'
  if (rate <= 0.0008) return '≈ 2+ years'
  if (rate <= 0.004) return '≈ 6–12 months'
  if (rate <= 0.02) return '≈ 3–8 weeks'
  if (rate <= 0.06) return '≈ 2–6 days'
  return 'hours — a doomed burn'
}

/**
 * Fit one of the era's two filament geometries. Called by the store on
 * era entry (straight, the comparison filament) and by the Gas panel
 * when the visitor swaps the demonstration filament.
 */
export function setActiveLangmuirFilament(spec: LangmuirFilamentSpec): void {
  setActiveFilament(spec)
}
