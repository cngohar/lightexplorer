import { MELTING_POINTS } from '@/data/regulator-era'

// Simulation coefficients and trial rubrics. Documented material data lives with its sources.
export const MODEL = {
  tag: 'Simulated', step: 0.02, traceCapacity: 300, sampleSteps: 5, logSteps: 100, logCapacity: 24,
  ambientK: 293.15, kelvinOffset: 273.15, alloyFailureMarginK: 170,
  cellVolts: { condit: 1.6, bunsen: 1.85 }, cellOhms: 0.07, shuntOhms: 0.065,
  coldOhms: { platinum: 0.9, 'platinum-iridium': 1.12 }, temperatureCoefficient: 0.001,
  postOhms: { thumb: 0.18, locked: 0.08, soldered: 0.04 },
  slipMinOhms: 0.8, slipMaxOhms: 3.5, slipPeriodSteps: 23, slipDurationSteps: 7,
  spiralCapacity: 0.052, heatLoss: 0.017, jacketLossFactor: 0.82,
  wireHeatPerAmpSquared: 27, wireCoupling: 0.52,
  responseSeconds: { 'current-wire': 0.55, 'radiated-heat': 0.95, 'vessel-diaphragm': 0.70, 'separated-lever': 1.05, mercury: 1.35 },
  minGap: 0, maxGap: 100, chatterGap: 35, lateGap: 65, initialGap: 25,
  contactRiseK: 210, gapTravelK: 1550, releaseRiseK: 22, releaseFraction: 0.11, backupTravelK: 45,
  minLag: 0.4, maxLag: 2, gapStep: 1, lagStep: 0.1, defaultLag: 1,
  holdSeconds: 6, requiredClosures: 2, chatterPeriod: 0.6, steadyRate: 120,
  meterMmPerAmp: 4.5, traceCurrentMax: 20, traceTempMaxK: 2650,
  sandboxTaps: [12, 24],
} as const

export const TAPS = [
  { cells: 8, label: 'Documented (primary) · Dec 1878' },
  { cells: 9, label: 'Documented (primary) · July 1879, post-window' },
  { cells: 18, label: 'Documented (primary) · Oct 1879, post-window' },
  ...MODEL.sandboxTaps.map(cells => ({ cells, label: 'Simulated · Sandbox tap' })),
]
export const VARIANTS = {
  unregulated: 'Unregulated spiral', 'us-214636': 'US 214,636 · Expansion wire', 'us-214637': 'US 214,637 · Diaphragm',
}
export type Variant = keyof typeof VARIANTS
export type Post = { cut: boolean; end: 'straight' | 'loop'; winding: 'CW' | 'CCW'; fastener: keyof typeof MODEL.postOhms }
export type Setup = {
  variant: Variant; conductor: keyof typeof MODEL.coldOhms; mode214636: 'current-wire' | 'radiated-heat'
  mode214637: 'vessel-diaphragm' | 'separated-lever' | 'mercury'; alumJacket: boolean; primaryFault: boolean
  chemistry: keyof typeof MODEL.cellVolts; cells: number; gap: number; lag: number
}
export const INITIAL_SETUP: Setup = { variant: 'unregulated', conductor: 'platinum', mode214636: 'current-wire',
  mode214637: 'vessel-diaphragm', alumJacket: false, primaryFault: false, chemistry: 'condit', cells: 8, gap: MODEL.initialGap, lag: MODEL.defaultLag }
export const freshPost = (): Post => ({ cut: false, end: 'straight', winding: 'CW', fastener: 'thumb' })
export const slips = (p: Post) => p.fastener === 'thumb' || p.end === 'straight' || p.winding === 'CCW'
export const secure = (p: Post) => p.cut && !slips(p) && p.fastener === 'soldered'
export const toCelsius = (kelvin: number) => kelvin - MODEL.kelvinOffset
export type Sample = { spiralKelvin: number; actuatorKelvin: number; current: number }
export type Reading = { seconds: number; variant: Variant; chemistry: Setup['chemistry']; cells: number; ohms: number; mm: number; event: 'Shunt closes' | 'Steady step' | 'Fusion' | 'Switch opened' }
export type ThermalRun = Sample & {
  status: 'idle' | 'running' | 'stopped' | 'fused'; steps: number; remainder: number; resistance: number
  shuntClosed: boolean; backupContactClosed: boolean; chatterCount: number; closures: number; firstTrip: number | null
  lastTrip: number; peakKelvin: number; postSlipActive: boolean; postResistance: number; galvanometerSpotDeflection: number
  trace: Sample[]; nextSample: number
}
export function coldRun(): ThermalRun {
  return { status: 'idle', steps: 0, remainder: 0, spiralKelvin: MODEL.ambientK, actuatorKelvin: MODEL.ambientK,
    resistance: 0, current: 0, shuntClosed: false, backupContactClosed: false, chatterCount: 0, closures: 0,
    firstTrip: null, lastTrip: 0, peakKelvin: MODEL.ambientK, postSlipActive: false, postResistance: 0,
    galvanometerSpotDeflection: 0, trace: [], nextSample: 0 }
}
export const runTime = (r: ThermalRun) => r.steps * MODEL.step
export const settled = (r: ThermalRun) => r.status === 'running' && r.firstTrip !== null &&
  runTime(r) - r.firstTrip >= MODEL.holdSeconds && r.closures >= MODEL.requiredClosures && r.chatterCount === 0
