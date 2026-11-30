/**
 * The Langmuir Burn — the 1913 era's opt-in challenge.
 *
 * A compressed "100-hour test": the visitor fits a filament geometry,
 * chooses the bulb's atmosphere (pumped, or nitrogen at a regulator
 * setting), and runs an accelerated life test on the RACK lamp — the
 * lamp bank on the comparison bench visibly burns, browns and fades
 * while the card scores the run.
 *
 * The verdict is history-honest: the straight vacuum lamp passes (the
 * 1904 lamp worked! it simply aged); the straight nitrogen fill fails
 * the brightness bar (the "naive fill" beat); the coiled vacuum fill
 * dies by blackening; only the COILED NITROGEN recipe passes with the
 * best score — the 1913 lamp.
 *
 * All physics is the educational model from lib/langmuir-physics.
 */

import {
  LANGMUIR_STRAIGHT_SPEC,
  LANGMUIR_COILED_SPEC,
  type LangmuirFilamentStyle,
} from './langmuir-era'
import { gasEquilibriumHeat, relativeEfficacy } from '@/lib/langmuir-physics'

/** Acceleration: one real second of the run equals this many lamp hours. */
export const GAME_HOURS_PER_SECOND = 12.5
/** Full run length (lamp hours). */
export const GAME_RUN_HOURS = 100
/** The brightness bar (relative filament heat) a passing lamp must hold. */
export const GAME_BRIGHTNESS_BAR = 0.8
/** The clarity bar — glass may not blacken past this fraction. */
export const GAME_CLARITY_BAR = 0.55
/**
 * Fraction of the glass a straight vacuum lamp blacks over a 100-hour
 * rack run (the honest historical baseline: visible aging, lamp passes).
 */
const GAME_BLACKEN_100H_BASE = 0.25
/** Regulator range for the nitrogen fill (fraction of full). */
export const GAME_REGULATOR_MIN = 0.25

export interface GasGameSettings {
  style: LangmuirFilamentStyle
  /** 0 = evacuated, otherwise the regulator setting (0.25 … 1). */
  fill: number
}

export interface GasGamePoint {
  t: number // seconds into the run
  hours: number
  brightness: number // 0..~1.15
  clarity: number // 1 → 0 as the glass blacks
  efficacy: number // relative %
}

export interface GasGameVerdict {
  pass: boolean
  score: number
  title: string
  line: string
}

export function evaluateSettings(s: GasGameSettings, voltage = 110) {
  const spec = s.style === 'coiled' ? LANGMUIR_COILED_SPEC : LANGMUIR_STRAIGHT_SPEC
  const heat = gasEquilibriumHeat(voltage, s.fill, spec)
  // The rack lamp's supply is the same 110 V bench; brightness uses the
  // shared visual ramp so the card and the 3D rack lamp agree.
  const brightness = Math.max(0, Math.min(1.2, heat * 0.92))
  const power = voltage > 0 ? (voltage * voltage) / (spec.rCold + (spec.rHot - spec.rCold) * Math.min(heat, 1)) : 0
  const efficacy = relativeEfficacy(heat, power)
  return { spec, heat, brightness, power, efficacy }
}

/** Analytic integration of the accelerated run (deterministic, explainable). */
export function simulateRun(
  s: GasGameSettings,
  voltage = 110,
): { series: GasGamePoint[]; verdict: GasGameVerdict } {
  const { heat, brightness } = evaluateSettings(s, voltage)
  // Evaporation-driven blackening over the 100-hour rack run: the same
  // t^10 law as the live bulb, with the game's own 100-hour scale — the
  // 1904 baseline lamp ages visibly (~25 % of the glass) but passes.
  const geo = s.style === 'coiled' ? 0.35 : 1
  const gasSup = 1 - 0.97 * Math.max(0, Math.min(1, s.fill))
  const rate =
    Math.pow(Math.max(0, heat), 10) * geo * gasSup * GAME_BLACKEN_100H_BASE
  const runSeconds = GAME_RUN_HOURS / GAME_HOURS_PER_SECOND
  const cappedBlackening = Math.min(1, rate)
  const clarity = 1 - cappedBlackening
  // Life: the filament survives the full run unless heat is extreme.
  const lifeOver = Math.max(0, (heat - 0.55) / 0.45)
  const lifeRate = lifeOver * lifeOver * geo * (1 - 0.94 * Math.max(0, Math.min(1, s.fill))) / 260
  const lifeSeconds = lifeRate > 0 ? 1 / lifeRate : Infinity
  const survivedHours = Math.min(GAME_RUN_HOURS, lifeSeconds * GAME_HOURS_PER_SECOND)

  const series: GasGamePoint[] = []
  const steps = 40
  for (let i = 0; i <= steps; i++) {
    const f = i / steps
    const hours = GAME_RUN_HOURS * f
    const alive = hours <= survivedHours
    // Blackening grows with burn time while the filament is alive.
    const b = Math.min(1, rate * f)
    series.push({
      t: runSeconds * f,
      hours,
      brightness: alive ? brightness * (1 - 0.12 * b) : 0,
      clarity: alive ? 1 - b : Math.max(0, clarity - 0.9 * f),
      efficacy: alive ? evaluateSettings(s, voltage).efficacy : 0,
    })
  }

  const avgBrightness = series.reduce((a, p) => a + p.brightness, 0) / series.length
  const endClarity = series[series.length - 1].clarity
  const brightnessPass = avgBrightness >= GAME_BRIGHTNESS_BAR
  const clarityPass = endClarity >= GAME_CLARITY_BAR
  const pass = brightnessPass && clarityPass
  const score = Math.round(
    Math.max(0, Math.min(100, avgBrightness * 58 + endClarity * 30 + (survivedHours / GAME_RUN_HOURS) * 12)),
  )

  let title: string
  let line: string
  if (pass && s.style === 'coiled' && s.fill >= GAME_REGULATOR_MIN) {
    title = 'THE 1913 RECIPE'
    line =
      'Bright, clear and long-lived — the gas-filled coiled filament. This is the lamp Schenectady shipped, found the honest way: by reading the whole curve, not just the light.'
  } else if (pass) {
    title = 'THE LAMP WORKS'
    line =
      'A pass — this is the previous generation of lamp doing its honest best. It ages visibly, though; watch the glass. The rack was built to find something better.'
  } else if (!brightnessPass && s.fill > 0 && s.style === 'straight') {
    title = 'THE NAIVE FILL'
    line =
      'The gas stole the heat — the filament never reached the bar. This is exactly the "failure" Langmuir\'s colleagues saw… until he read the glass instead of the light.'
  } else if (!clarityPass) {
    title = 'BLACKENED OUT'
    line =
      'A dazzling run — and the glass gave up. Evaporation painted the bulb from the inside. Heat is only a bargain when the fill can hold it.'
  } else {
    title = 'THE RACK SHRUGS'
    line = 'The lamp faded before the hours were up. Adjust the fill or the filament and run it again.'
  }

  return {
    series,
    verdict: { pass, score, title, line },
  }
}
