'use client'

/**
 * Achievements — the laboratory cabinet's "career" layer: a small set of
 * discoveries across the three eras (first light, the brittle sample,
 * the 1913 recipe…) plus a few timeline-spanning charms.
 *
 * Same architecture decision as sinter-records / filament-trials: the
 * unlock map lives OUTSIDE the zustand store on purpose — it is written
 * at rare moment-of-discovery instants, never per frame, and both the
 * cabinet card and the unlock toast subscribe through
 * useSyncExternalStore instead of paying store traffic. Every storage
 * access is guarded (private mode, quota, SSR-adjacent edge cases).
 */

import { useSyncExternalStore } from 'react'

export type AchievementEra = '1879' | '1904' | '1913' | '1936' | '1938' | '1959' | 'timeline'

export interface Achievement {
  id: string
  era: AchievementEra
  title: string
  /** Shown once unlocked — the story of how it was earned. */
  detail: string
  /** Shown while locked — a nudge, never the full answer. */
  hint: string
}

/** Cabinet order: the three laboratories in timeline order, then cross-era charms. */
export const ACHIEVEMENTS: Achievement[] = [
  // ── Menlo Park · 1879 ────────────────────────────────────────
  {
    id: 'first-light',
    era: '1879',
    title: 'Let there be light',
    detail: 'You threw the brass knife switch and lit the filament.',
    hint: 'The switch on the bench is waiting.',
  },
  {
    id: 'overload',
    era: '1879',
    title: 'Learned by failure',
    detail: 'You pushed the lamp beyond its simulated operating range until the filament failed.',
    hint: 'Try a setting above the 130 V model threshold…',
  },
  {
    id: 'sealed',
    era: '1879',
    title: 'The vacuum holds',
    detail: 'Pumped the bulb, sealed the tip, and the lamp burned steady.',
    hint: 'Run the reconstructed pump to full evacuation first.',
  },
  {
    id: 'shift-1879',
    era: '1879',
    title: 'First light at Menlo Park',
    detail: 'You built, evacuated, sealed, and lit the December demonstration lamp.',
    hint: 'Finish the 1879 guided lamp job.',
  },
  {
    id: 'trials-record',
    era: '1879',
    title: 'Trials champion',
    detail: 'A new longest burn in the Great Filament Trials.',
    hint: 'Bake, mount and test candidates on the trials bench.',
  },
  {
    id: 'tour-1879',
    era: '1879',
    title: 'The demonstration walk',
    detail: 'You followed Edison’s guided tour to its last stop.',
    hint: 'The map button starts a guided tour.',
  },
  // ── Budapest · 1904 ──────────────────────────────────────────
  {
    id: 'brittle',
    era: '1904',
    title: 'The brittle truth',
    detail: 'The early tungsten sample snapped exactly as Just and Hanaman feared.',
    hint: 'The test bench keeps a fragile sample.',
  },
  {
    id: 'sinter-won',
    era: '1904',
    title: 'Pastille master',
    detail: 'You fired a pastille rod all the way to a working filament.',
    hint: 'The furnace challenge waits on the bottom bar.',
  },
  {
    id: 'drawn-wire',
    era: '1904',
    title: 'Drawn to wire',
    detail: 'The 1910 corner walked from sintered bar to drawn ductile filament.',
    hint: 'A corner display foreshadows the next chapter.',
  },
  {
    id: 'tour-1904',
    era: '1904',
    title: 'The OSRAM story',
    detail: 'You followed the workshop tour to the trademark’s legacy.',
    hint: 'The map button starts the OSRAM tour.',
  },
  // ── Schenectady · 1913 ───────────────────────────────────────
  {
    id: 'nitrogen',
    era: '1913',
    title: 'Why not fill it?',
    detail: 'The bulb reached full pressure — the heresy that worked.',
    hint: 'The Gas panel’s fill valve is patient.',
  },
  {
    id: 'read-glass',
    era: '1913',
    title: 'Read the glass',
    detail: 'You watched an evacuated bulb blacken itself toward darkness.',
    hint: 'Pump the nitrogen out and burn hard.',
  },
  {
    id: 'gas-recipe-win',
    era: '1913',
    title: 'The 1913 recipe',
    detail: 'A 100-hour burn survived with the recipe Langmuir actually used.',
    hint: 'Coil the filament, let nitrogen in, then run the burn.',
  },
  {
    id: 'coil-wound',
    era: '1913',
    title: 'An even pitch',
    detail: 'You wound a whole coil without snapping the wire — the geometry that let 1913 filaments run hot and live.',
    hint: 'The winding bench hides a patient challenge.',
  },
  {
    id: 'tour-1913',
    era: '1913',
    title: 'The man who filled the bulb',
    detail: 'You followed Langmuir’s guided tour to its last stop.',
    hint: 'The map button starts the guided tour.',
  },
  {
    id: 'shift-1936',
    era: '1936',
    title: 'Two turns of the mandrel',
    detail: 'You built and lit the coiled-coil lamp at the works.',
    hint: 'Finish the 1936 guided lamp job.',
  },
  {
    id: 'photometry-1936',
    era: '1936',
    title: 'The photometry record',
    detail: 'You recorded both filaments at the same voltage and gas fill.',
    hint: 'Record both coils in the Free Lab comparison.',
  },
  {
    id: 'tour-1936',
    era: '1936',
    title: 'A coil inside a coil',
    detail: 'You followed the coiled-coil lamp tour to its last stop.',
    hint: 'Take the guided tour in the 1936 Free Lab.',
  },
  {
    id: 'shift-1938',
    era: '1938',
    title: 'The discharge strikes',
    detail: 'You coated, assembled and lit a fluorescent tube at Nela Park.',
    hint: 'Finish the 1938 guided lamp job.',
  },
  {
    id: 'photometry-1938',
    era: '1938',
    title: 'Two phosphors, one wattage',
    detail: 'You recorded the period readings for the white and green 15-watt tubes.',
    hint: 'Start and record both tubes in the Free Lab.',
  },
  {
    id: 'tour-1938',
    era: '1938',
    title: 'From ultraviolet to visible light',
    detail: 'You followed the fluorescent tour to its last stop.',
    hint: 'Take the guided tour in the 1938 Free Lab.',
  },
  // ── 1959 · GE Quartzline (Nela Park) ─────────────────────────
  {
    id: 'shift-1959',
    era: '1959',
    title: 'Dosed in fused quartz',
    detail: 'You wound, dosed and lit a 500T3Q/CL Quartzline lamp at Nela Park.',
    hint: 'Finish the 1959 guided lamp job.',
  },
  {
    id: 'comparison-1959',
    era: '1959',
    title: 'Why the wall stays clear',
    detail: 'You compared inert argon against the iodine regenerative fill at 500 W.',
    hint: 'Energize both fills in the 1959 Free Lab.',
  },
  {
    id: 'tour-1959',
    era: '1959',
    title: 'The tungsten-iodine cycle',
    detail: 'You followed the Quartzline tour to its last stop.',
    hint: 'Take the guided tour in the 1959 Free Lab.',
  },
  // ── Across the timeline ──────────────────────────────────────
  {
    id: 'traveled-light',
    era: 'timeline',
    title: 'The whole timeline',
    detail: 'Every laboratory on the timeline visited.',
    hint: 'Enter all six playable laboratories from the gateway.',
  },
  {
    id: 'night-watch',
    era: 'timeline',
    title: 'Night watch',
    detail: 'You saw a laboratory after dark.',
    hint: 'Every HUD hides a moon.',
  },
  {
    id: 'osram-cheers',
    era: 'timeline',
    title: 'The hidden wordmark',
    detail: 'The painted wall sign answered a visitor who insisted.',
    hint: 'The letters above the Budapest test bench want attention.',
  },
]

