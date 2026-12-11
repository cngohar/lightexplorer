'use client'

import type { StateCreator } from 'zustand'
import { MAX_VOLTAGE, MODEL_OVERLOAD_THRESHOLD, NOMINAL_VOLTAGE, menloNeedsVacuum, setActiveFilament } from '@/lib/explorer-physics'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { MENLO_DEGAS_AT, OCTOBER_BASELINE, OCTOBER_BOOST, OCTOBER_THREAD_READING, loadMenloProgress, menloChapterUnlocked, menloMaterialLock, saveMenloProgress, saveMenloRun } from '@/lib/menlo-progress'
import { setActiveLangmuirFilament } from '@/lib/langmuir-physics'
import { filamentDef, type FilamentMaterialId } from '@/data/filament-materials'
import { LANGMUIR_FILAMENT_DEFS } from '@/data/langmuir-era'
import { INCANDESCENT_COIL_SPEC } from '@/data/incandescent-era'
import { FLUORESCENT_STAGES } from '@/data/fluorescent-era'
import { liveSim, resetFilamentSimulation, liveSinter, liveTrials, liveGasGame, liveWinding, addSwapTimer, clearSwapTimers } from '../live'
import { BOOT } from '../boot'
import type { ExplorerState, ExperimentSlice } from '../types'

type ExperimentCreator = StateCreator<ExplorerState, [], [], ExperimentSlice>

const SEALED_VACUUM = { sealed: true, vacuumRunning: false, vacuumLevel: 1, warmingVacuum: false }

function fitMenloSpecimen(menloSpecimen: 'october' | 'december') {
  const filamentMaterial: FilamentMaterialId = menloSpecimen === 'october' ? 'carbon-thread' : 'bristol-board'
  setActiveFilament(filamentDef(filamentMaterial).spec)
  return { menloSpecimen, filamentMaterial, voltage: NOMINAL_VOLTAGE, octoberRun: 'idle' as const, broken: false, ...resetFilamentSimulation() }
}

