import { BURNERS } from '@/data/lindsay-era'
import type { Branches, Observations } from './lindsay-simulation'

type NoteStorage = Pick<Storage, 'getItem' | 'setItem'>
export const BRANCHES: readonly Branches[] = [1, 2, 3]
const key = (n: Branches) => 'le-lindsay-1835-reading-' + n

export function readLindsayNote(storage?: NoteStorage): Observations {
  const note: Observations = {}
  for (const n of BRANCHES) {
    try {
      const entry = JSON.parse((storage ?? window.localStorage).getItem(key(n)) ?? 'null')
      if (entry && Object.hasOwn(BURNERS, entry.burner) && entry.branches === n && typeof entry.glass === 'boolean'
        && Number.isFinite(entry.lux) && entry.lux > 0 && Number.isFinite(entry.kelvin) && entry.kelvin > 0) note[n] = entry
    } catch { /* Another entry or the current visit can still be read. */ }
  }
  return note
}

export function saveLindsayNote(observations: Observations, previous: Observations, storage?: NoteStorage): Observations {
  const note = { ...previous, ...readLindsayNote(storage), ...observations }
  for (const n of BRANCHES) {
    if (!observations[n]) continue
    try { (storage ?? window.localStorage).setItem(key(n), JSON.stringify(observations[n])) } catch { /* keep the session copy */ }
  }
  return note
}