const ERA_LABEL: Record<AchievementEra, string> = {
  '1879': 'Menlo Park · 1879',
  '1904': 'Budapest · 1904',
  '1913': 'Schenectady · 1913',
  '1936': 'Lamp Engineering Works · 1936',
  '1938': 'Nela Park · 1938',
  '1959': 'Nela Park · 1959',
  timeline: 'Across the timeline',
}

export function achievementEraLabel(era: AchievementEra): string {
  return ERA_LABEL[era]
}

// ── Persistence + reactive snapshot ───────────────────────────

const KEY = 'le-achievements'

/** id → epoch ms of the unlock moment. */
export type UnlockedMap = Record<string, number>

function loadUnlocked(): UnlockedMap {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Partial<UnlockedMap>
    const out: UnlockedMap = {}
    for (const a of ACHIEVEMENTS) {
      const t = parsed[a.id]
      if (typeof t === 'number' && Number.isFinite(t) && t > 0) out[a.id] = t
    }
    // hidden visit entries travel with the same record
    for (const id of Object.values(VISIT_FOR_VIEW)) {
      const t = parsed[id]
      if (typeof t === 'number' && Number.isFinite(t) && t > 0) out[id] = t
    }
    return out
  } catch {
    return {}
  }
}

function persistUnlocked(map: UnlockedMap): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(map))
  } catch {
    /* storage unavailable — unlocks live for this visit only */
  }
}

