/**
 * Light Explorer — deterministic electrical/thermal model (plan §21).
 *
 * HISTORICAL anchors (Rutgers Edison Papers, 22 Oct 1879 notebook):
 *   - starting resistance ≈ 113 Ω
 *   - later recorded      ≈ 140 Ω
 *   - output ≈ half candle power (qualitative)
 *
 * SIMULATED (educational approximations, always labeled in the UI):
 *   - resistance interpolation between the two anchors
 *   - thermal equilibrium curve, heating/cooling time constant
 *   - brightness curve and glow colors
 *   - overload stress and burnout threshold
 *
 * FILAMENT MATERIALS — the model is parameterized by a FilamentSpec.
 * The 1879 carbonized-thread spec is the default simulation profile.
 * Its resistance anchors come from the notebook; the thermal, brightness,
 * stress and glow behavior are educational approximations. Alternative
 * filaments (bamboo, platinum, tungsten preview) supply their own model
 * parameters. The active spec is
 * module state so every physics call site — sim loop, lamp glow, readouts
 * — follows the fitted filament without threading parameters.
 *
 * Basic relationships used (deterministic, explainable):
 *   V = I × R      P = V × I      P = I² × R      P = V² / R
 */

import { MathUtils } from 'three'

const clamp = MathUtils.clamp

/** HISTORICAL — 22 Oct 1879 notebook: starting resistance. */
export const R_COLD = 113 // Ω
/** HISTORICAL — same notebook, later recorded value. */
export const R_HOT = 140 // Ω
/** SIMULATION REFERENCE — the October 1879 account records 18 cells, not a voltage. */
export const NOMINAL_VOLTAGE = 110 // V
/** SIMULATED — maximum setting of the experiment control. */
export const MAX_VOLTAGE = 220 // V
/** SIMULATED — threshold used by the overload mission and warning. */
export const MODEL_OVERLOAD_THRESHOLD = 130 // V
/** SIMULATED — thermal time constant in seconds (heating/cooling feel). */
export const HEAT_TIME_CONSTANT = 1.6 // s
/** SIMULATED — heat level considered the safe incandescent operating point. */
export const SAFE_OPERATING_HEAT = 1.0
/** SIMULATED — default stress threshold (1879 carbon thread). */
export const STRESS_THRESHOLD = 1.08
/** SIMULATED — default seconds of sustained overload before burnout. */
export const FAILURE_STRESS_SECONDS = 4.5

// ── Filament material model ──────────────────────────────────

/**
 * Physics parameters of a filament material. All numeric behavior of the
 * lamp derives from this one record — see data/filament-materials.ts for
 * the fitted materials with their historical labels.
 */
export interface FilamentSpec {
  /** Model resistance endpoints (Ω): ambient → normal incandescence. */
  rCold: number
  rHot: number
  /**
   * Radiative calibration (W): electric power that sustains heat 1.0 at
   * the nominal voltage. Sets each material's cooling curve scale
   * (P_out = operatingPower × t^1.7) so equilibria land where history
   * says they should.
   */
  operatingPower: number
  /** Stress model: heat above which damage accumulates. */
  stressThreshold: number
  /** Stress model: heat at which the failure rate reaches its cap. */
  stressCap: number
  /** Stress model: base seconds of sustained overload to failure. */
  stressSeconds: number
  /** Stress model: material multiplier on the failure rate. */
  stressScale: number
  /** Visual: heat offset into the shared glow ramp (higher = whiter). */
  glowBias: number
  /** Visual: brightness multiplier (room glow, halo, bloom). */
  brightnessScale: number
  /** Visual: unlit filament color override (defaults to cold carbon). */
  coldColor?: [number, number, number]
  /** Visual: approximate color temperature (K) at heat 1.0 / 1.9. */
  kelvinNominal: number
  kelvinHot: number
}

