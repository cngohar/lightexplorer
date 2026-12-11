import type { CampusPoint } from '../campus/campus-position'
import { clearsFixtures, point, shellWalls, type Obstacle, type Vec } from '../delarue/delarue-layout'
import { LAB, LAB_GROUND, STOPS as LAB_STOPS, TABLES as LAB_TABLES, areaAt as labAreaAt, createLabRoutes } from '../regulator/regulator-layout'

export const GLASS = { x: 9.4, width: 6.2, depth: 8.4, eaves: 3.0, doorWidth: 1.8 }
export const GLASS_OUTLINE = [point(GLASS.x - GLASS.width / 2, 0), point(GLASS.x + GLASS.width / 2, 0),
  point(GLASS.x + GLASS.width / 2, -GLASS.depth), point(GLASS.x - GLASS.width / 2, -GLASS.depth)]
export const BRICK = {
  office: { x: -9.8, z: -4.5, width: 6.7, depth: 9 },
  shop: { x: 19.8, z: -13.8, width: 7.5, depth: 19 },
}
export const RACK = { x: GLASS.x + 2.56, z: -4.2, width: 0.55, depth: 3.3 }
export const STOVE = { x: GLASS.x - 2.38, z: -6.9, width: 0.8, depth: 0.87 }
export const TREES = [[-15, -12], [14, -18], [24, -29], [-18, -22], [-9, -36], [5, -41], [22, 6], [-22, 10]]
export const TABLES = {
  wire: LAB_TABLES.wire, bake: LAB_TABLES.assembly, battery: { ...LAB_TABLES.battery, width: 3.22 },
  pump: { x: GLASS.x, z: -4.75, width: 2.85, depth: 0.98 },
} satisfies Record<string, Obstacle>
export type Station = keyof typeof TABLES
export type StopId = Station | 'yard' | 'office' | 'stair' | 'glass'
export type Stop = { id: StopId; name: string; eye: CampusPoint; look: Vec; width?: number }
export const isStation = (id: StopId): id is Station => Object.hasOwn(TABLES, id)
function bench(id: Station, name: string, width: number, height: number): Stop {
  const { x, z } = TABLES[id], level = Number(id !== 'pump')
  return { id, name, eye: { x, z: z + 1.27, level }, look: [x, level * LAB.upper + 0.86 + height, z], width }
}
export const STOPS: Record<StopId, Stop> = {
  yard: { ...LAB_STOPS.yard, id: 'yard', name: 'Menlo Park yard' },
  office: { ...LAB_STOPS.office, id: 'office', name: 'Main Lab entrance' },
  stair: { ...LAB_STOPS.stair, id: 'stair', name: 'Upstairs landing' },
  glass: { id: 'glass', name: 'Glass House entrance', eye: { x: GLASS.x, z: -1.4, level: 0 }, look: [GLASS.x, 1.4, -5.2] },
  wire: bench('wire', 'Wire and thread bench', 2.5, 0.15),
  bake: bench('bake', 'Carbonizing bench', 2.2, 0.28),
  pump: bench('pump', 'Globe and pump rack', 2.65, 0.50),
  battery: bench('battery', '18-cell carbon battery stand', 3.05, 0.29),
}
const walls = [...LAB_GROUND.walls, ...shellWalls(GLASS_OUTLINE, GLASS.x, GLASS.doorWidth, GLASS.eaves)]
const fixtures = [...LAB_GROUND.obstacles, TABLES.pump, RACK, STOVE, ...Object.values(BRICK),
  ...TREES.map(([x, z]) => ({ x, z, width: 0.5, depth: 0.5 }))]
export const ROUTES = createLabRoutes(p => Math.abs(p.x) <= 23 && p.z >= -34 && p.z <= 21 && clearsFixtures(p, walls, fixtures),
  [TABLES.wire, TABLES.bake, TABLES.battery])
export function areaAt(p: CampusPoint) {
  if (p.level || (Math.abs(p.x) < LAB.width / 2 && p.z < 0 && p.z >= -LAB.depth)) {
    const room = labAreaAt(p)
    return room === 'Rear machine shop' ? 'Rear experimental bay' : room
  }
  if (Math.abs(p.x - GLASS.x) < GLASS.width / 2 && p.z < 0 && p.z >= -GLASS.depth) return 'Böhm’s Glass House'
  return 'Menlo Park yard'
}