let snapshot: UnlockedMap = {}
/** SSR-safe boot: the module is only read from client components. */
if (typeof window !== 'undefined') snapshot = loadUnlocked()

const listeners = new Set<() => void>()

/** Toast queue — drained by the AchievementToasts director. */
const pendingToasts: string[] = []

function emit(): void {
  for (const l of listeners) l()
}

/**
 * Unlock an achievement. Returns true only the FIRST time (callers can
 * safely fire it on every qualifying frame — the map dedupes).
 */
export function unlockAchievement(id: string): boolean {
  if (snapshot[id]) return false
  if (!ACHIEVEMENTS.some((a) => a.id === id)) return false
  snapshot = { ...snapshot, [id]: Date.now() }
  persistUnlocked(snapshot)
  pendingToasts.push(id)
  emit()
  return true
}

// Era-visit tracking — hidden map entries (never rendered in the
// cabinet) that persist with the rest of the record; when all five
// playable laboratories have been visited the director awards 'traveled-light'.
const VISIT_FOR_VIEW: Record<string, string> = {
  lab: 'visit-1879',
  tungsten: 'visit-1904',
  langmuir: 'visit-1913',
  'incandescent-era': 'visit-1936',
  fluorescent: 'visit-1938',
  halogen: 'visit-1959',
}

/** Record a laboratory visit; returns true once all playable eras are visited. */
export function recordEraVisit(view: string): boolean {
  const id = VISIT_FOR_VIEW[view]
  if (!id) return false
  if (!snapshot[id]) {
    snapshot = { ...snapshot, [id]: Date.now() }
    persistUnlocked(snapshot)
    emit() // cabinet count could theoretically include these later
  }
  return Object.values(VISIT_FOR_VIEW).every((v) => snapshot[v] != null)
}

/** True when the id is already unlocked (used by the director for derived unlocks). */
export function isAchievementUnlocked(id: string): boolean {
  return snapshot[id] != null
}

function subscribeAchievements(cb: () => void): () => void {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getAchievementsSnapshot(): UnlockedMap {
  return snapshot
}

/** Reactive unlocked map for the cabinet card + toast director. */
export function useUnlockedAchievements(): UnlockedMap {
  return useSyncExternalStore(subscribeAchievements, getAchievementsSnapshot, getAchievementsSnapshot)
}

/** Take everything unlocked since the last drain (unlock → toast moment). */
export function drainPendingAchievementToasts(): string[] {
  return pendingToasts.splice(0)
}

/** "May 12" style compact date for the cabinet's unlocked stamp. */
export function formatUnlockDate(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}