/** Default 1879 simulation profile; only the resistance anchors are historical. */
export const CARBON_THREAD_SPEC: FilamentSpec = {
  rCold: R_COLD,
  rHot: R_HOT,
  operatingPower: (NOMINAL_VOLTAGE * NOMINAL_VOLTAGE) / R_HOT, // ≈ 86.4 W
  stressThreshold: STRESS_THRESHOLD,
  stressCap: 1.5,
  stressSeconds: FAILURE_STRESS_SECONDS,
  stressScale: 1,
  glowBias: 0,
  brightnessScale: 1,
  kelvinNominal: 2350,
  kelvinHot: 6500,
}

let active: FilamentSpec = CARBON_THREAD_SPEC

/** Fit a new filament — called by the store when the material changes. */
export function setActiveFilament(spec: FilamentSpec): void {
  active = spec
}

/** The filament currently fitted to the lamp. */
export function getActiveFilament(): FilamentSpec {
  return active
}

/**
 * Resistance as a function of normalized filament heat (0 = ambient, 1 = normal
 * incandescent operation). SIMULATED: linear interpolation between each
 * material's cold/hot anchors; resistance saturates at rHot beyond heat 1.
 */
export function resistanceAt(heat: number, spec = active): number {
  const t = clamp(heat, 0, 1.45)
  return spec.rCold + (spec.rHot - spec.rCold) * Math.min(t, 1)
}

/** I = V / R (deterministic). */
export function currentAt(voltage: number, heat: number, spec = active): number {
  if (voltage <= 0) return 0
  return voltage / resistanceAt(heat, spec)
}

/** P = V × I (deterministic). */
export function powerAt(voltage: number, heat: number, spec = active): number {
  return voltage * currentAt(voltage, heat, spec)
}

/**
 * SIMULATED — steady-state filament heat for a given voltage, solved from the
 * power balance  P_electric(V, t) = P_radiated(t)  with a radiative-like
 * cooling curve P_out = operatingPower × t^1.7. Deterministic bisection.
 *
 * Engine note: the SimulationRunner calls this on every 60 Hz sim step
 * while the bench sits at a steady voltage. The result only depends on
 * (voltage, active filament), so the last solution is memoized — the
 * bisection reruns only when the visitor actually moves the supply or
 * swaps a filament.
 */
let eqCache: { v: number; spec: FilamentSpec; heat: number } | null = null

export function equilibriumHeat(voltage: number, spec = active): number {
  if (voltage <= 0) return 0
  if (eqCache && eqCache.v === voltage && eqCache.spec === spec) return eqCache.heat
  const heatIn = (t: number) => powerAt(voltage, t, spec)
  const heatOut = (t: number) => spec.operatingPower * Math.pow(t, 1.7)

  let lo = 0
  let hi = 2.4
  // Radiated power grows faster than electrical power over the modeled range.
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (heatIn(mid) > heatOut(mid)) lo = mid
    else hi = mid
  }
  const heat = (lo + hi) / 2
  if (spec === active) eqCache = { v: voltage, spec, heat }
  return heat
}

/** SIMULATED — brightness 0..~1 as a smooth saturation of filament heat. */
export function brightnessAt(heat: number): number {
  if (heat <= 0) return 0
  const x = clamp(heat / SAFE_OPERATING_HEAT, 0, 1.35)
  // smoothstep-ish rise, saturating near operating point
  const b = 1 - Math.exp(-2.6 * x)
  return clamp(b * active.brightnessScale, 0, 1.3)
}

/**
 * SIMULATED — visual glow color ramp of the filament (blackbody-style):
 * cold grey → dull red → orange → yellow → warm white → blue-white overdrive.
 * Purely a visual approximation (no absolute temperatures claimed). The
 * material's glowBias shifts where on the ramp a given heat lands —
 * tungsten runs whiter than carbon at the same heat; bamboo warmer.
 */
