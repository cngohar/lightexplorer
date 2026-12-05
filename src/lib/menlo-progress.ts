import type { FilamentMaterialId } from '@/data/filament-materials'

export type MenloProgress = { completed: number[]; sandbox: boolean; unforgiving: boolean }

const KEY = 'le-menlo-campaign'

export function loadMenloProgress(): MenloProgress {
  const defaults = { completed: [], sandbox: false, unforgiving: false }
  try {
    const data = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<MenloProgress> | null
    if (!data) return defaults
    const completed = Array.isArray(data.completed)
      ? [...new Set(data.completed.filter((id) => Number.isInteger(id) && id >= 1 && id <= 6))]
      : []
    return { completed, sandbox: data.sandbox === true, unforgiving: data.unforgiving === true }
  } catch {
    return defaults
  }
}

export function saveMenloProgress(progress: MenloProgress) {
  try { window.localStorage.setItem(KEY, JSON.stringify(progress)) } catch { /* current visit still holds progress */ }
}

export function menloChapterUnlocked(progress: MenloProgress, chapter: number) {
  return progress.sandbox || Array.from({ length: chapter - 1 }, (_, i) => i + 1).every((id) => progress.completed.includes(id))
}

export function menloMaterialLock(progress: MenloProgress, material: FilamentMaterialId | 'bamboo-splint' | 'bristol-cardboard') {
  if ((material === 'bristol-board' || material === 'bristol-cardboard') && !menloChapterUnlocked(progress, 6)) {
    return 'December 1879 · Unlocks after the October test'
  }
  if (progress.sandbox || (menloChapterUnlocked(progress, 6) && progress.completed.includes(6))) return ''
  if (material === 'carbon-bamboo' || material === 'bamboo-splint') return '19 July 1880 · Unlocks after the 1879 campaign'
  if (material === 'tungsten') return '1904+ · Later era preview, unlocks after the 1879 campaign'
  return ''
}

export const OCTOBER_BASELINE = 85
export const OCTOBER_BOOST = 135
export const MENLO_ROUGH_AT = 0.85
export const MENLO_DEGAS_AT = 0.95

export function menloPumpStage(level: number, warming: boolean) {
  if (warming) return { target: 1, rate: (1 - MENLO_DEGAS_AT) / 2.6 }
  if (level < MENLO_ROUGH_AT) return { target: MENLO_ROUGH_AT, rate: MENLO_ROUGH_AT / 3.2 }
  return { target: MENLO_DEGAS_AT, rate: (MENLO_DEGAS_AT - MENLO_ROUGH_AT) / 4 }
}
export type OctoberRun = 'idle' | 'baseline' | 'ready' | 'boost' | 'cracked'
