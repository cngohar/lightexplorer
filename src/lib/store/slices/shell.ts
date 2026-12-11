'use client'

import type { StateCreator } from 'zustand'
import { TUNGSTEN_1904_SPEC } from '@/data/tungsten-era'
import { TOUR_STOPS } from '@/data/tungsten-tour'
import { LANGMUIR_TOUR_STOPS } from '@/data/langmuir-tour'
import { LANGMUIR_STRAIGHT_SPEC } from '@/data/langmuir-era'
import { INCANDESCENT_COIL_SPEC, INCANDESCENT_TOUR } from '@/data/incandescent-era'
import { FLUORESCENT_TOUR } from '@/data/fluorescent-era'
import { HALOGEN_TOUR } from '@/data/halogen-era'
import { filamentDef } from '@/data/filament-materials'
import { NOMINAL_VOLTAGE, setActiveFilament } from '@/lib/explorer-physics'
import { menloMaterialLock } from '@/lib/menlo-progress'
import { readFilamentPreference } from '../boot'
import { liveSim, resetFilamentSimulation, liveSinter, liveTrials, liveGasGame, liveWinding, clearSwapTimers } from '../live'
import type { ExplorerState, ShellSlice } from '../types'

type ShellCreator = StateCreator<ExplorerState, [], [], ShellSlice>

