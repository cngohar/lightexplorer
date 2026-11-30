'use client'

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
}

const KEY = 'le-filament-trials-record'

const EMPTY: TrialsRecord = { bestHours: null, bestMaterial: null, testsRun: 0, burnouts: 0 }

export function loadTrialsRecord(): TrialsRecord {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY }
    const p = JSON.parse(raw) as Partial<TrialsRecord>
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
    const bestMaterial = typeof p.bestMaterial === 'string' ? p.bestMaterial : null
    return { bestHours, bestMaterial: bestHours != null ? bestMaterial : null, testsRun, burnouts }
  } catch {
    return { ...EMPTY }
  }
}

export function saveTrialsRecord(r: TrialsRecord): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r))
  } catch {
    /* storage unavailable — the record simply lives for this visit */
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
}): TrialsRunResult {
  const r = loadTrialsRecord()
  const hours = Number.isFinite(opts.hours) && opts.hours > 0 ? opts.hours : 0
  const isBest = r.bestHours === null || hours > r.bestHours
  if (isBest) {
    r.bestHours = hours
    r.bestMaterial = opts.materialId
  }
  r.testsRun += 1
  if (opts.burnedOut) r.burnouts += 1
  saveTrialsRecord(r)
  return { record: r, isBest }
}

/** "13.5 h" under a hundred, "1,204 h" above — compact and friendly. */
export function formatBurnHours(hours: number): string {
  if (hours >= 100) return `${Math.round(hours).toLocaleString()} h`
  return `${hours.toFixed(1)} h`
}
