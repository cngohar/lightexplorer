import { BATTERIES, CELL_BANKS, GLOBE, POWDERS, THERMAL } from '@/data/demoleyns-era'
import type { Reading } from './demoleyns-simulation'

const KEY = 'le-demoleyns-1841-trial-v1'
type RecordStorage = Pick<Storage, 'getItem' | 'setItem'>
export function readPatentReading(storage?: RecordStorage): Reading | null {
  try {
    const r = JSON.parse((storage ?? window.localStorage).getItem(KEY) ?? 'null')
    if (r && Object.hasOwn(BATTERIES, r.battery) && Object.hasOwn(POWDERS, r.powder) &&
      CELL_BANKS.includes(r.cells) && Number.isFinite(r.kelvin) && r.kelvin >= THERMAL.qualifying && r.kelvin < THERMAL.melt &&
      Number.isFinite(r.mmHg) && r.mmHg >= GLOBE.floor && r.mmHg <= GLOBE.air &&
      Number.isFinite(r.soot) && r.soot >= 0 && r.soot < GLOBE.blackout) return r
  } catch { /* A visit can start without browser storage. */ }
  return null
}
export function savePatentReading(reading: Reading, storage?: RecordStorage) {
  try { (storage ?? window.localStorage).setItem(KEY, JSON.stringify(reading)) } catch { /* Retain the live reading. */ }
}