export const createExperimentSlice: ExperimentCreator = (set, get) => ({
  powered: false,
  fluorescentStage: 'off',
  fluorescentSample: 'white',
  stepFluorescentStarter: () => {
    const { view, entered, fluorescentStage } = get()
    if (view !== 'fluorescent' || !entered) return
    const next = FLUORESCENT_STAGES[fluorescentStage].next
    set({ fluorescentStage: next, powered: next === 'running' })
  },
  fitFluorescentSample: (fluorescentSample) => {
    const state = get()
    if (state.view === 'fluorescent' && state.entered && state.fluorescentStage === 'off') set({ fluorescentSample })
  },
  halogenMode: 'iodine',
  setHalogenMode: (halogenMode) => {
    const state = get()
    if (state.view !== 'halogen' || !state.entered || state.powered || state.halogenMode === halogenMode) return
    liveSim.blackening = 0
    set({ halogenMode, bulbBlackening: 0, ...resetFilamentSimulation() })
  },
  voltage: NOMINAL_VOLTAGE,
  filamentMaterial: BOOT.filament,
  menloSpecimen: 'december',
  loadMenloSpecimen: (menloSpecimen) => {
    const s = get()
    if (s.view !== 'lab' || s.menloFocus !== 'test' || s.menloSpecimen === menloSpecimen) return
    if (menloSpecimen === 'december' && menloMaterialLock(s.menloProgress, 'bristol-board')) return
    set({ ...fitMenloSpecimen(menloSpecimen), ...(menloSpecimen === 'december' && s.menloProgress.completed.includes(6) ? SEALED_VACUUM : {}), powered: false })
  },
  completeMenloLamp: () => {
    const { view, transitioning } = get()
    if (view !== 'lab' || transitioning) return
    set({ ...fitMenloSpecimen('december'), ...SEALED_VACUUM, powered: true })
  },
  menloProgress: loadMenloProgress(),
  updateMenloProgress: (patch) => {
    const state = get()
    const menloProgress = { ...state.menloProgress, ...patch }
    const restricted = state.view === 'lab' && menloMaterialLock(menloProgress, state.filamentMaterial)
    set(restricted ? { menloProgress, ...fitMenloSpecimen('october'), powered: false } : { menloProgress })
    saveMenloProgress(menloProgress)
  },
  octoberPending: false,
  prepareOctoberTest: () => {
    const { view, transitioning, menloProgress } = get()
    if (view !== 'lab' || transitioning || !menloChapterUnlocked(menloProgress, 5)) return
    set({ ...fitMenloSpecimen('october'), ...SEALED_VACUUM, powered: false, octoberPending: true })
  },
  abandonOctoberTest: () => set({ octoberPending: false }),
  octoberRun: 'idle',
  startOctoberRun: (step) => {
    const state = get()
    if (state.view !== 'lab' || state.menloFocus !== 'test' || state.menloSpecimen !== 'october' || state.transitioning ||
      menloNeedsVacuum(state.sealed, state.vacuumLevel) || (step === 'boost' && state.octoberRun !== 'ready')) return
    set(step === 'baseline'
      ? { ...resetFilamentSimulation(), broken: false, voltage: OCTOBER_BASELINE, octoberRun: step, powered: true }
      : { voltage: OCTOBER_BOOST, octoberRun: step, powered: true })
  },
  advanceOctoberRun: () => {
    const { view, transitioning, octoberRun, octoberPending, powered, broken, menloProgress, updateMenloProgress } = get()
    if (view !== 'lab' || transitioning || !powered || broken) return
    if (octoberRun === 'baseline') set({ octoberRun: 'ready' })
    if (octoberRun === 'boost') {
      set({ octoberRun: 'cracked', octoberPending: false, broken: true, powered: false })
      saveMenloRun({ chapterId: 5, specimen: '21–22 October · Straight cotton thread', outcome: 'completed',
        detail: 'Completed the two-stage cell-bank replay with compressed timing.', historical: OCTOBER_THREAD_READING,
        sourceIds: ['rutgers-batchelor-1831', 'rutgers-carbon-filament'] })
      if (octoberPending && menloChapterUnlocked(menloProgress, 5) && !menloProgress.completed.includes(5)) {
        updateMenloProgress({ completed: [...menloProgress.completed, 5] })
        recordLabMilestone('cotton-thread-1879')
      }
    }
  },
  broken: false,
  uiHeat: 0,
  uiBrightness: 0,
  uiStress: 0,

  vacuumRunning: false,
  vacuumLevel: 0,
  warmingVacuum: false,
  warmVacuum: () => {
    const { view, menloFocus, sealed, vacuumRunning, vacuumLevel } = get()
    if (view === 'lab' && menloFocus === 'vacuum' && !sealed && !vacuumRunning && vacuumLevel >= MENLO_DEGAS_AT && vacuumLevel < 0.999) {
      set({ powered: false, vacuumRunning: true, warmingVacuum: true })
    }
  },
  sealed: false,

  buildActive: false,
  buildStep: -1,

  brittleSnapped: false,
  filamentSwap: 'none',
  benchFocus: 0,
  filamentLife: 1,

  // 1913 era — the gas experiment
  gasValve: 'closed',
  gasFill: 0,
  gasRegulator: 1,
  filamentStyle: 'straight',
  bulbBlackening: 0,

  setPowered: (v) => {
    const { broken, filamentSwap, gasValve, view } = get()
    if (view === 'fluorescent') {
      if (!v) set({ powered: false, fluorescentStage: 'off' })
      return
    }
    const processingGas = gasValve === 'filling' || (view === 'incandescent-era' && gasValve === 'evacuating')
    if (v && (broken || filamentSwap !== 'none' || processingGas)) return
    set(v || get().octoberRun === 'cracked' ? { powered: v } : { powered: false, octoberRun: 'idle' })
  },
  setVoltage: (v) => set((s) => ({ voltage: Math.max(0, Math.min(MAX_VOLTAGE, v)), octoberRun: s.octoberRun === 'cracked' ? 'cracked' : 'idle' })),
  // Installing a different filament: open the switch first, clear any
  // burnout (a fresh filament goes in) and zero the accumulated stress.
  // Heat cools naturally through the sim — the old filament visibly dims.
  setFilamentMaterial: (id) => {
    const state = get()
    if (state.view === 'lab' && state.menloFocus !== 'test' && state.menloFocus !== 'filament') return
    if (state.view === 'lab' && menloMaterialLock(state.menloProgress, id)) return
    if (id === state.filamentMaterial && (state.view !== 'lab' || state.menloSpecimen === 'experiment')) return
    setActiveFilament(filamentDef(id).spec)
    set({
      filamentMaterial: id,
      ...(state.view === 'lab' ? { menloSpecimen: 'experiment', octoberRun: 'idle' } : {}),
      powered: false,
      broken: false,
      uiStress: 0,
    })
    liveSim.stress = 0
    try {
      window.localStorage.setItem('le-filament', id)
    } catch {
      /* storage unavailable — session-only material */
    }
  },
  breakFilament: () => {
    const { view, menloProgress, menloSpecimen, voltage, sealed, vacuumLevel } = get()
    liveSim.oxidized = view === 'lab' && menloNeedsVacuum(sealed, vacuumLevel)
    set({ broken: true, powered: false,
      octoberRun: view === 'lab' && !liveSim.oxidized && menloProgress.unforgiving && menloSpecimen === 'october' && voltage > MODEL_OVERLOAD_THRESHOLD ? 'cracked' : 'idle',
    })
  },
  resetFilament: () => set({ broken: false, powered: false, octoberRun: 'idle', ...resetFilamentSimulation() }),

  snapBrittleSample: () => set({ brittleSnapped: true }),
  resetBrittleSample: () => set({ brittleSnapped: false }),

  // Replacing the filament is a visible two-act choreography, not a
  // silent reset: the dead rod chain sinks away, then a fresh chain is
  // mounted arch by arch. Power stays locked out until the new
  // filament is seated.
  replaceFilament: () => {
    const s = get()
    if (!s.broken || s.filamentSwap !== 'none') return
    clearSwapTimers()
    set({ filamentSwap: 'removing', powered: false })
    addSwapTimer(
      window.setTimeout(() => {
        set({ broken: false, filamentSwap: 'installing', ...resetFilamentSimulation() })
      }, 1150),
    )
    addSwapTimer(window.setTimeout(() => set({ filamentSwap: 'none' }), 2500))
  },

  setFilamentLife: (v) => {
    liveSim.life = v
    set({ filamentLife: v })
  },

  // A bench visit is a camera handover: the guided tour, any open game
  // card and the corner demo yield (their channels go dark), and open
  // cards leave the shared bottom slot to the framing on phones.
  visitBench: (b) => {
    liveSinter.active = false
    liveTrials.active = false
    liveGasGame.active = false
    liveWinding.active = false
    set({
      benchFocus: b,
      selectedId: null,
      focusId: null,
      isolatedId: null,
      tourStep: -1,
      sinterGameOn: false,
      trialsGameOn: false,
      gasGameOn: false,
      windingGameOn: false,
      ductileOpen: false,
      panel: null,
    })
  },
  setBenchFocus: (b) => set({ benchFocus: b }),

  pushSimSample: (heat, brightness, stress, life) =>
    set(
      life === undefined
        ? { uiHeat: heat, uiBrightness: brightness, uiStress: stress }
        : { uiHeat: heat, uiBrightness: brightness, uiStress: stress, filamentLife: life },
    ),

  startVacuum: () => {
    const { view, sealed, vacuumLevel } = get()
    if (view !== 'lab') set({ vacuumRunning: true })
    else if (!sealed && vacuumLevel < MENLO_DEGAS_AT) set({ vacuumRunning: true })
  },
  stopVacuum: () => set({ vacuumRunning: false, warmingVacuum: false }),
  setVacuumLevel: (v) => set({ vacuumLevel: v }),
  sealTip: () => {
    const { view, vacuumLevel } = get()
    if (view !== 'lab' || vacuumLevel >= 0.999) set(SEALED_VACUUM)
  },
  resetVacuum: () => set({ sealed: false, vacuumRunning: false, vacuumLevel: 0, warmingVacuum: false, octoberRun: 'idle' }),

  // 1913 era — the gas experiment. Opening the valve locks the previous
  // one out (a bulb cannot fill and evacuate at once); a fill releases
  // toward the regulator setting.
  setGasValve: (v) => set((s) => ({
    gasValve: v,
    powered: v === 'filling' || (s.view === 'incandescent-era' && v === 'evacuating') ? false : s.powered,
  })),
  setGasFillLevel: (v) => set({ gasFill: v }),
  setGasRegulator: (v) => set({ gasRegulator: Math.max(0.25, Math.min(1, v)) }),
  // Swapping the filament opens the demonstration bulb: a fresh fill of
  // atmosphere, a clean glass and a fresh filament — the honest reset.
  setFilamentStyle: (s) => {
    const { view, filamentStyle, gasFill } = get()
    if (s === filamentStyle || (s === 'double-coil' && view !== 'incandescent-era')) return
    setActiveLangmuirFilament(s === 'double-coil' ? INCANDESCENT_COIL_SPEC : LANGMUIR_FILAMENT_DEFS[s].spec)
    liveSim.blackening = 0
    set({
      filamentStyle: s,
      powered: false,
      broken: false,
      ...resetFilamentSimulation(),
      gasValve: 'closed',
      gasFill: view === 'incandescent-era' ? gasFill : 0,
      bulbBlackening: 0,
    })
  },
  setBulbBlackening: (v) => {
    liveSim.blackening = v
    set({ bulbBlackening: v })
  },

  startBuild: () => {
    // The manufacturing sequence is its own choreography — exploded
    // offsets must never stack on top of the stage presence logic, and
    // the walk owns the camera: games, tour, corner and panels yield.
    liveSinter.active = false
    liveTrials.active = false
    liveGasGame.active = false
    liveWinding.active = false
    set({
      buildActive: true,
      buildStep: 0,
      mode: 'assembly',
      ...(get().view === 'lab' ? {} : { powered: false, vacuumRunning: false, historyIndex: -1, demonstration: false }),
      selectedId: null,
      focusId: null,
      isolatedId: null,
      tourStep: -1,
      sinterGameOn: false,
      trialsGameOn: false,
      gasGameOn: false,
      windingGameOn: false,
      ductileOpen: false,
      panel: null,
      activeTool: 'none',
    })
  },
  stopBuild: () => set({ buildActive: false, buildStep: -1 }),
  setBuildStep: (s) => set({ buildStep: s }),
})
