'use client'

import { useSyncExternalStore } from 'react'

export type LabMilestoneId =
  | 'davy-platinum-fusion' | 'davy-steel-contact' | 'davy-copper-edges' | 'davy-lecture-note'
  | 'delarue-steady-glow' | 'demoleyns-patent-glow' | 'geissler-discharge-1858' | 'swan-carbon-1878'
  | 'lindsay-reading-test' | 'lindsay-split-lights' | 'lindsay-ledger-note'
  | 'davy-carbon-arc' | 'davy-vacuum-arc' | 'davy-arc-note'
  | 'copper-leads-1879'
  | 'cotton-thread-1879'
  | 'bamboo-1880'
  | 'drawn-wire-1910'
  | 'dumet-1912'
  | 'pacz-1917'
  | 'tipless-1922'
  | 'inside-frost-1925'
  | 'alumina-1958'
  | 'cfl-paths-1976'
  | 'led-1969'
  | 'led-1989'

export type LabMilestoneMap = Record<string, number>

const STORAGE_KEY = 'le-lab-milestones-v1'
const EMPTY_MAP: LabMilestoneMap = {}

const listeners = new Set<() => void>()
let cached: LabMilestoneMap | null = null

function readMilestones(): LabMilestoneMap {
  if (typeof window === 'undefined') return EMPTY_MAP
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const out: LabMilestoneMap = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

function getSnapshot(): LabMilestoneMap {
  if (typeof window === 'undefined') return EMPTY_MAP
  if (!cached) cached = readMilestones()
  return cached
}

function emit() {
  for (const l of listeners) l()
}

export function recordLabMilestone(id: LabMilestoneId): boolean {
  const current = getSnapshot()
  if (current[id] != null) return false
  const next = { ...current, [id]: Date.now() }
  cached = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* session still retains recorded milestone */
    }
  }
  emit()
  return true
}

export function useLabMilestones(): LabMilestoneMap {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot,
    () => EMPTY_MAP,
  )
}
