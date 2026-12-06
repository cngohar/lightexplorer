'use client'

import { NOVEMBER_NO40_OHMS, OCTOBER_NO17_OHMS, TRIAL_CANDIDATES, type TrialProfile } from '@/data/trial-candidates'
import { saveMenloRun } from './menlo-progress'

/**
 * Filament Trials records — the small "laboratory notebook" behind the
 * opt-in 1879 game: how many candidate filaments have been burn-tested,
 * how many ended in a burnout, and the longest credited burn (with the
 * material that set it). Persisted to localStorage so the record
 * survives visits; every access is guarded because storage may be
 * unavailable (private mode, quota, SSR-adjacent edge cases).
 *
 * Same architecture decision as sinter-records: kept OUT of the zustand
 * store on purpose — the record is read/written at run-end/card-open
 * moments only, and the game keeps its "zero store traffic while
 * playing" property.
 */

export interface TrialsRecord {
  /** Longest credited burn, in accelerated rig hours (null = none yet). */
  bestHours: number | null
  /** Which candidate set the best (id), when bestHours exists. */
  bestMaterial: string | null
  /** Total burn tests concluded or burned out, across all visits. */
  testsRun: number
  /** How many of those ended in a burnout. */
  burnouts: number
  byMaterial: Record<string, TrialEntry>
}

export type TrialEntry = {
  hours: number
  voltage: number | null
  grade: string | null
  burnedOut: boolean | null
  failureReason: string | null
  referenceHours: number
}

const KEY = 'le-filament-trials-record'

const EMPTY: TrialsRecord = { bestHours: null, bestMaterial: null, testsRun: 0, burnouts: 0, byMaterial: {} }
let unsavedRecord: TrialsRecord | null = null

function parseEntry(raw: unknown): TrialEntry | null {
  if (!raw || typeof raw !== 'object') return null
  const { hours, voltage, grade, burnedOut, failureReason, referenceHours } = raw as Partial<TrialEntry>
  if (typeof hours !== 'number' || !Number.isFinite(hours) || hours < 0) return null
  return {
    hours,
    voltage: voltage === 100 || voltage === 110 || voltage === 125 ? voltage : null,
    grade: typeof grade === 'string' ? grade : null,
    burnedOut: typeof burnedOut === 'boolean' ? burnedOut : null,
    failureReason: typeof failureReason === 'string' ? failureReason : null,
    referenceHours: typeof referenceHours === 'number' && Number.isFinite(referenceHours) ? Math.min(hours, Math.max(0, referenceHours)) : 0,
  }
}

export function loadTrialsRecord(): TrialsRecord {
  if (unsavedRecord) return { ...unsavedRecord, byMaterial: { ...unsavedRecord.byMaterial } }
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY, byMaterial: {} }
    const p = (JSON.parse(raw) ?? {}) as Partial<TrialsRecord>
    const testsRun =
      typeof p.testsRun === 'number' && Number.isFinite(p.testsRun)
        ? Math.max(0, Math.floor(p.testsRun))
        : 0
    const burnouts =
      typeof p.burnouts === 'number' && Number.isFinite(p.burnouts)
        ? Math.max(0, Math.min(testsRun, Math.floor(p.burnouts)))
        : 0
    const bestHours =
      typeof p.bestHours === 'number' && Number.isFinite(p.bestHours) && p.bestHours > 0
        ? p.bestHours
        : null
    const validId = (id: string) => /^[a-z][a-z0-9-]*$/.test(id) && !Object.hasOwn(Object.prototype, id)
    const bestMaterial = bestHours !== null && typeof p.bestMaterial === 'string' && validId(p.bestMaterial) ? p.bestMaterial : null
    const byMaterial: TrialsRecord['byMaterial'] = {}
    if (p.byMaterial && typeof p.byMaterial === 'object' && !Array.isArray(p.byMaterial)) {
      for (const [id, data] of Object.entries(p.byMaterial)) {
        const entry = validId(id) ? parseEntry(data) : null
        if (entry) byMaterial[id] = entry
      }
    }
    if (bestMaterial && bestHours !== null && !byMaterial[bestMaterial]) byMaterial[bestMaterial] = parseEntry({ hours: bestHours })!
    return { bestHours, bestMaterial, testsRun, burnouts, byMaterial }
  } catch {
    return { ...EMPTY, byMaterial: {} }
  }
}

export function saveTrialsRecord(r: TrialsRecord): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r))
    unsavedRecord = null
  } catch {
    unsavedRecord = r
  }
}

export interface TrialsRunResult {
  record: TrialsRecord
  /** True when this run set or beat the visitor's longest burn. */
  isBest: boolean
}

