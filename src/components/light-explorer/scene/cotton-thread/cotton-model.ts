import { COTTON_CLAIMS, OCTOBER_RECORD as record } from '@/data/cotton-thread-era'
import { MODEL as wireModel, slips, type Post } from '../regulator/regulator-model'

export const MODEL = {
  tag: 'Simulated', holds: [1.4, 0.7, 1.4, 0.8], replaySeconds: 1.8,
  airTorr: 760, roughTorr: 5, highTorr: 0.05, floorTorr: 0.02, roughRate: 1.45, sprengelRate: 1.05,
  playback: { '1×': 1 / 3600, '1 h/s': 1, '4 h/s': 4 },
  stepWidthHours: 0.08, noiseOhms: 0.14, noiseFrequency: 10,
  slipMin: wireModel.slipMinOhms, slipMax: wireModel.slipMaxOhms, slipFrequency: 21,
  spotTravel: 0.24, boostSpotFactor: 1.48, sampleHours: [3, 6, 9, 12], tickMs: 100,
} as const
export type Speed = keyof typeof MODEL.playback
export const SPECIMENS = {
  oil: { name: 'Volatile oil release (unstaged bake)', evidence: COTTON_CLAIMS.oil },
  tar: { name: 'Tar and lampblack spiral', evidence: COTTON_CLAIMS.tar },
  paper: { name: 'Paper-core spiral', evidence: COTTON_CLAIMS.paper },
  clay: { name: 'Clay-insulated spiral', evidence: COTTON_CLAIMS.clay },
  staged: { name: 'Staged straight carbon', evidence: COTTON_CLAIMS.staged },
}
export type Specimen = keyof typeof SPECIMENS
export const stagedSeconds = MODEL.holds.reduce((sum, hold) => sum + hold, 0)
export const replayDuration = (s: Specimen) => s === 'staged' ? stagedSeconds : MODEL.replaySeconds
export function replayStage(elapsed: number) {
  let end = 0
  const stage = MODEL.holds.findIndex(hold => { end += hold; return elapsed < end })
  return stage < 0 ? MODEL.holds.length - 1 : stage
}

export type Globe = 'empty' | 'seated' | 'open' | 'roughing' | 'roughed' | 'sprengel' | 'exhausted' | 'sealed'
export const isPumping = (globe: Globe) => globe === 'roughing' || globe === 'sprengel'
export function exhaust(globe: Globe, torr: number, seconds: number): { globe: Globe; torr: number } {
  if (!isPumping(globe)) return { globe, torr }
  const rough = globe === 'roughing'
  const limit = rough ? MODEL.roughTorr : MODEL.floorTorr
  const pressure = Math.max(limit, torr * Math.exp(-seconds * (rough ? MODEL.roughRate : MODEL.sprengelRate)))
  return { torr: pressure, globe: pressure === limit ? (rough ? 'roughed' : 'exhausted') : globe }
}
export function postJitter(post: Post, hours: number) {
  return slips(post) ? MODEL.slipMin + (MODEL.slipMax - MODEL.slipMin) * (1 + Math.sin(hours * MODEL.slipFrequency)) / 2 : 0
}
export function resistance(hours: number, post: Post) {
  const rise = Math.max(0, Math.min(1, (hours - record.riseHours) / MODEL.stepWidthHours + 1))
  const plateau = hours > record.riseHours ? MODEL.noiseOhms * Math.sin((hours - record.riseHours) * MODEL.noiseFrequency) : 0
  return record.initialOhms + (record.laterOhms - record.initialOhms) * rise + plateau + postJitter(post, hours)
}
export type Run = { phase: 'idle' | 'benchmark' | 'burning' | 'awaiting' | 'boosted' | 'cracked' | 'oxidized'; hours: number; boostAt: number | null }
export const coldRun = (): Run => ({ phase: 'idle', hours: 0, boostAt: null })
export const liveRun = (r: Run) => r.phase === 'burning' || r.phase === 'awaiting' || r.phase === 'boosted'
export function advanceRun(run: Run, speed: Speed, seconds: number): Run {
  if (run.phase !== 'burning' && run.phase !== 'boosted') return run
  const end = run.boostAt === null ? record.steadyHours : run.boostAt + record.boostHours
  const hours = Math.min(end, run.hours + MODEL.playback[speed] * seconds)
  return { ...run, hours, phase: hours < end ? run.phase : run.phase === 'burning' ? 'awaiting' : 'cracked' }
}
export function mirrorSpot(run: Run, post: Post) {
  if (run.phase === 'benchmark') return MODEL.spotTravel
  if (!liveRun(run)) return 0
  return MODEL.spotTravel * record.initialOhms / resistance(run.hours, post) * (run.phase === 'boosted' ? MODEL.boostSpotFactor : 1)
}
export function notebookTime(hours: number) {
  const minutes = record.startMinutes + Math.round(hours * 60)
  return (Math.floor(minutes / 60) % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0') + (minutes < 720 ? ' AM' : ' PM')
}
export type Row = { hours: number; event: string; ohms: number | null }
export function notebookRows(run: Run, post: Post): Row[] {
  if (run.phase === 'idle' || run.phase === 'benchmark') return []
  if (run.phase === 'oxidized') return [{ hours: 0, event: 'Filament oxidized on power-up', ohms: null }]
  const rows: Row[] = []
  const measured = (hours: number, event: string) => rows.push({ hours, event, ohms: resistance(hours, post) })
  measured(0, 'Circuit closed')
  const baselineEnd = Math.min(run.hours, run.boostAt ?? record.steadyHours)
  if (baselineEnd >= record.riseHours) measured(record.riseHours, 'Early resistance rise')
  for (const h of MODEL.sampleHours) if (h <= baselineEnd) measured(h, 'Steady light')
  if (baselineEnd >= record.steadyHours) measured(record.steadyHours, 'End of half-candle run')
  if (run.boostAt !== null) rows.push({ hours: run.boostAt, event: 'Raised to three gas jets', ohms: null })
  if (run.phase === 'cracked') rows.push({ hours: run.hours, event: 'Glass cracked', ohms: null })
  return rows
}
