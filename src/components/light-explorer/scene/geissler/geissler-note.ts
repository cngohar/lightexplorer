import { CELL_COUNTS, GAS_IDS, PRESSURE } from '@/data/geissler-era'
import { emptyNotebook, type Notebook, type Reading } from './geissler-simulation'

const KEY = 'le-geissler-notebook-v1'
function isReading(value: unknown): value is Reading {
  if (!value || typeof value !== 'object') return false
  const r = value as Partial<Reading>
  return GAS_IDS.some(g => g === r.gas) && CELL_COUNTS.some(c => c === r.cells)
    && typeof r.mmHg === 'number' && r.mmHg >= PRESSURE.floor && r.mmHg <= PRESSURE.striated
}
export function parseNotebook(raw: string | null): Notebook {
  const book = emptyNotebook()
  if (!raw) return book
  try {
    const value = JSON.parse(raw)
    if (isReading(value?.glow) && value.glow.mmHg >= PRESSURE.deep && value.glow.mmHg < 1) book.glow = value.glow
    if (isReading(value?.magnetic) && ['north', 'south'].includes(value.magnetic.pole)) book.magnetic = value.magnetic
    if (Array.isArray(value?.spectra)) for (const r of value.spectra) {
      if (isReading(r) && !book.spectra.some(previous => previous.gas === r.gas)) book.spectra.push(r)
    }
  } catch { /* Retain a blank notebook for unreadable records. */ }
  return book
}
export function readNotebook(): Notebook {
  try { return parseNotebook(window.localStorage.getItem(KEY)) } catch { return emptyNotebook() }
}
export function saveNotebook(book: Notebook) {
  try { window.localStorage.setItem(KEY, JSON.stringify(book)) } catch { /* The current visit retains its readings. */ }
}