/** Record a finished burn test (concluded OR burned out). */
export function recordTrialsRun(opts: {
  hours: number
  materialId: string
  burnedOut: boolean
  voltage: number | null
  grade: string
  failureReason?: string
  atReferenceVoltage?: boolean
}): TrialsRunResult {
  const r = loadTrialsRecord()
  const hours = Number.isFinite(opts.hours) && opts.hours > 0 ? opts.hours : 0
  const isBest = hours > 0 && (r.bestHours === null || hours > r.bestHours)
  const previous = Object.hasOwn(r.byMaterial, opts.materialId) ? r.byMaterial[opts.materialId] : undefined
  const failureReason = opts.failureReason ?? (opts.burnedOut ? 'Filament burned out' : null)
  const voltage = opts.voltage
  const entry = !previous || hours > previous.hours || (hours === 0 && previous.hours === 0 && voltage !== null)
    ? { hours, voltage, grade: opts.grade, burnedOut: opts.burnedOut, failureReason, referenceHours: 0 }
    : previous
  r.byMaterial = { ...r.byMaterial, [opts.materialId]: {
    ...entry,
    failureReason: failureReason ?? entry.failureReason,
    referenceHours: Math.max(previous?.referenceHours ?? 0, opts.atReferenceVoltage ? hours : 0),
  } }
  if (isBest) {
    r.bestHours = hours
    r.bestMaterial = opts.materialId
  }
  if (voltage !== null) {
    r.testsRun += 1
    if (opts.burnedOut) r.burnouts += 1
  }
  saveTrialsRecord(r)
  const candidate = TRIAL_CANDIDATES.find(({ id }) => id === opts.materialId)
  if (candidate?.year.includes('1879')) {
    const setup = voltage === null ? 'Screened before electrical test' : `${voltage} V · ${formatBurnHours(hours)}`
    saveMenloRun({ chapterId: null, specimen: candidate.name, outcome: failureReason ? 'failed' : 'completed',
      detail: [setup, opts.grade, failureReason].filter(Boolean).join(' · '), sourceIds: candidate.sourceRefs })
  }
  return { record: r, isBest }
}

export const STAGED_BAKE = [
  { fahrenheit: 165, target: 0.25, hold: '1 hour' },
  { fahrenheit: 220, target: 0.48, hold: '½ hour' },
  { fahrenheit: 320, target: 0.7, hold: '1 hour' },
] as const

export const STAGED_TOLERANCE = 0.065

export const TRIAL_FAILURES = {
  dark: { seconds: 1.8, reason: 'The high-resistance card stays dark.' },
  'burnt-leads': { seconds: 4, reason: 'The coated thread flares, then the lead wires burn through.' },
  mica: { seconds: 5, reason: 'The lamp flickers and a lead melts near the mica.' },
  arc: { seconds: 5.5, reason: 'A small arc flashes inside the bulb and the rig cuts the current.' },
  'bake-break': { seconds: 0, reason: 'The October notebook records that every boiled-tar cotton sample broke during carbonizing.' },
  ntc: { seconds: 6, reason: 'The hot thread breaks after its resistance falls.' },
  oxide: { seconds: 4.5, reason: 'The white-hot oxide coat cracks and flakes.' },
} satisfies Record<TrialProfile, { seconds: number; reason: string }>

export function sampleTrialProfile(profile: TrialProfile, seconds: number, reducedMotion: boolean) {
  const { seconds: duration } = TRIAL_FAILURES[profile]
  const progress = duration === 0 ? 1 : Math.max(0, Math.min(1, seconds / duration))
  const ended = progress === 1
  const dark = profile === 'dark'
  const falter = profile === 'mica' && progress > 0.5 && !reducedMotion ? 0.6 + 0.35 * Math.cos(seconds * 22) : 1
  const [cold, middle, hot] = OCTOBER_NO17_OHMS
  return {
    ended,
    condition: dark ? 1 : 1 - progress,
    glow: dark || ended ? 0 : profile === 'burnt-leads' ? 0.6 + progress * 1.7 : profile === 'oxide' ? 1.7 : falter,
    heat: dark || ended ? 0 : profile === 'oxide' ? 1.25 : 0.65 + progress * 0.36,
    flash: profile === 'arc' && progress >= 0.88 && !ended ? (reducedMotion ? 0.45 : 1) : 0,
    resistance: dark ? NOVEMBER_NO40_OHMS : profile === 'ntc' ? (progress < 0.5 ? cold + (middle - cold) * progress * 2 : middle + (hot - middle) * (progress * 2 - 1)) : null,
  }
}

/** "13.5 h" under a hundred, "1,204 h" above — compact and friendly. */
export function formatBurnHours(hours: number): string {
  if (hours >= 100) return `${Math.round(hours).toLocaleString()} h`
  return `${hours.toFixed(1)} h`
}
