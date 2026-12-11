import type { MenloFocus } from '@/components/light-explorer/scene/menlo/menlo-layout'
import type { MenloProgress, OctoberRun } from '@/lib/menlo-progress'
import type { LampComponentId } from '@/data/types'
import type { TungstenComponentId } from '@/data/tungsten-era'
import type { LangmuirComponentId, LangmuirFilamentStyle } from '@/data/langmuir-era'
import type { DeviceTier } from '@/lib/device-capability'
import type { FilamentMaterialId } from '@/data/filament-materials'
import type { FluorescentSample, FluorescentStage } from '@/data/fluorescent-era'
import type { HalogenMode } from '@/data/halogen-era'

/** Era the explorer can enter from the gateway. */
export type EraId = 'davy-1802' | 'davy-1808' | 'lindsay-1835' | 'delarue-1840' | 'demoleyns-1841' | 'geissler-1850s' | 'swan-1878' | 'copper-leads-1879' | 'edison-1879' | 'tungsten' | 'langmuir' | 'incandescent-era' | 'fluorescent' | 'halogen' | 'hid' | 'cfl' | 'led'
export type AppView = 'gateway' | 'lab' | Exclude<EraId, 'edison-1879'>
/** Where a running screen transition is headed (drives the overlay label). */
export type TransitionTarget = AppView
/** Any selectable lamp component across eras. */
export type SelectableId = LampComponentId | TungstenComponentId | LangmuirComponentId
export type ExploreMode = 'assembly' | 'cutaway' | 'exploded' | 'xray'
export type ToolId = 'none' | 'power' | 'vacuum' | 'gas' | 'history'
export type PanelId = 'welcome' | 'help' | 'sources' | 'about' | 'notebook' | null
export type { DeviceTier }
/** Quick-nav camera anchors: 0 overview · 1 prep bench (left) · 2 the 1910 corner (left wall) · 3 furnace/vacuum bench (right) · 4 the 1913 winding bench (front left, 1913 lab only). */
export type BenchFocus = 0 | 1 | 2 | 3 | 4 | 5

/** User quality preference — 'auto' defers to device detection + FPS probe. */
export type QualitySetting = 'auto' | 'low' | 'medium' | 'high'
/** Quality actually applied to the scene (detection/probe resolves to this). */
export type EffectiveQuality = 'low' | 'medium' | 'high'

// ── Slice state shapes ───────────────────────────────────────

/** App shell — which screen, intro and the warm-sweep transition. */
export type DeLaRueVenue = 'bunhill-row' | 'marylebone-1836'

export type GeisslerVenue = 'geissler-workshop' | 'bonn-cabinet'

export type SwanVenue = 'underhill' | 'rock-ferry' | 'lit-phil'

export interface ShellSlice {
  swanVenue: SwanVenue
  setSwanVenue: (venue: SwanVenue) => void
  geisslerVenue: GeisslerVenue
  setGeisslerVenue: (venue: GeisslerVenue) => void
  delarueVenue: DeLaRueVenue
  setDeLaRueVenue: (venue: DeLaRueVenue) => void
  view: AppView
  menloFocus: MenloFocus | null
  focusMenlo: (station: MenloFocus | null) => void
  /** Lab intro running (camera dolly before EXPLORE). */
  intro: boolean
  /** EXPLORE pressed — full interactivity unlocked. */
  entered: boolean
  transitioning: boolean
  /** Destination of the active transition — the overlay label reads this
   *  (view still points at the origin while the sweep plays). */
  transitionTarget: TransitionTarget | null

  setView: (v: AppView) => void
  startTransition: (target: TransitionTarget) => void
  completeTransition: () => void
  setIntro: (v: boolean) => void
  enterLab: () => void
  /** Enter a laboratory era from the gateway — resets all experiment state. */
  enterEra: (era: EraId) => void
  /** Leave a laboratory for the timeline — orchestrated, stops experiments. */
  returnToGateway: () => void
}

/** Inspection state — mode, selection and the UI panels around it. */
export interface ExplorationSlice {
  mode: ExploreMode
  selectedId: SelectableId | null
  isolatedId: SelectableId | null
  focusId: SelectableId | null
  hoverId: SelectableId | null
  activeTool: ToolId
  cleanUI: boolean
  hintVisible: boolean
  panel: PanelId
  historyIndex: number
  demonstration: boolean

  setMode: (m: ExploreMode) => void
  selectComponent: (id: SelectableId | null) => void
  setIsolated: (id: SelectableId | null) => void
  setFocus: (id: SelectableId | null) => void
  setHoverId: (id: SelectableId | null) => void
  setActiveTool: (t: ToolId) => void
  toggleCleanUI: () => void
  hideHint: () => void
  setPanel: (p: PanelId) => void
  setHistoryIndex: (i: number) => void
}

