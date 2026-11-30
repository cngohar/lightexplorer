'use client'

/**
 * Sinter challenge records — the small "career" behind the opt-in
 * furnace game: how many pastille rods the visitor has fired and the
 * fastest successful sintering time. Persisted to localStorage so the
 * record survives visits; every access is guarded because storage may
 * be unavailable (private mode, quota, SSR-adjacent edge cases).
 *
 * Kept OUT of the zustand store on purpose: the record is read/written
 * at win/reset moments only — a handful of times per session — so a
 * tiny module with explicit calls is simpler than a reactive slice,
 * and the furnace game keeps its "zero store traffic while playing"
 * property.
 */

export interface SinterRecord {
  /** Fastest successful fire, in seconds (null = nothing fired yet). */
  bestSeconds: number | null
  /** Total rods fired across all visits. */
  rodsFired: number
}

const KEY = 'le-sinter-record'

export function loadSinterRecord(): SinterRecord {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { bestSeconds: null, rodsFired: 0 }
    const parsed = JSON.parse(raw) as Partial<SinterRecord>
    const rods =
      typeof parsed.rodsFired === 'number' && Number.isFinite(parsed.rodsFired)
        ? Math.max(0, Math.floor(parsed.rodsFired))
        : 0
    const best =
      typeof parsed.bestSeconds === 'number' && Number.isFinite(parsed.bestSeconds) && parsed.bestSeconds > 0
        ? parsed.bestSeconds
        : null
    return { bestSeconds: best, rodsFired: rods }
  } catch {
    return { bestSeconds: null, rodsFired: 0 }
  }
}

export function saveSinterRecord(r: SinterRecord): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r))
  } catch {
    /* storage unavailable — the record simply lives for this visit */
  }
}

export interface SinterWinResult {
  record: SinterRecord
  /** True when this fire set or beat the visitor's fastest time. */
  isBest: boolean
}

/** Record a successful fire: bumps the counter, maybe sets a new best. */
export function recordSinterWin(seconds: number): SinterWinResult {
  const r = loadSinterRecord()
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  const isBest = r.bestSeconds === null || safe < r.bestSeconds
  if (isBest) r.bestSeconds = safe
  r.rodsFired += 1
  saveSinterRecord(r)
  return { record: r, isBest }
}

/** "41.2 s" under a minute, "1 m 03 s" above — compact and friendly. */
export function formatSinterTime(seconds: number): string {
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60)
    const s = Math.round(seconds - m * 60)
    return `${m} m ${String(s).padStart(2, '0')} s`
  }
  return `${seconds.toFixed(1)} s`
}
