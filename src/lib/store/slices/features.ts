'use client'

import type { StateCreator } from 'zustand'
import { TOUR_STOPS } from '@/data/tungsten-tour'
import { LANGMUIR_TOUR_STOPS } from '@/data/langmuir-tour'
import { liveSinter, liveTrials, liveGasGame, liveWinding } from '../live'
import type { ExplorerState, FeaturesSlice } from '../types'

type FeaturesCreator = StateCreator<ExplorerState, [], [], FeaturesSlice>

export const createFeaturesSlice: FeaturesCreator = (set, get) => ({
  nightMode: false,
  sinterGameOn: false,
  trialsGameOn: false,
  gasGameOn: false,
  windingGameOn: false,
  ductileOpen: false,
  ductileStage: 0,
  tourStep: -1,
  tourLength: TOUR_STOPS.length,
  photoMode: false,
  achievementsOpen: false,

  toggleNight: () => set((s) => ({ nightMode: !s.nightMode })),
  // Plain flip by design — the HUD layer orchestrates the cleanUI
  // channel around it (enter hides the interface, exit restores it).
  togglePhotoMode: () => set((s) => ({ photoMode: !s.photoMode })),
  // The cabinet is a passive record — opening it never touches the
  // running experiments, but it still behaves like the other opt-in
  // cards toward the keyboard/coach layers.
  setAchievementsOpen: (v) => set({ achievementsOpen: v }),
  setSinterGameOn: (v) => {
    liveSinter.temp = 0.12
    liveSinter.progress = 0
    liveSinter.won = false
    liveSinter.active = v
    // Opening the challenge is a camera + attention handover: docked
    // panels, the tour and the 1910 corner yield, and the framing flies
    // to the furnace bay where the game physically happens. Closing is
    // quiet — nothing else is touched.
    set(
      v
        ? {
            sinterGameOn: true,
            panel: null,
            tourStep: -1,
            ductileOpen: false,
            ductileStage: 0,
            activeTool: 'none',
            benchFocus: 3,
          }
        : { sinterGameOn: false },
    )
  },
  // Same contract as the sinter game: opening starts fresh, closing
  // stops everything (a mid-run burn test is abandoned, the lab glow
  // goes dark with it).
  setTrialsGameOn: (v) => {
    liveTrials.glow = 0
    liveTrials.heat = 0
    liveTrials.furnace = 0
    liveTrials.active = false
    // Same one-owner contract as the sinter game (the card itself
    // flies the camera via le:focus-trials).
    set(
      v
        ? { trialsGameOn: true, panel: null, tourStep: -1, activeTool: 'none' }
        : { trialsGameOn: false },
    )
  },
  // The 1913 burn card: same contract — opening starts fresh, closing
  // abandons a mid-run test and darkens the rack lamp with it.
  setGasGameOn: (v) => {
    liveGasGame.glow = 0
    liveGasGame.blackening = 0
    liveGasGame.active = false
    // Same one-owner contract as the other two games.
    set(
      v
        ? { gasGameOn: true, panel: null, tourStep: -1, activeTool: 'none' }
        : { gasGameOn: false },
    )
  },

  // The 1913 winding challenge: same contract — opening starts fresh
  // (idle tension, empty mandrel) and flies the camera to the winding
  // bench where the game physically happens; closing stops the bench
  // and the card goes away without touching anything else.
  setWindingGameOn: (v) => {
    liveWinding.tension = 0.35
    liveWinding.feed = 0
    liveWinding.progress = 0
    liveWinding.won = false
    liveWinding.active = v
    set(
      v
        ? {
            windingGameOn: true,
            panel: null,
            tourStep: -1,
            activeTool: 'none',
            benchFocus: 4,
          }
        : { windingGameOn: false },
    )
  },

  // The 1910 corner: same contract as the games — closing the card
  // resets the walk-the-process demo so the table always starts at the
  // cold sintered bar the next time it is opened.
  setDuctileOpen: (v) =>
    set(
      v
        ? {
            ductileOpen: true,
            panel: null,
            tourStep: -1,
            // the corner and the furnace challenge are both 1904 cards
            sinterGameOn: false,
            activeTool: 'none',
          }
        : { ductileOpen: false, ductileStage: 0 },
    ),
  setDuctileStage: (s) => set({ ductileStage: Math.max(0, Math.min(3, s)) }),
  stepDuctile: (dir) =>
    set((s) => ({ ductileStage: Math.max(0, Math.min(3, s.ductileStage + dir)) })),

  // `length` pins the era's stop count (1879's demonstration walk has
  // 5 stops, the 1904 OSRAM tour 6); bare calls keep the tungsten
  // default so every existing 1904 caller is unchanged.
  startTour: (length) => {
    // The tour is a full camera choreography — every game card, the
    // corner demo, docked panels and bench framings yield to it.
    liveSinter.active = false
    liveTrials.active = false
    liveGasGame.active = false
    liveWinding.active = false
    set({
      tourStep: 0,
      tourLength: length ?? TOUR_STOPS.length,
      sinterGameOn: false,
      trialsGameOn: false,
      gasGameOn: false,
      windingGameOn: false,
      ductileOpen: false,
      ductileStage: 0,
      panel: null,
      activeTool: 'none',
      benchFocus: 0,
    })
  },
  endTour: () => set({ tourStep: -1 }),
  stepTour: (dir) => {
    const next = get().tourStep + dir
    set({ tourStep: next < 0 || next >= get().tourLength ? -1 : next })
  },
})
