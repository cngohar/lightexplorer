import type { DavyEpilogueScript, DavyObservationItem } from '@/data/davy-bookends'
import type { UnlockedMap } from '@/lib/achievements'
import type { LabMilestoneMap } from '@/lib/lab-milestones'

export interface EvaluatedObservation extends DavyObservationItem {
  recorded: boolean
}

function defaultStorage(): Pick<Storage, 'getItem' | 'setItem'> | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function prologueSeen(
  storageKey: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = defaultStorage(),
): boolean {
  if (!storage) return false
  try {
    return storage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

export function markPrologueSeen(
  storageKey: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = defaultStorage(),
): void {
  if (!storage) return
  try {
    storage.setItem(storageKey, '1')
  } catch {
    /* ignore storage quota/privacy failures */
  }
}

export function shouldPromptEpilogueOnBack(fused: boolean, shownThisVisit: boolean): boolean {
  return fused && !shownThisVisit
}

export function shouldOpenEpilogueOnExit(wasLeft: boolean, nextLeft: boolean, shownThisVisit: boolean): boolean {
  return !wasLeft && nextLeft && !shownThisVisit
}

export function evaluateObservations(
  epilogue: DavyEpilogueScript,
  unlocked: UnlockedMap,
  milestones: LabMilestoneMap,
): EvaluatedObservation[] {
  return epilogue.observations.map((item) => ({
    ...item,
    recorded:
      item.source === 'achievement'
        ? Boolean(unlocked[item.id]) || (item.milestoneId ? Boolean(milestones[item.milestoneId]) : false)
        : Boolean(item.milestoneId ? milestones[item.milestoneId] : false),
  }))
}