export function reading(setup: Setup, run: ThermalRun, event: Reading['event']): Reading {
  return { seconds: runTime(run), variant: setup.variant, chemistry: setup.chemistry, cells: setup.cells,
    ohms: run.resistance + run.postResistance, mm: run.galvanometerSpotDeflection, event }
}
export function openSwitch(run: ThermalRun, status: 'stopped' | 'fused'): ThermalRun {
  return { ...run, status, current: 0, galvanometerSpotDeflection: 0, shuntClosed: false, backupContactClosed: false, postSlipActive: false }
}

export function advanceThermal(previous: ThermalRun, setup: Setup, post: Post, seconds: number) {
  const rows: Reading[] = []
  if (previous.status !== 'running' || !Number.isFinite(seconds) || seconds <= 0) return { run: previous, rows }
  let run = { ...previous, trace: previous.trace.slice() }
  const time = previous.remainder + seconds
  const steps = Math.floor(time / MODEL.step + 1e-9)
  run.remainder = Math.max(0, time - steps * MODEL.step)
  const diaphragm = setup.variant === 'us-214637'
  const mode = diaphragm ? setup.mode214637 : setup.mode214636
  const trip = MODEL.ambientK + MODEL.contactRiseK + MODEL.gapTravelK * setup.gap / MODEL.maxGap
  const backup = diaphragm && setup.primaryFault
  const closeAt = trip + (backup ? MODEL.backupTravelK : 0)
  const openAt = closeAt - MODEL.releaseRiseK - MODEL.releaseFraction * (trip - MODEL.ambientK)
  const loss = MODEL.heatLoss * (setup.variant === 'us-214636' && setup.alumJacket ? MODEL.jacketLossFactor : 1)
  const failureK = MELTING_POINTS.platinumC + MODEL.kelvinOffset + (setup.conductor === 'platinum' ? 0 : MODEL.alloyFailureMarginK)
  for (let i = 0; i < steps && run.status === 'running'; i++) {
    run.steps++
    const rise = run.spiralKelvin - MODEL.ambientK
    run.postSlipActive = slips(post) && run.steps % MODEL.slipPeriodSteps < MODEL.slipDurationSteps
    const slipPhase = (run.steps % MODEL.slipPeriodSteps) / MODEL.slipDurationSteps
    run.postResistance = MODEL.postOhms[post.fastener] +
      (run.postSlipActive ? MODEL.slipMinOhms + (MODEL.slipMaxOhms - MODEL.slipMinOhms) * Math.sin(Math.PI * slipPhase) : 0)
    run.resistance = MODEL.coldOhms[setup.conductor] * (1 + MODEL.temperatureCoefficient * rise)
    const load = run.shuntClosed ? 1 / (1 / run.resistance + 1 / MODEL.shuntOhms) : run.resistance
    const supplyCurrent = setup.cells * MODEL.cellVolts[setup.chemistry] / (setup.cells * MODEL.cellOhms + run.postResistance + load)
    run.current = supplyCurrent * load / run.resistance
    run.galvanometerSpotDeflection = run.current * MODEL.meterMmPerAmp
    const heating = (run.current ** 2 * run.resistance - loss * rise) / MODEL.spiralCapacity
    let actuatorRise = rise
    if (setup.variant === 'unregulated') actuatorRise = 0
    else if (setup.variant === 'us-214636' && mode === 'current-wire') actuatorRise = MODEL.wireHeatPerAmpSquared * run.current ** 2 + MODEL.wireCoupling * rise
    run.spiralKelvin += MODEL.step * heating
    run.actuatorKelvin += MODEL.step * (MODEL.ambientK + actuatorRise - run.actuatorKelvin) / (MODEL.responseSeconds[mode] * setup.lag)
    run.peakKelvin = Math.max(run.peakKelvin, run.spiralKelvin)
    let event: Reading['event'] | null = null
    if (run.spiralKelvin >= failureK) {
      event = 'Fusion'
    } else if (setup.variant !== 'unregulated' && !run.shuntClosed && run.actuatorKelvin >= closeAt) {
      run.shuntClosed = true
      run.backupContactClosed = backup
      const t = runTime(run)
      if (run.closures && setup.gap < MODEL.chatterGap && t - run.lastTrip < MODEL.chatterPeriod) run.chatterCount++
      run.firstTrip ??= t
      run.lastTrip = t
      run.closures++
      if (run.closures === 1 || run.steps % MODEL.logSteps < MODEL.sampleSteps) event = 'Shunt closes'
    } else if (run.shuntClosed && run.actuatorKelvin < openAt) {
      run.shuntClosed = false
      run.backupContactClosed = false
    }
    if (!event && run.steps % MODEL.logSteps === 0 && (Math.abs(heating) <= MODEL.steadyRate || run.closures >= MODEL.requiredClosures)) event = 'Steady step'
    if (event) rows.push(reading(setup, run, event))
    if (event === 'Fusion') run = openSwitch(run, 'fused')
    if (run.steps % MODEL.sampleSteps === 0 || event === 'Fusion') {
      run.trace[run.nextSample] = { spiralKelvin: run.spiralKelvin, actuatorKelvin: run.actuatorKelvin, current: run.current }
      run.nextSample = (run.nextSample + 1) % MODEL.traceCapacity
    }
  }
  return { run, rows }
}
