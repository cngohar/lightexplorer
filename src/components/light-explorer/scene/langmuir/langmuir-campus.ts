import { BUILDINGS, type CampusArea } from '../edison/campus-layout'

type Inspection = {
  room: CampusArea
  label: string
  anchor: [number, number, number]
  approach: [number, number]
  aim: number
}

export const LANGMUIR_INSPECTIONS = {
  test: { room: 'lab', label: 'Test & Photometry Bench', anchor: [-0.7, 0, -2.55], approach: [-0.7, -1.12], aim: 1.47 },
  gas: { room: 'glass', label: 'Gas Purification & Fill Manifold', anchor: [-1.45, 0, -1.8], approach: [-1.4, -0.15], aim: 1.13 },
  winding: { room: 'shop', label: 'Winding Bench', anchor: [0, 0, -2.5], approach: [0, -1.04], aim: 1.04 },
  life: { room: 'lab', label: 'Lamp-Life Comparison Station', anchor: [1.74, 0, -0.4], approach: [1.75, 0.98], aim: 1.16 },
  plots: { room: 'lab', label: 'Plotting Desk', anchor: [-1.6, 0, 1.05], approach: [-1.6, 2.44], aim: 1.24 },
  mazda: { room: 'yard', label: 'Yard Mazda C Pole', anchor: [5.15, 0, 10.7], approach: [5.15, 12.5], aim: 2.03 },
  archive: { room: 'lab', label: 'Archive Corner', anchor: [-3.75, 0, -4.55], approach: [-2.7, -3.59], aim: 1.23 },
} satisfies Record<string, Inspection>

export type LangmuirInspection = keyof typeof LANGMUIR_INSPECTIONS
export const LANGMUIR_STOPS = Object.keys(LANGMUIR_INSPECTIONS) as LangmuirInspection[]
export const LANGMUIR_BUILD_VISITS = ['gas', 'winding', 'winding', 'test', 'test', 'test', 'gas', 'gas', 'test'] as const
export const LANGMUIR_TOUR_VISITS = ['test', 'gas', 'test', 'winding', 'life', 'plots'] as const

export function langmuirStand(id: LangmuirInspection) {
  const { room, approach: [x, z] } = LANGMUIR_INSPECTIONS[id]
  return room === 'yard' ? { x, z } : { x: x + BUILDINGS[room].x, z: z + BUILDINGS[room].z }
}
