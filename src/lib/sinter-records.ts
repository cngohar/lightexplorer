'use client'

import { formatElapsedTime, loadTimedRecord, recordTimedWin, saveTimedRecord } from './timed-records'

export interface SinterRecord {
  /** Fastest successful fire, in seconds (null = nothing fired yet). */
  bestSeconds: number | null
  /** Total rods fired across all visits. */
  rodsFired: number
}

export interface SinterWinResult {
  record: SinterRecord
  /** True when this fire set or beat the visitor's fastest time. */
  isBest: boolean
}

const KEY = 'le-sinter-record'
const FIELD = 'rodsFired'

export function loadSinterRecord(): SinterRecord {
  const { bestSeconds, count } = loadTimedRecord(KEY, FIELD)
  return { bestSeconds, rodsFired: count }
}

export function saveSinterRecord(r: SinterRecord): void {
  saveTimedRecord(KEY, FIELD, { bestSeconds: r.bestSeconds, count: r.rodsFired })
}

export function recordSinterWin(seconds: number): SinterWinResult {
  const { record, isBest } = recordTimedWin(KEY, FIELD, seconds)
  return { record: { bestSeconds: record.bestSeconds, rodsFired: record.count }, isBest }
}

export const formatSinterTime = formatElapsedTime