/** The lab bench — power, vacuum, build walk, filament experiments. */
export interface ExperimentSlice {
  // Power experiment
  powered: boolean
  fluorescentStage: FluorescentStage
  fluorescentSample: FluorescentSample
  stepFluorescentStarter: () => void
  fitFluorescentSample: (sample: FluorescentSample) => void
  halogenMode: HalogenMode
  setHalogenMode: (mode: HalogenMode) => void
  voltage: number
  /** Fitted filament material (Materials Lab). */
  filamentMaterial: FilamentMaterialId
  menloSpecimen: 'october' | 'december' | 'experiment'
  loadMenloSpecimen: (specimen: 'october' | 'december') => void
  completeMenloLamp: () => void
  menloProgress: MenloProgress
  updateMenloProgress: (patch: Partial<MenloProgress>) => void
  octoberPending: boolean
  prepareOctoberTest: () => void
  abandonOctoberTest: () => void
  octoberRun: OctoberRun
  startOctoberRun: (step: 'baseline' | 'boost') => void
  advanceOctoberRun: () => void
  broken: boolean
  /** Throttled mirrors of liveSim for UI readouts. */
  uiHeat: number
  uiBrightness: number
  uiStress: number

  // Vacuum experiment
  vacuumRunning: boolean
  vacuumLevel: number
  warmingVacuum: boolean
  warmVacuum: () => void
  sealed: boolean

  // How It Was Built
  buildActive: boolean
  buildStep: number

  // 1904 era: brittle-filament demonstration (§13)
  /** True once the bench sample of early tungsten has snapped. */
  brittleSnapped: boolean

  // 1904 era: filament swap choreography
  /**
   * Visible remove/install sequence after a burnout: 'removing' sinks
   * the dead filament away, 'installing' pops the fresh arch chain in
   * section by section. 'none' = idle. Blocks powering while active.
   */
  filamentSwap: 'none' | 'removing' | 'installing'
  /** 1904 era — quick-nav bench the camera is visiting (0 = overview). */
  benchFocus: BenchFocus

  // 1904 era: filament life (tungsten evaporation model)
  /** Remaining filament life, 0 … 1 (1 = freshly mounted). UI mirror
   *  of the per-frame decay, updated at the sim's ~5 Hz sample rate. */
  filamentLife: number

  // 1913 era: the gas experiment (Langmuir)
  /** Bulb atmosphere valve: closed / letting nitrogen in / pumping out. */
  gasValve: 'closed' | 'filling' | 'evacuating'
  /** Nitrogen fill level, 0 (evacuated) … 1 (full operating pressure).
   *  Mirror written by the sim loop as the valve works. */
  gasFill: number
  /** Regulator setting — the pressure a FILL releases toward (0.25 … 1). */
  gasRegulator: number
  /** Mounted filament geometry: 1904-style straight rod or the 1913 coil. */
  filamentStyle: LangmuirFilamentStyle | 'double-coil'
  /** Bulb blackening, 0 (clear) … 1 (fully browned). Mirror at ~5 Hz. */
  bulbBlackening: number

  setPowered: (v: boolean) => void
  setVoltage: (v: number) => void
  setFilamentMaterial: (id: FilamentMaterialId) => void
  breakFilament: () => void
  resetFilament: () => void
  /** 1904 era — brittle-filament demonstration (§13). */
  snapBrittleSample: () => void
  resetBrittleSample: () => void
  /** 1904 era — visible dead-filament removal + fresh-filament mount. */
  replaceFilament: () => void
  /** 1904 era — jump the camera to a bench without the build walk. */
  visitBench: (b: BenchFocus) => void
  /** 1904 era — bare bench-focus setter (camera director subscribes). */
  setBenchFocus: (b: BenchFocus) => void
  /** 1904 era — filament-life mirror writer (sim loop, ~5 Hz). */
  setFilamentLife: (v: number) => void
  pushSimSample: (
    heat: number,
    brightness: number,
    stress: number,
    life?: number,
  ) => void

  startVacuum: () => void
  stopVacuum: () => void
  setVacuumLevel: (v: number) => void
  sealTip: () => void
  resetVacuum: () => void

