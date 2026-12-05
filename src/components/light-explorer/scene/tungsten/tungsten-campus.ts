import { TOUR_STOPS } from '@/data/tungsten-tour'
import type { ExplorerState } from '@/lib/store/types'
import { BUILDINGS, type Building } from '../edison/campus-layout'

export const TUNGSTEN_BENCHES = {
  0: { room: 'lab', label: 'Photometry bench', approach: [0, -0.3] },
  1: { room: 'shop', label: 'Paste preparation', approach: [-2.4, -2.6] },
  2: { room: 'lab', label: '1910–1912 comparison', approach: [-2.7, -1] },
  3: { room: 'shop', label: 'Furnace bay', approach: [2.4, -2.4] },
  4: { room: 'glass', label: 'Vacuum bench', approach: [0.8, -1.15] },
  5: { room: 'shop', label: '1904 patent bench', approach: [0, 0.5] },
} as const satisfies Record<number, { room: Building; label: string; approach: readonly [number, number] }>

export type TungstenBench = keyof typeof TUNGSTEN_BENCHES

export const TUNGSTEN_BENCH_IDS = [0, 1, 2, 3, 4, 5] as const
export const PASTE_BUILD_BENCHES = [1, 1, 1, 3, 3, 4, 4, 4, 0] as const

export const TUNGSTEN_ROOM_OFFSET = {
  lab: [0, 0, -2.5],
  glass: [-0.85, 0, -2.7],
  shop: [0, 0, -3.1],
} as const

export function tungstenStand(bench: TungstenBench) {
  const { room, approach } = TUNGSTEN_BENCHES[bench]
  return { x: BUILDINGS[room].x + approach[0], z: BUILDINGS[room].z + approach[1] }
}

type VisitState = Pick<ExplorerState, 'buildActive' | 'buildStep' | 'tourStep' | 'activeTool' | 'benchFocus' | 'ductileOpen'>

export function currentTungstenBench(state: VisitState): TungstenBench {
  if (state.buildActive) return PASTE_BUILD_BENCHES[state.buildStep] ?? 0
  if (state.tourStep >= 0) return TOUR_STOPS[state.tourStep]?.bench ?? 0
  if (state.ductileOpen) return 2
  if (state.activeTool === 'vacuum') return 4
  if (state.activeTool === 'power') return 0
  return state.benchFocus
}