export const createShellSlice: ShellCreator = (set, get) => ({
  view: 'gateway',
  delarueVenue: 'bunhill-row',
  swanVenue: 'underhill',
  setSwanVenue: (swanVenue) => set({ swanVenue }),
  geisslerVenue: 'geissler-workshop',
  setGeisslerVenue: (geisslerVenue) => set({ geisslerVenue }),
  setDeLaRueVenue: (delarueVenue) => set({ delarueVenue }),
  menloFocus: null,
  focusMenlo: (menloFocus) => {
    get().setTrialsGameOn(false)
    set({
      menloFocus, activeTool: 'none', selectedId: null, hoverId: null,
      focusId: null, isolatedId: null, tourStep: -1, buildActive: false, buildStep: -1,
    })
  },
  intro: false,
  entered: false,
  transitioning: false,
  transitionTarget: null,

  setView: (v) => set({ view: v }),
  startTransition: (target) => set({ transitioning: true, transitionTarget: target }),
  completeTransition: () => set({ transitioning: false, transitionTarget: null }),
  setIntro: (v) => set({ intro: v }),
  enterLab: () => set({ entered: true, hintVisible: true, intro: false }),

  // Leaving a laboratory mirrors entering one: the warm sweep covers the
  // swap, running experiments stop the moment the visitor heads back, and
  // a double-click can never queue two overlapping transitions.
  returnToGateway: () => {
    if (get().transitioning) return
    clearSwapTimers()
    set({
      transitioning: true,
      menloFocus: null,
      octoberPending: false,
      tourStep: -1,
      transitionTarget: 'gateway',
      // Kill anything still animating/sounding behind the overlay.
      powered: false,
      fluorescentStage: 'off',
      vacuumRunning: false,
      buildActive: false,
      buildStep: -1,
      panel: null,
      filamentSwap: 'none',
      benchFocus: 0,
      // 1913: shut the gas valve and leave the demo bulb as it was —
      // enterEra owns the full reset when a lab is entered again.
      gasValve: 'closed',
      // Defensive: no path reaches the gateway while photo mode is on
      // (the HUD is collapsed), but a stray flag must never leak back.
      photoMode: false,
      // The cabinet is era-agnostic; close it with everything else.
      achievementsOpen: false,
      // Game/corner cards live inside era branches, but their live
      // channels and flags must go dark with the lab they belong to.
      sinterGameOn: false,
      trialsGameOn: false,
      gasGameOn: false,
      windingGameOn: false,
      ductileOpen: false,
    })
    liveSinter.active = false
    liveTrials.active = false
    liveGasGame.active = false
    liveWinding.active = false
    liveSim.heat = 0
    liveSim.brightness = 0
    liveSim.stress = 0
    setTimeout(() => {
      set({ view: 'gateway', transitioning: false, transitionTarget: null })
    }, 650)
  },

  // Entering an era is a clean start: every experiment field resets so a
  // half-pumped bulb or burned filament in one lab can never leak into
  // the other. Each era also fits its own filament physics — the 1879
  // lab uses the Materials-Lab selection, the 1904 lab its own
  // non-ductile tungsten model.
  enterEra: (era) => {
    // ── Landmine guard ──────────────────────────────────────────────
    // AnimatePresence (mode="wait") WEDGES when two laboratory branches
    // swap directly: the exiting subtree carries an R3F canvas and
    // presence never resolves, so the old lab stays mounted forever.
    // No UI path reaches this — every travel goes gateway → era
    // (selectEra) or era → gateway (returnToGateway). If a future
    // caller ever breaks that invariant, fall back to exactly the
    // route the Map button uses (warm sweep → gateway → target era)
    // instead of wedging the whole app behind a half-exited canvas.
    const targetView = era === 'edison-1879' ? 'lab' : era
    if (get().view !== 'gateway' && get().view !== targetView) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(
          '[explorer] direct era→era enterEra intercepted — routing through the gateway',
        )
      }
      get().returnToGateway()
      setTimeout(() => {
        const st = get()
        if (st.view !== 'gateway') return // a newer travel took over
        st.startTransition(targetView)
        setTimeout(() => get().enterEra(era), 650)
      }, 700)
      return
    }
    const preferred = era === 'edison-1879' ? readFilamentPreference() : get().filamentMaterial
    const locked = era === 'edison-1879' && menloMaterialLock(get().menloProgress, preferred)
    const filamentMaterial = locked ? 'carbon-thread' : preferred
    const savedLamp = era === 'edison-1879' && filamentMaterial === 'bristol-board' && get().menloProgress.completed.includes(6)
    setActiveFilament(
      era === 'tungsten'
        ? TUNGSTEN_1904_SPEC
        : era === 'langmuir'
          ? LANGMUIR_STRAIGHT_SPEC // the comparison rod is fitted on entry
          : era === 'incandescent-era' ? INCANDESCENT_COIL_SPEC : filamentDef(filamentMaterial).spec,
    )
    clearSwapTimers()
    liveSim.blackening = 0
    const walkable = era === 'davy-1802' || era === 'davy-1808' || era === 'lindsay-1835' || era === 'delarue-1840' || era === 'demoleyns-1841' || era === 'geissler-1850s' || era === 'swan-1878' || era === 'copper-leads-1879' || era === 'edison-1879' || era === 'hid' || era === 'cfl' || era === 'led'
    set({
      view: targetView,
      delarueVenue: 'bunhill-row',
      geisslerVenue: 'geissler-workshop',
      swanVenue: 'underhill',
      entered: walkable,
      intro: !walkable,
      menloFocus: null,
      menloSpecimen: locked ? 'october' : era === 'edison-1879' && filamentMaterial !== 'bristol-board' ? 'experiment' : 'december',
      ...(era === 'edison-1879' ? { filamentMaterial } : {}),
      transitioning: false,
      transitionTarget: null,
      mode: 'assembly',
      selectedId: null,
      isolatedId: null,
      focusId: null,
      hoverId: null,
      activeTool: 'none',
      cleanUI: false,
      hintVisible: false,
      panel: null,
      historyIndex: -1,
      demonstration: false,
      powered: false,
      fluorescentStage: 'off',
      fluorescentSample: 'white',
      halogenMode: 'iodine',
      voltage: NOMINAL_VOLTAGE,
      octoberPending: false,
      octoberRun: 'idle',
      broken: false,
      ...resetFilamentSimulation(),
      vacuumRunning: false,
      vacuumLevel: savedLamp ? 1 : 0,
      warmingVacuum: false,
      sealed: savedLamp,
      buildActive: false,
      buildStep: -1,
      brittleSnapped: false,
      filamentSwap: 'none',
      benchFocus: 0,
      nightMode: false,
      sinterGameOn: false,
      trialsGameOn: false,
      gasGameOn: false,
      windingGameOn: false,
      ductileOpen: false,
      ductileStage: 0,
      // 1913: fresh demonstration bulb — evacuated, straight rod fitted.
      gasValve: 'closed',
      gasFill: era === 'incandescent-era' ? 1 : 0,
      gasRegulator: 1,
      filamentStyle: era === 'incandescent-era' ? 'double-coil' : 'straight',
      bulbBlackening: 0,
      tourStep: -1,
      photoMode: false,
      achievementsOpen: false,
      // A 1879 tour (5 stops) or the 1913 tour (6) must never leave its
      // length behind for the 1904 OSRAM tour (6) — bare startTour()
      // re-pins it, but the reset keeps the invariant airtight.
      tourLength:
        era === 'halogen' ? HALOGEN_TOUR.length
          : era === 'fluorescent' ? FLUORESCENT_TOUR.length
          : era === 'langmuir' ? LANGMUIR_TOUR_STOPS.length
          : era === 'incandescent-era' ? INCANDESCENT_TOUR.length : TOUR_STOPS.length,
    })
    liveSinter.active = false
    liveSinter.temp = 0.12
    liveSinter.progress = 0
    liveSinter.won = false
    liveTrials.active = false
    liveTrials.glow = 0
    liveTrials.heat = 0
    liveTrials.furnace = 0
    liveGasGame.active = false
    liveGasGame.glow = 0
    liveGasGame.blackening = 0
    liveWinding.active = false
    liveWinding.tension = 0.35
    liveWinding.feed = 0
    liveWinding.progress = 0
    liveWinding.won = false
  },
})