  // 1913 era — the gas experiment
  /** Open the nitrogen valve (fill) or the pump (evacuate). */
  setGasValve: (v: 'closed' | 'filling' | 'evacuating') => void
  /** Sim-loop mirror writer for the fill level. */
  setGasFillLevel: (v: number) => void
  /** Regulator trim — the pressure a fill releases toward (0.25 … 1). */
  setGasRegulator: (v: number) => void
  /** Swap the demonstration filament (opens the bulb — resets blackening). */
  setFilamentStyle: (s: ExperimentSlice['filamentStyle']) => void
  /** Sim-loop mirror writer for bulb blackening. */
  setBulbBlackening: (v: number) => void

  startBuild: () => void
  stopBuild: () => void
  setBuildStep: (s: number) => void
}

/** Era activities — day/night, the opt-in sinter game, guided tours. */
export interface FeaturesSlice {
  // Day / night lighting (1904 shipped; era-specific rigs subscribe)
  /** Night mode — dims the sun to moonlight, warms the interior. */
  nightMode: boolean
  // Opt-in sintering challenge (1904)
  /** True while the visitor has the sintering challenge card open. */
  sinterGameOn: boolean
  // Opt-in filament trials game (1879)
  /** True while the visitor has the filament trials card open. */
  trialsGameOn: boolean
  // Opt-in gas-experiment game (1913)
  /** True while the visitor has the Langmuir burn card open. */
  gasGameOn: boolean
  // Opt-in winding challenge (1913)
  /** True while the visitor has the coil-winding challenge card open. */
  windingGameOn: boolean
  // The 1910 corner (1904 era, opt-in display)
  /** True while the visitor has the ductile-tungsten corner card open. */
  ductileOpen: boolean
  /** Walk-the-process demo stage on the corner table: 0 as-sintered ·
   *  1 hot-swaged · 2 drawn to wire · 3 the 1910 coiled lamp. */
  ductileStage: number
  // Guided tour
  /** Active guided-tour stop, -1 = tour off. */
  tourStep: number
  /** Stop count the CURRENT tour clamps against (1879's walk has 5
   *  stops, 1904's OSRAM tour 6 — startTour pins it per era). */
  tourLength: number
  // Photo mode (both eras)
  /** True while the visitor is framing a free-camera photo — the HUD
   *  collapses to a minimal toolbar, the camera directors suspend all
   *  their writes and OrbitControls clamps widen for framed shots. */
  photoMode: boolean
  // Achievement cabinet (every era)
  /** True while the visitor has the achievement cabinet card open. */
  achievementsOpen: boolean

  /** Day / night lighting toggle. */
  toggleNight: () => void
  /** Open/close the opt-in sintering challenge card. */
  setSinterGameOn: (v: boolean) => void
  /** Open/close the opt-in 1879 filament trials card. */
  setTrialsGameOn: (v: boolean) => void
  /** Open/close the opt-in 1913 Langmuir burn card (same contract as
   *  the sinter/trials games: closed card = untouched laboratory). */
  setGasGameOn: (v: boolean) => void
  /** Open/close the opt-in 1913 winding challenge (same contract as the
   *  other games: opening starts fresh, closing stops the bench). */
  setWindingGameOn: (v: boolean) => void
  /** Open/close the 1910 ductile-tungsten corner card (closing resets
   *  the walk-the-process demo, mirroring the sinter contract). */
  setDuctileOpen: (v: boolean) => void
  /** Jump the corner demo to a stage (0–3, clamped). */
  setDuctileStage: (s: number) => void
  /** Step the corner demo forward/back (clamped 0–3). */
  stepDuctile: (dir: 1 | -1) => void
  /** Enter/leave photo mode — a plain flip; the HUD layer pairs it with
   *  the cleanUI channel (enter hides the interface, exit restores it). */
  togglePhotoMode: () => void
  /** Open/close the achievement cabinet card (same contract as the
   *  games: closed card = untouched laboratory). */
  setAchievementsOpen: (v: boolean) => void
  /** Guided tour: begin (optionally pinning the era's stop count —
   *  bare calls keep the 1904 default) / end / step. */
  startTour: (length?: number) => void
  endTour: () => void
  stepTour: (dir: 1 | -1) => void
}

/** Experience settings — audio, graphics quality. */
export interface SettingsSlice {
  /** Synthesized-audio preference (SFX engine reads this reactively). */
  muted: boolean
  quality: QualitySetting
  effectiveQuality: EffectiveQuality
  /** Hardware class detected once at boot (drives 'auto'). */
  detectedTier: DeviceTier

  setMuted: (v: boolean) => void
  setQuality: (q: QualitySetting) => void
  setEffectiveQuality: (q: EffectiveQuality) => void
}

/** The full explorer store — the five domain slices combined. */
export type ExplorerState = ShellSlice &
  ExplorationSlice &
  ExperimentSlice &
  FeaturesSlice &
  SettingsSlice
