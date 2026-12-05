'use client'

import type { StateCreator } from 'zustand'
import { HISTORY_EVENTS } from '@/data/history'
import type { ExplorerState, ExplorationSlice } from '../types'

type ExplorationCreator = StateCreator<ExplorerState, [], [], ExplorationSlice>

export const createExplorationSlice: ExplorationCreator = (set) => ({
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

  setMode: (m) =>
    set({ mode: m, selectedId: null, isolatedId: null, focusId: null }),
  selectComponent: (id) =>
    set((s) => ({
      selectedId: id,
      focusId: id,
      isolatedId: id === null ? null : s.isolatedId,
    })),
  setIsolated: (id) => set({ isolatedId: id }),
  setFocus: (id) => set({ focusId: id }),
  setHoverId: (id) => set({ hoverId: id }),
  // Pure setter — programmatic callers (bench switch, Space key, notebook
  // "Reconstruct") must not depend on previous tool state. Toggle behavior
  // lives at the ModeBar call site where the user clicks the same button.
  // Opening a tool also dismisses the selected-part inspector: on phones
  // both panels anchor to the same bottom slot, so they used to stack and
  // the inspector became unreachable behind the tool card. Engaging a
  // docked experiment is also an attention handover — any open game
  // card, guided tour or corner demo yields to it.
  setActiveTool: (t) =>
    set((s) => ({
      activeTool: t,
      ...(s.view === 'tungsten' && (t === 'power' || t === 'vacuum') ? { benchFocus: t === 'vacuum' ? 4 : 0 } : {}),
      historyIndex: t === 'history' ? Math.max(s.historyIndex, 0) : s.historyIndex,
      selectedId: t === 'none' ? s.selectedId : null,
      focusId: t === 'none' ? s.focusId : null,
      isolatedId: t === 'none' ? s.isolatedId : null,
      ...(t !== 'none'
        ? {
            tourStep: -1,
            sinterGameOn: false,
            trialsGameOn: false,
            gasGameOn: false,
            windingGameOn: false,
            ductileOpen: false,
          }
        : {}),
    })),
  toggleCleanUI: () => set((s) => ({ cleanUI: !s.cleanUI })),
  hideHint: () => set({ hintVisible: false }),
  setPanel: (p) => set({ panel: p }),
  setHistoryIndex: (i) =>
    set({
      historyIndex: i,
      demonstration: i >= 0 ? Boolean(HISTORY_EVENTS[i]?.demonstration) : false,
    }),
})
