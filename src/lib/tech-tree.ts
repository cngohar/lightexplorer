import { TECH_NODES, TECH_NODE_MAP, type TechNode, type TechNodeId } from '@/data/tech-tree'
import type { UnlockedMap } from './achievements'
import type { LabMilestoneMap } from './lab-milestones'
import type { EraId } from './store/types'

export type TechNodeStatus = 'locked' | 'available' | 'researched' | 'not-built'
export type GatewayViewMode = 'tree' | 'carousel'

export interface TechTreePreferences {
  freeRoam: boolean
  gatewayView: GatewayViewMode
}

const PREFS_KEY = 'le-tech-tree-v1'
const LED_TARGET_CHAPTER_KEY = 'le-led-target-chapter'

export const DEFAULT_TECH_TREE_PREFS: TechTreePreferences = {
  freeRoam: false,
  gatewayView: 'tree',
}

export function readTechTreePrefs(): TechTreePreferences {
  if (typeof window === 'undefined') return DEFAULT_TECH_TREE_PREFS
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return DEFAULT_TECH_TREE_PREFS
    const parsed = JSON.parse(raw) as Partial<TechTreePreferences>
    return {
      freeRoam: Boolean(parsed.freeRoam),
      gatewayView: parsed.gatewayView === 'carousel' ? 'carousel' : 'tree',
    }
  } catch {
    return DEFAULT_TECH_TREE_PREFS
  }
}

// Freeze the pre-Davy entitlement before a new visitor can enter a lab in Free Roam.
export function migrateOriginAccess(storage: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  const key = 'le-davy-campaign-origin-v1'
  const saved = storage.getItem(key)
  if (saved === 'davy-start' && Number(storage.getItem('le-achievements:davy-steady-glow')) > 0) {
    storage.setItem(key, 'menlo-access')
    return true
  }
  if (saved !== null) return saved === 'menlo-access'
  const legacyKeys = [PREFS_KEY, 'le-menlo-campaign', 'le-menlo-1879-runs', 'le-achievements', 'le-lab-milestones-v1',
    'le-achievements:shift-1879', 'le-menlo-briefing-seen',
    ...['1879', '1904', '1913', '1936', '1938', '1959', '1962', '1980', '2000'].map((year) => 'le-achievements:visit-' + year)]
  const legacy = legacyKeys.some((entry) => storage.getItem(entry) !== null)
  storage.setItem(key, legacy ? 'menlo-access' : 'davy-start')
  return legacy
}

export function saveTechTreePrefs(prefs: TechTreePreferences): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    /* private/full storage still keeps session state */
  }
}

export function setPendingLedChapter(chapter: number | undefined): void {
  if (typeof window === 'undefined') return
  try {
    if (chapter == null) window.sessionStorage.removeItem(LED_TARGET_CHAPTER_KEY)
    else window.sessionStorage.setItem(LED_TARGET_CHAPTER_KEY, String(chapter))
  } catch {
    /* ignore storage failures */
  }
}

export function consumePendingLedChapter(): number | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(LED_TARGET_CHAPTER_KEY)
    window.sessionStorage.removeItem(LED_TARGET_CHAPTER_KEY)
    if (!raw) return null
    const parsed = Number.parseInt(raw, 10)
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= 6 ? parsed : null
  } catch {
    return null
  }
}

export function isNodeResearched(
  node: TechNode,
  unlockedAchievements: UnlockedMap,
  ledCompletedChapters: readonly number[],
  labMilestones: LabMilestoneMap = {},
): boolean {
  if (node.buildState === 'not-built') return false
  if (node.researchAchievements?.some((id) => unlockedAchievements[id] != null)) {
    return true
  }
  if (node.researchLabMilestones?.some((id) => labMilestones[id] != null)) {
    return true
  }
  if (node.researchLedChapters && node.researchLedChapters.length > 0) {
    return node.researchLedChapters.every((ch) => ledCompletedChapters.includes(ch))
  }
  return false
}

function collectGatingAncestors(target: TechNode, seen = new Set<TechNodeId>(), requireSideStudy = target.optionalResearch): TechNodeId[] {
  const gates: TechNodeId[] = []
  for (const parentId of target.prerequisites) {
    if (seen.has(parentId)) continue
    seen.add(parentId)
    const parent = TECH_NODE_MAP[parentId]
    if (!parent) continue
    if (parent.buildState === 'not-built' || (parent.optionalResearch && !requireSideStudy)) {
      gates.push(...collectGatingAncestors(parent, seen, false))
      continue
    }
    const sameEra = parent.eraId !== null && parent.eraId === target.eraId
    const sequentialLed =
      target.ledChapter != null &&
      parent.ledChapter != null &&
      parent.ledChapter < target.ledChapter
    if (!sameEra || sequentialLed) {
      gates.push(parent.id)
    } else {
      gates.push(...collectGatingAncestors(parent, seen, false))
    }
  }
  return gates
}

export function resolveTechTreeStatuses(
  unlockedAchievements: UnlockedMap,
  ledCompletedChapters: readonly number[],
  freeRoam: boolean,
  labMilestones: LabMilestoneMap = {},
  legacyMenloAccess = false,
): Record<TechNodeId, TechNodeStatus> {
  const researched = {} as Record<TechNodeId, boolean>
  for (const node of TECH_NODES) {
    researched[node.id] = isNodeResearched(node, unlockedAchievements, ledCompletedChapters, labMilestones)
  }

  const statuses = {} as Record<TechNodeId, TechNodeStatus>
  for (const node of TECH_NODES) {
    if (node.buildState === 'not-built') {
      statuses[node.id] = 'not-built'
      continue
    }
    if (researched[node.id]) {
      statuses[node.id] = 'researched'
      continue
    }
    const gates = collectGatingAncestors(node)
    const prereqsMet = gates.every((id) => researched[id] ||
      (legacyMenloAccess && id === 'davy-1802' && node.branch !== 'precursor'))
    statuses[node.id] = prereqsMet || freeRoam ? 'available' : 'locked'
  }
  return statuses
}

export function isEraAccessible(
  eraId: EraId,
  statuses: Record<TechNodeId, TechNodeStatus>,
  freeRoam: boolean,
): boolean {
  if (freeRoam) return true
  return TECH_NODES.some(
    (node) =>
      node.eraId === eraId &&
      node.buildState !== 'not-built' &&
      statuses[node.id] !== 'locked',
  )
}

export function unlockedResearchPreview(node: TechNode, statuses: Record<TechNodeId, TechNodeStatus>, freeRoam: boolean) {
  if (freeRoam || node.prerequisites.every((id) => statuses[id] === 'researched')) return node.researchPreview
}

export function countBuiltNodes(): number {
  return TECH_NODES.reduce((total, node) => total + (node.buildState !== 'not-built' ? 1 : 0), 0)
}

export function countResearchedNodes(statuses: Record<TechNodeId, TechNodeStatus>): number {
  return TECH_NODES.reduce((total, node) => total + (statuses[node.id] === 'researched' ? 1 : 0), 0)
}
