'use client'

/**
 * Shared localStorage persistence and formatting for timed mini-game records
 * (sintering challenge and coil-winding challenge).
 */

export interface TimedRecord {
  bestSeconds: number | null
  count: number
}

export function loadTimedRecord(storageKey: string, countField: string): TimedRecord {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return { bestSeconds: null, count: 0 }
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const rawCount = parsed[countField]
    const count =
      typeof rawCount === 'number' && Number.isFinite(rawCount)
        ? Math.max(0, Math.floor(rawCount))
        : 0
    const rawBest = parsed.bestSeconds
    const bestSeconds =
      typeof rawBest === 'number' && Number.isFinite(rawBest) && rawBest > 0 ? rawBest : null
    return { bestSeconds, count }
  } catch {
    return { bestSeconds: null, count: 0 }
  }
}

export function saveTimedRecord(storageKey: string, countField: string, r: TimedRecord): void {
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ bestSeconds: r.bestSeconds, [countField]: r.count }),
    )
  } catch {
    /* storage unavailable — the record simply lives for this visit */
  }
}

export function recordTimedWin(
  storageKey: string,
  countField: string,
  seconds: number,
): { record: TimedRecord; isBest: boolean } {
  const r = loadTimedRecord(storageKey, countField)
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  const isBest = r.bestSeconds === null || safe < r.bestSeconds
  if (isBest) r.bestSeconds = safe
  r.count += 1
  saveTimedRecord(storageKey, countField, r)
  return { record: r, isBest }
}

/** "41.2 s" under a minute, "1 m 03 s" above — compact and friendly. */
export function formatElapsedTime(seconds: number): string {
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60)
    const s = Math.round(seconds - m * 60)
    return `${m} m ${String(s).padStart(2, '0')} s`
  }
  return `${seconds.toFixed(1)} s`
}
