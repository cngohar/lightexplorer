import type { FilamentMaterialId } from '@/data/filament-materials'

export type MenloProgress = { completed: number[]; sandbox: boolean; unforgiving: boolean }

const KEY = 'le-menlo-campaign'
const RUNS_KEY = 'le-menlo-1879-runs'
const RUN_LIMIT = 100
let unsavedRuns: MenloRunRecord[] | null = null

export const MENLO_RUN_LABELS = {
  completed: 'Simulated · Completed', failed: 'Simulated · Failed',
  recorded: 'Historical reading', mixed: 'Historical replay · Simulated timing',
} as const
export type MenloRunOutcome = keyof typeof MENLO_RUN_LABELS
export type MenloRunRecord = {
  recordedAt: string
  chapterId: number | null
  specimen?: string
  outcome: MenloRunOutcome
  detail: string
  historical?: string
  sourceIds: string[]
}

export function menloRunTitle(run: MenloRunRecord) {
  const activity = run.chapterId === null ? 'Filament Trials' : `Chapter ${run.chapterId}`
  return run.specimen ? `${activity} · ${run.specimen}` : activity
}

export function loadMenloRuns(): MenloRunRecord[] {
  if (unsavedRuns) return unsavedRuns
  try {
    const value = JSON.parse(window.localStorage.getItem(RUNS_KEY) ?? '[]') as unknown
    if (!Array.isArray(value)) return []
    return value.filter((run): run is MenloRunRecord => Boolean(run && typeof run === 'object' &&
      typeof run.recordedAt === 'string' && run.recordedAt.length <= 40 && Number.isFinite(Date.parse(run.recordedAt)) &&
      (run.chapterId === null || (Number.isInteger(run.chapterId) && run.chapterId >= 1 && run.chapterId <= 6)) &&
      typeof run.outcome === 'string' && Object.hasOwn(MENLO_RUN_LABELS, run.outcome) &&
      typeof run.detail === 'string' && run.detail.length <= 500 && Array.isArray(run.sourceIds) && run.sourceIds.length <= 12 &&
      (run.specimen === undefined || (typeof run.specimen === 'string' && run.specimen.length <= 120)) &&
      (run.historical === undefined || (typeof run.historical === 'string' && run.historical.length <= 500)) &&
      run.sourceIds.every((id: unknown) => typeof id === 'string' && id.length <= 100))).slice(0, RUN_LIMIT)
  } catch {
    return []
  }
}

export function saveMenloRun(record: Omit<MenloRunRecord, 'recordedAt'>) {
  if (typeof window === 'undefined') return
  const entry = { ...record, recordedAt: new Date().toISOString(), detail: record.detail.slice(0, 500),
    specimen: record.specimen?.slice(0, 120), historical: record.historical?.slice(0, 500),
    sourceIds: record.sourceIds.filter((id) => id.length <= 100).slice(0, 12) }
  const runs = [entry, ...loadMenloRuns()].slice(0, RUN_LIMIT)
  try {
    window.localStorage.setItem(RUNS_KEY, JSON.stringify(runs))
    unsavedRuns = null
  } catch {
    unsavedRuns = runs
  }
}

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
export const OCTOBER_THREAD_READING = '18 carbon cells for 13½ hours at about half a candle. Resistance rose from 113 Ω to about 140 Ω in the first half hour. The glass cracked about an hour after more cells were added.'
export const MENLO_ROUGH_AT = 0.85
export const MENLO_DEGAS_AT = 0.95

export function menloPumpStage(level: number, warming: boolean) {
  if (warming) return { target: 1, rate: (1 - MENLO_DEGAS_AT) / 2.6 }
  if (level < MENLO_ROUGH_AT) return { target: MENLO_ROUGH_AT, rate: MENLO_ROUGH_AT / 3.2 }
  return { target: MENLO_DEGAS_AT, rate: (MENLO_DEGAS_AT - MENLO_ROUGH_AT) / 4 }
}
export type OctoberRun = 'idle' | 'baseline' | 'ready' | 'boost' | 'cracked'
