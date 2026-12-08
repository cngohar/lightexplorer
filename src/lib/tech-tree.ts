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

function collectGatingAncestors(target: TechNode, seen = new Set<TechNodeId>()): TechNodeId[] {
  const gates: TechNodeId[] = []
  for (const parentId of target.prerequisites) {
    if (seen.has(parentId)) continue
    seen.add(parentId)
    const parent = TECH_NODE_MAP[parentId]
    if (!parent) continue
    if (parent.buildState === 'not-built') {
      gates.push(...collectGatingAncestors(parent, seen))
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
      gates.push(...collectGatingAncestors(parent, seen))
    }
  }
  return gates
}

export function resolveTechTreeStatuses(
  unlockedAchievements: UnlockedMap,
  ledCompletedChapters: readonly number[],
  freeRoam: boolean,
  labMilestones: LabMilestoneMap = {},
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
    const prereqsMet = gates.length === 0 || gates.every((id) => researched[id])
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

export function countBuiltNodes(): number {
  return TECH_NODES.reduce((total, node) => total + (node.buildState !== 'not-built' ? 1 : 0), 0)
}

export function countResearchedNodes(statuses: Record<TechNodeId, TechNodeStatus>): number {
  return TECH_NODES.reduce((total, node) => total + (statuses[node.id] === 'researched' ? 1 : 0), 0)
}
