'use client'

/**
 * Explorer store — composition root.
 *
 * The state is organized as five domain slices under src/lib/store/:
 *   shell        — which screen, intro, warm-sweep transitions, era entry
 *   exploration  — mode, selection, tools and panels
 *   experiment   — the lab bench (power, vacuum, build, filament work)
 *   features     — day/night, opt-in sinter game, guided tour
 *   settings     — audio + graphics quality preferences
 *
 * The public import surface is unchanged from the pre-split monolith:
 * `useExplorer`, the three non-reactive channels and every type still
 * come from '@/lib/explorer-store'.
 */

import { create } from 'zustand'
import { createShellSlice } from './store/slices/shell'
import { createExplorationSlice } from './store/slices/exploration'
import { createExperimentSlice } from './store/slices/experiment'
import { createFeaturesSlice } from './store/slices/features'
import { createSettingsSlice } from './store/slices/settings'
import type { ExplorerState } from './store/types'

export const useExplorer = create<ExplorerState>()((set, get, store) => ({
  ...createShellSlice(set, get, store),
  ...createExplorationSlice(set, get, store),
  ...createExperimentSlice(set, get, store),
  ...createFeaturesSlice(set, get, store),
  ...createSettingsSlice(set, get, store),
}))

// Re-export the non-reactive channels and the full public type surface
// (pre-split API — dozens of modules import these from this path).
export { liveSim, livePerf, liveSinter, liveTrials, liveGasGame, liveWinding, clearSwapTimers } from './store/live'
export type {
  AppView,
  EraId,
  TransitionTarget,
  SelectableId,
  ExploreMode,
  ToolId,
  PanelId,
  BenchFocus,
  QualitySetting,
  EffectiveQuality,
  ExplorerState,
  ShellSlice,
  ExplorationSlice,
  ExperimentSlice,
  FeaturesSlice,
  SettingsSlice,
} from './store/types'
export type { DeviceTier } from './store/types'

// Forensics hook — lets the browser console / E2E inspect the live
// experiment state (mirrors __leScene on the 3D side).
if (typeof window !== 'undefined') {
  ;(window as unknown as { __leStore?: typeof useExplorer }).__leStore = useExplorer
}