const GLOW_RAMP: { at: number; color: [number, number, number] }[] = [
  { at: 0.0, color: [0.45, 0.4, 0.38] },
  { at: 0.18, color: [0.35, 0.1, 0.05] },
  { at: 0.42, color: [0.85, 0.2, 0.05] },
  { at: 0.68, color: [1.0, 0.5, 0.12] },
  { at: 0.9, color: [1.0, 0.75, 0.35] },
  { at: 1.1, color: [1.0, 0.92, 0.72] },
  { at: 1.3, color: [1.0, 0.98, 0.9] },
  { at: 1.55, color: [0.96, 0.99, 1.0] },
  { at: 1.9, color: [0.82, 0.91, 1.0] },
]

/**
 * Scratch tuple for glowColorAt — it is called several times per frame
 * (filament, bloom, glow light, meter jitter…) and returning a fresh
 * array per call was a steady trickle of garbage. Every call site reads
 * the values immediately (destructure or copy), so a single shared tuple
 * is safe.
 */
const GLOW_SCRATCH: [number, number, number] = [0, 0, 0]

function lookupGlow(x: number, out: [number, number, number]): [number, number, number] {
  for (let i = 0; i < GLOW_RAMP.length - 1; i++) {
    const a = GLOW_RAMP[i]
    const b = GLOW_RAMP[i + 1]
    if (x >= a.at && x <= b.at) {
      const f = (x - a.at) / (b.at - a.at)
      out[0] = a.color[0] + (b.color[0] - a.color[0]) * f
      out[1] = a.color[1] + (b.color[1] - a.color[1]) * f
      out[2] = a.color[2] + (b.color[2] - a.color[2]) * f
      return out
    }
  }
  return GLOW_RAMP[GLOW_RAMP.length - 1].color
}

export function glowColorAt(heat: number): [number, number, number] {
  if (heat <= 0.02) return active.coldColor ?? GLOW_RAMP[0].color
  return lookupGlow(heat + active.glowBias, GLOW_SCRATCH)
}

/**
 * SIMULATED — approximate color temperature (K) for the readout strip:
 * ambient 300 K → material nominal at incandescence → hot blue-white as
 * the filament is overdriven. Educational approximation, labeled as such.
 */
export function kelvinAt(heat: number, spec = active): number {
  if (heat <= 0.02) return 300
  if (heat < 1) {
    const t = clamp(heat, 0, 1)
    return 310 + (spec.kelvinNominal - 310) * Math.pow(t, 0.75)
  }
  return (
    spec.kelvinNominal +
    (spec.kelvinHot - spec.kelvinNominal) * clamp((heat - 1) / 0.9, 0, 1)
  )
}

/**
 * SIMULATED — fraction of stress accumulated per second at a given heat.
 * 0 below the material's threshold; grows steeply into the overload region.
 * Per-material thresholds/seconds let tungsten shrug off what destroyed
 * carbon — and make platinum's low resistance genuinely dangerous.
 */
export function stressRateAt(heat: number): number {
  const over = heat - active.stressThreshold
  if (over <= 0) return 0
  const span = Math.max(0.05, active.stressCap - active.stressThreshold)
  return (Math.pow(over / span, 1.6) / active.stressSeconds) * active.stressScale
}

export function menloNeedsVacuum(sealed: boolean, vacuumLevel: number): boolean {
  return !sealed || vacuumLevel < 0.9
}

/** SIMULATED — air stresses a hot filament over several seconds at the model reference. */
export function menloOxidationRate(heat: number, sealed: boolean, vacuumLevel: number): number {
  return menloNeedsVacuum(sealed, vacuumLevel) ? clamp((heat - 0.55) / 0.45, 0, 1) / 12 : 0
}

export function filamentHeatPercent(heat: number): number {
  return clamp(heat / 1.45, 0, 1) * 100
}

/**
 * SIMULATED — room-light contribution of the lamp (used to brighten the
 * laboratory when the filament glows, plan §20).
 */
export function roomGlowAt(brightness: number): number {
  return clamp(brightness, 0, 1) * 0.9
}
