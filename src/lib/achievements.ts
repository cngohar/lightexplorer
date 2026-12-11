'use client'

/**
 * Achievements — the laboratory cabinet's "career" layer: a small set of
 * discoveries across the timeline (first light, the brittle sample,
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

export type AchievementEra = '1802' | '1808' | '1835' | '1840' | '1841' | '1858' | '1878' | '1879' | '1904' | '1913' | '1936' | '1938' | '1959' | '1962' | '1980' | '2000' | 'timeline'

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
  { id: 'davy-platinum-fusion', era: '1802', title: 'White heat and fusion', detail: 'Repeated Davy’s observation of a thin platinum slip becoming white-hot and fusing.', hint: 'Fill and link the four troughs, place the platinum slip, fasten both clamps and close the contact.' },
  { id: 'charcoal-spark-observed', era: '1802', title: 'The charcoal contact', detail: 'Saw a white contact spark followed by red embers.', hint: 'Bring two charcoal contacts together on the charged circuit.' },
  { id: 'davy-carbon-arc-1808', era: '1808', title: 'An ascending arch', detail: 'Sustained a four-inch charcoal arc in open air.', hint: 'Strike the points together, then withdraw them to four inches and hold the gap.' },
  { id: 'lindsay-reading-1835', era: '1835', title: 'A book at a foot and a half', detail: 'Sustained a readable page at Lindsay’s reported distance of 18 inches.', hint: 'Hold a steady light on the book at the 18-inch mark.' },
  { id: 'lindsay-split-lights', era: '1835', title: 'Two or three lights', detail: 'Read at 18 inches with both two and three branches on the model battery.', hint: 'Take a steady reading with each split-light setting.' },
  { id: 'lindsay-ledger-note', era: '1835', title: 'A Dundee ledger entry', detail: 'Filed a measured reading beside Lindsay’s letter.', hint: 'Carry a reading from the rail to the ledger desk.' },
  { id: 'delarue-steady-glow', era: '1840', title: 'Ten seconds at white heat', detail: 'Recorded a simulated platinum trial above 1800 K for ten seconds.', hint: 'Compare bridge bars, wire geometry and pressure on the Bunhill Row bench.' },
  { id: 'delarue-theatre-arc', era: '1840', title: 'The spacious theatre', detail: 'Relit Hemming’s charcoal points with the Marylebone gasoliers extinguished.', hint: 'Follow the two timed observations at Edwards Street.' },
  { id: 'swan-carbon-1878', era: '1878', title: 'Twenty lights on Westgate Road', detail: 'Sustained the carbon-rod demonstration and lit the hall with outgassed thread burners.', hint: 'Send both burners through the Rock Ferry workshop, then work the lecture bench and hall switchboard.' },
  { id: 'geissler-discharge-1858', era: '1858', title: 'Two lights in one tube', detail: 'Sustained a sub-one-Torr striated glow, recorded two capillary spectra and observed magnetic deflection in Bonn.', hint: 'Prepare two gas fills in Geissler’s workshop and use Plücker’s prism and magnet.' },
  { id: 'demoleyns-patent-glow', era: '1841', title: 'A bridge of glowing charcoal', detail: 'Sustained a simulated carbon bridge at or above 1800 K for ten seconds.', hint: 'Try a trickle of powder between the platinum spirals in the pumped globe.' },
  { id: 'regulator-calibration', era: '1879', title: 'The adjustable contact', detail: 'Sustained the simulated current-wire regulator through repeated shunt cycles.', hint: 'Adjust contact i and run the current-heated wire on eight cells.' },
  { id: 'regulator-comparison', era: '1879', title: 'Two ways to trip the shunt', detail: 'Filed matched observations of the wire and diaphragm regulators.', hint: 'Compare both regulators under the same load and file the results at the ledger.' },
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
  {
    id: 'shift-1962',
    era: '1962',
    title: 'Built for the arc',
    detail: 'You assembled and lit a Multi-Vapor or Lucalox lamp at Nela Park.',
    hint: 'Finish a guided arc-lamp build at the engineering shop.',
  },
  {
    id: 'tour-1962',
    era: '1962',
    title: 'From Multi-Vapor to Lucalox',
    detail: 'You followed the Nela Park tour to its last stop.',
    hint: 'Take the guided tour through the HID campus.',
  },
  {
    id: 'shift-1980',
    era: '1980',
    title: 'The SL-18 on test',
    detail: 'You assembled and tested the Philips SL-18 at Terneuzen.',
    hint: 'Finish the guided SL-18 build at Terneuzen.',
  },
  {
    id: 'tour-1980',
    era: '1980',
    title: 'The compact fluorescent era',
    detail: 'You followed the Terneuzen tour to its last stop.',
    hint: 'Take the guided tour through the SL-18 works.',
  },
  // ── 2000 · LED General Lighting (1962–2013) ──────────────────
  {
    id: 'campaign-2000',
    era: '2000',
    title: 'From indicator to replacement',
    detail: 'You completed all six LED General Lighting chapters from 1962 red indicators to the 2013 L Prize test follow-up.',
    hint: 'Finish all six chapters in the LED General Lighting campaign.',
  },
  {
    id: 'photometry-2000',
    era: '2000',
    title: 'Entry vs production',
    detail: 'You logged both the 2011 L Prize tested entry and the 2012 Philips retail lamp into the Notebook.',
    hint: 'Log both the 2011 entry and 2012 production records at the Photometric Test Bay.',
  },
  {
    id: 'tour-2000',
    era: '2000',
    title: 'The solid-state tour',
    detail: 'You followed the LED General Lighting tour to its last stop.',
    hint: 'Take the guided tour across the LED research and verification campus.',
  },
  // ── Across the timeline ──────────────────────────────────────
  {
    id: 'traveled-light',
    era: 'timeline',
    title: 'The whole timeline',
    detail: 'Every laboratory on the timeline visited.',
    hint: 'Enter every playable laboratory from the gateway.',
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
  '1802': 'Royal Institution · 1802',
  '1808': 'Royal Institution · 1808–10',
  '1835': 'Dundee · 1835',
  '1840': 'London · 1836–40',
  '1878': 'Swan · 1878–80',
  '1858': 'Bonn · 1858',
  '1841': 'Cheltenham · 1841',
  '1879': 'Menlo Park · 1879',
  '1904': 'Budapest · 1904',
  '1913': 'Schenectady · 1913',
  '1936': 'Lamp Engineering Works · 1936',
  '1938': 'Nela Park · 1938',
  '1959': 'Nela Park · 1959',
  '1962': 'Nela Park · 1962',
  '1980': 'Terneuzen · 1980',
  '2000': 'Anan & DOE · 1962–2013',
  timeline: 'Across the timeline',
}

export function achievementEraLabel(era: AchievementEra): string {
  return ERA_LABEL[era]
}

// ── Persistence + reactive snapshot ───────────────────────────

const LEGACY_KEY = 'le-achievements'
const ENTRY_PREFIX = `${LEGACY_KEY}:`

// Visit entries contribute to the timeline achievement without appearing in the cabinet.
const VISIT_FOR_VIEW: Record<string, string> = {
  'davy-1802': 'visit-davy-1802',
  'davy-1808': 'visit-davy-1808',
  'lindsay-1835': 'visit-lindsay-1835',
  'delarue-1840': 'visit-delarue-1840',
  'geissler-1850s': 'visit-geissler-1858',
  'copper-leads-1879': 'visit-copper-leads-1879',
  'cotton-thread-1879': 'visit-cotton-thread-1879',
  'swan-1878': 'visit-swan-1878',
  'demoleyns-1841': 'visit-demoleyns-1841',
  lab: 'visit-1879',
  tungsten: 'visit-1904',
  langmuir: 'visit-1913',
  'incandescent-era': 'visit-1936',
  fluorescent: 'visit-1938',
  halogen: 'visit-1959',
  hid: 'visit-1962',
  cfl: 'visit-1980',
  led: 'visit-2000',
}
const VISIT_IDS = Object.values(VISIT_FOR_VIEW)
const UNLOCK_IDS = [...ACHIEVEMENTS.map(({ id }) => id), ...VISIT_IDS]

/** id → epoch ms of the unlock moment. */
export type UnlockedMap = Record<string, number>

function isUnlockTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 8.64e15
}

function loadLegacyUnlocked(storage: Storage): Partial<UnlockedMap> {
  try {
    return JSON.parse(storage.getItem(LEGACY_KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

function loadUnlocked(): UnlockedMap {
  const unlocked: UnlockedMap = {}
  try {
    const storage = window.localStorage
    const legacy = loadLegacyUnlocked(storage)
    for (const id of UNLOCK_IDS) {
      const saved = Number(storage.getItem(`${ENTRY_PREFIX}${id}`))
      const previous = legacy[id]
      if (isUnlockTime(previous)) unlocked[id] = previous
      if (isUnlockTime(saved)) unlocked[id] = Math.min(unlocked[id] ?? saved, saved)
    }
  } catch {
    /* storage unavailable */
  }
  return unlocked
}

let snapshot: UnlockedMap = typeof window === 'undefined' ? {} : loadUnlocked()
const listeners = new Set<() => void>()

/** Toast queue — drained by the AchievementToasts director. */
const pendingToasts: string[] = []

function emit(): void {
  for (const l of listeners) l()
}

function recordUnlock(id: string, toast = false): boolean {
  if (snapshot[id]) return false
  let unlockedAt = Date.now()
  let newlyUnlocked = true
  try {
    const storage = window.localStorage
    // Separate keys keep simultaneous discoveries in different tabs from overwriting each other.
    const key = `${ENTRY_PREFIX}${id}`
    const saved = Number(storage.getItem(key))
    if (isUnlockTime(saved)) {
      unlockedAt = saved
      newlyUnlocked = false
    } else {
      storage.setItem(key, String(unlockedAt))
    }
  } catch {
    /* storage unavailable — unlocks live for this visit only */
  }
  snapshot = { ...snapshot, [id]: unlockedAt }
  if (toast && newlyUnlocked) pendingToasts.push(id)
  emit()
  return newlyUnlocked
}

/**
 * Unlock an achievement. Returns true only the FIRST time (callers can
 * safely fire it on every qualifying frame — the map dedupes).
 */
export function unlockAchievement(id: string): boolean {
  return !snapshot[id] && ACHIEVEMENTS.some((a) => a.id === id) && recordUnlock(id, true)
}

function allErasVisited() {
  return VISIT_IDS.every((visit) => snapshot[visit] != null)
}

/** Record a laboratory visit; returns true once all playable eras are visited. */
export function recordEraVisit(view: string): boolean {
  const id = VISIT_FOR_VIEW[view]
  if (typeof id !== 'string') return false
  recordUnlock(id)
  return allErasVisited()
}

/** True when the id is already unlocked (used by the director for derived unlocks). */
export function isAchievementUnlocked(id: string): boolean {
  return snapshot[id] != null
}

function syncUnlocked(event: StorageEvent) {
  const { key, newValue, storageArea } = event
  if (key !== null && key !== LEGACY_KEY && !key.startsWith(ENTRY_PREFIX)) return
  if (storageArea !== window.localStorage) return
  const saved = loadUnlocked()
  snapshot = newValue === null ? saved : { ...snapshot, ...saved }
  if (allErasVisited() && !snapshot['traveled-light']) unlockAchievement('traveled-light')
  else emit()
}

function subscribeAchievements(cb: () => void): () => void {
  listeners.add(cb)
  if (listeners.size === 1) window.addEventListener('storage', syncUnlocked)
  return () => {
    listeners.delete(cb)
    if (listeners.size === 0) window.removeEventListener('storage', syncUnlocked)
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
