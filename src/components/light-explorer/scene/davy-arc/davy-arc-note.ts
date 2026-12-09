import { ARC_PRESETS, type Atmosphere } from '@/data/davy-arc-era'
import type { ArcObservations, ArcReading } from './davy-arc-simulation'

type NoteStorage = Pick<Storage, 'getItem' | 'setItem'>
const NOTE_KEY = 'le-davy-1808-observation'
const fields: (keyof ArcReading)[] = ['gapIn', 'amps', 'volts', 'plasmaK', 'tipK', 'lumens', 'wear']

export function readArcNote(storage?: NoteStorage): ArcObservations {
  const note: ArcObservations = {}
  try {
    const stored = JSON.parse((storage ?? window.localStorage).getItem(NOTE_KEY) ?? 'null')
    for (const mode of Object.keys(ARC_PRESETS) as Atmosphere[]) {
      const entry = stored?.[mode]
      if (entry && fields.every((key) => Number.isFinite(entry[key]) && entry[key] >= 0)) note[mode] = entry
    }
  } catch { /* unavailable storage or older, unreadable note */ }
  return note
}
export function saveArcNote(observations: ArcObservations, previous: ArcObservations, storage?: NoteStorage): ArcObservations {
  const note = { ...previous, ...readArcNote(storage), ...observations }
  try { (storage ?? window.localStorage).setItem(NOTE_KEY, JSON.stringify(note)) } catch { /* retain this visit's note */ }
  return note
}
