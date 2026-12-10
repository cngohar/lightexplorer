import { CELL_BANKS, PRESSURE, THERMAL } from '@/data/delarue-era'
import type { Reading } from './delarue-simulation'

const KEY = 'le-delarue-1840-trial-v1'
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
export function readTrial(storage?: StorageLike): Reading | null {
  try {
    const r = JSON.parse((storage ?? window.localStorage).getItem(KEY) ?? 'null')
    if (r && CELL_BANKS.includes(r.cells) && (r.wire === 'straight' || r.wire === 'helix') &&
      (r.vessel === 'grove' || r.vessel === 'legend') && Number.isFinite(r.kelvin) &&
      r.kelvin >= THERMAL.qualifying && r.kelvin < THERMAL.melt && Number.isFinite(r.mmHg) &&
      r.mmHg >= PRESSURE.piston && r.mmHg <= PRESSURE.air && (r.vessel !== 'grove' || r.mmHg === PRESSURE.air)) return r
  } catch { /* Server rendering, unavailable storage or a malformed entry. */ }
  return null
}
export function writeTrial(reading: Reading, storage?: StorageLike) {
  try { (storage ?? window.localStorage).setItem(KEY, JSON.stringify(reading)) } catch { /* The live reading remains in the ledger. */ }
}
