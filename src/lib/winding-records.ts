'use client'

/**
 * Winding challenge records — the 1913 counterpart of the sinter
 * records: how many coils the visitor has wound and the fastest
 * successful winding time. Persisted to localStorage (guarded), read
 * and written at win/reset moments only.
 */

export interface WindingRecord {
  /** Fastest successful wind, in seconds (null = nothing wound yet). */
  bestSeconds: number | null
  /** Total coils wound across all visits. */
  coilsWound: number
}

const KEY = 'le-winding-record'

export function loadWindingRecord(): WindingRecord {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { bestSeconds: null, coilsWound: 0 }
    const parsed = JSON.parse(raw) as Partial<WindingRecord>
    const coils =
      typeof parsed.coilsWound === 'number' && Number.isFinite(parsed.coilsWound)
        ? Math.max(0, Math.floor(parsed.coilsWound))
        : 0
    const best =
      typeof parsed.bestSeconds === 'number' && Number.isFinite(parsed.bestSeconds) && parsed.bestSeconds > 0
        ? parsed.bestSeconds
        : null
    return { bestSeconds: best, coilsWound: coils }
  } catch {
    return { bestSeconds: null, coilsWound: 0 }
  }
}

export function saveWindingRecord(r: WindingRecord): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r))
  } catch {
    /* storage unavailable — the record simply lives for this visit */
  }
}

export interface WindingWinResult {
  record: WindingRecord
  /** True when this wind set or beat the visitor's fastest time. */
  isBest: boolean
}

/** Record a successful wind: bumps the counter, maybe sets a new best. */
export function recordWindingWin(seconds: number): WindingWinResult {
  const r = loadWindingRecord()
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  const isBest = r.bestSeconds === null || safe < r.bestSeconds
  if (isBest) r.bestSeconds = safe
  r.coilsWound += 1
  saveWindingRecord(r)
  return { record: r, isBest }
}

/** Same compact format as the sinter clock. */
export function formatWindingTime(seconds: number): string {
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60)
    const s = Math.round(seconds - m * 60)
    return `${m} m ${String(s).padStart(2, '0')} s`
  }
  return `${seconds.toFixed(1)} s`
}
