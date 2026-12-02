'use client'

import { formatElapsedTime, loadTimedRecord, recordTimedWin, saveTimedRecord } from './timed-records'

export interface WindingRecord {
  /** Fastest successful wind, in seconds (null = nothing wound yet). */
  bestSeconds: number | null
  /** Total coils wound across all visits. */
  coilsWound: number
}

export interface WindingWinResult {
  record: WindingRecord
  /** True when this wind set or beat the visitor's fastest time. */
  isBest: boolean
}

const KEY = 'le-winding-record'
const FIELD = 'coilsWound'

export function loadWindingRecord(): WindingRecord {
  const { bestSeconds, count } = loadTimedRecord(KEY, FIELD)
  return { bestSeconds, coilsWound: count }
}

export function saveWindingRecord(r: WindingRecord): void {
  saveTimedRecord(KEY, FIELD, { bestSeconds: r.bestSeconds, count: r.coilsWound })
}

export function recordWindingWin(seconds: number): WindingWinResult {
  const { record, isBest } = recordTimedWin(KEY, FIELD, seconds)
  return { record: { bestSeconds: record.bestSeconds, coilsWound: record.count }, isBest }
}

export const formatWindingTime = formatElapsedTime
