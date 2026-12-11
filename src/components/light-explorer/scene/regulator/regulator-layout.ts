import type { CampusPoint } from '../campus/campus-position'
import { walkingGrid } from '../campus/walking-grid'
import { canStandIn, clearsFixtures, interiorWall, point, shellWalls, type Obstacle, type Vec } from '../delarue/delarue-layout'

export const LAB = { width: 7.62, depth: 30.48, upper: 3.3, doorWidth: 1.8 }
export const STAIR = { x: -2.32, half: 0.81, top: -25.6, bottom: -19.2 }
const seam = (STAIR.bottom + STAIR.top) / 2
export const OUTLINE = [point(-LAB.width / 2, 0), point(LAB.width / 2, 0), point(LAB.width / 2, -LAB.depth), point(-LAB.width / 2, -LAB.depth)]
export const PARTITIONS = [-5.3, -10.4, -17.8]
export const GROUND_FURNITURE = {
  desk: { x: -2.45, z: -2.7, width: 1.85, depth: 0.92 },
  books: { x: 3.25, z: -7.9, width: 0.55, depth: 3.9 },
  models: { x: -2.48, z: -13.7, width: 1.4, depth: 3.8 },
  lathe: { x: 2.24, z: -22.6, width: 1.75, depth: 2.5 },
}
export const OPTICS = { x: 2.1, z: -21.7, width: 2.09, depth: 0.78 }
export const SHELVES = { x: 3.34, z: -12.35, width: 0.52, depth: 6.4 }
export const TABLES = {
  wire: { x: -1.92, z: -15.5, width: 2.64, depth: 0.94 },
  assembly: { x: 1.65, z: -10.75, width: 2.38, depth: 0.88 },
  battery: { x: 0, z: -6.3, width: 2.84, depth: 0.95 },
  trials: { x: -1.8, z: -2.05, width: 2.34, depth: 0.9 },
} satisfies Record<string, Obstacle>
export type Station = keyof typeof TABLES
export type StopId = Station | 'yard' | 'office' | 'stair'
export type Stop = { id: StopId; name: string; eye: CampusPoint; look: Vec; width?: number }
function bench(id: Station, name: string, width: number, lookHeight: number): Stop {
  const { x, z } = TABLES[id]
  return { id, name, eye: { x, z: z + 1.28, level: 1 }, look: [x, LAB.upper + 0.86 + lookHeight, z], width }
}
export const STOPS: Record<StopId, Stop> = {
  yard: { id: 'yard', name: 'Laboratory yard', eye: { x: 7.1, z: 16.8, level: 0 }, look: [0, 3.2, -2.8] },
  office: { id: 'office', name: 'Front office', eye: { x: 0.15, z: -2.2, level: 0 }, look: [-1.45, 1.3, -4.8] },
  stair: { id: 'stair', name: 'Stair landing', eye: { x: STAIR.x, z: STAIR.top - 1.0, level: 1 }, look: [1.5, LAB.upper + 1.3, -14.5] },
  wire: bench('wire', 'Wire & binding posts', 2.05, 0.16),
  assembly: bench('assembly', 'Regulator assembly', 1.45, 0.39),
  battery: bench('battery', 'Battery & test stand', 2.35, 0.26),
  trials: bench('trials', 'Trials & patent ledger', 1.7, 0.13),
}
export const isStation = (id: StopId): id is Station => Object.hasOwn(TABLES, id)
const shell = shellWalls(OUTLINE, 0, LAB.doorWidth, LAB.upper)
const dividers = PARTITIONS.flatMap(z => [interiorWall(-LAB.width / 2, z, -0.95, z, LAB.upper), interiorWall(0.95, z, LAB.width / 2, z, LAB.upper)])
export const LAB_GROUND = { outline: OUTLINE, streetWidth: 21, door: 0, doorWidth: LAB.doorWidth,
  walls: [...shell, ...dividers], obstacles: Object.values(GROUND_FURNITURE) }
const upperWalls = [...shell, interiorWall(-1, 0, 1, 0, LAB.upper)]
function inStair(p: CampusPoint) {
  return Math.abs(p.x - STAIR.x) <= STAIR.half + 0.23 && p.z >= STAIR.top && p.z <= STAIR.bottom
}
export function floorHeight(p: CampusPoint) {
  return inStair(p) ? LAB.upper * (STAIR.bottom - p.z) / (STAIR.bottom - STAIR.top) : p.level ? LAB.upper : 0
}
// A diagonal can graze the very end of a handrail between two clearance samples.
function crossesRailEnd(a: CampusPoint, b: CampusPoint) {
  if (a.z === b.z) return false
  return [STAIR.top, STAIR.bottom].some(z => {
    const t = (z - a.z) / (b.z - a.z)
    if (t < 0 || t > 1) return false
    const dx = Math.abs(a.x + t * (b.x - a.x) - STAIR.x)
    return dx > STAIR.half - 0.23 && dx <= STAIR.half + 0.23
  })
}
export function createLabRoutes(groundClear: (p: CampusPoint) => boolean, tables: Obstacle[]) {
  const upperFixtures = [...tables, SHELVES, OPTICS]
  function canStand(p: CampusPoint) {
    if (p.level !== undefined && p.level !== 0 && p.level !== 1) return false
    if (inStair(p) && (Math.abs(p.x - STAIR.x) > STAIR.half - 0.23 || (p.level ? p.z > seam : p.z < seam))) return false
    if (!p.level) return groundClear(p)
    return Math.abs(p.x) <= LAB.width / 2 && p.z <= 0 && p.z >= -LAB.depth && clearsFixtures(p, upperWalls, upperFixtures)
  }

  const grids = [0, 1].map(level => walkingGrid(p => canStand({ ...p, level }), crossesRailEnd))
  function floorRoute(from: CampusPoint, to: CampusPoint, level: number) {
    return grids[level].walkingRoute(from, to).map(({ x, z }) => ({ x, z, level }))
  }
  function walkingRoute(from: CampusPoint, to: CampusPoint): CampusPoint[] {
    if (!canStand(from) || !canStand(to)) return []
    const a = from.level ?? 0, b = to.level ?? 0
    if (a === b) return floorRoute(from, to, a)
    const mid = { x: STAIR.x, z: seam }
    const first = floorRoute(from, mid, a), second = floorRoute(mid, to, b)
    return first.length && second.length ? [...first, ...second] : []
  }
  function moveVisitor(from: CampusPoint, dx: number, dz: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1))
    let p = from
    for (let i = 0; i < n; i++) {
      const diagonal = { ...p, x: p.x + dx / n, z: p.z + dz / n }
      if (inStair(p) && inStair(diagonal)) diagonal.level = Number(diagonal.z < seam)
      if (canStand(diagonal) && !crossesRailEnd(p, diagonal)) { p = diagonal; continue }
      const sideways = { ...p, x: p.x + dx / n }
      if (canStand(sideways)) p = sideways
      const forward = { ...p, z: p.z + dz / n }
      if (inStair(p) && inStair(forward)) forward.level = Number(forward.z < seam)
      if (canStand(forward) && !crossesRailEnd(p, forward)) p = forward
    }
    return p
  }
  return { canStand, walkingRoute, moveVisitor, floorHeight }
}
export const ROUTES = createLabRoutes(p => canStandIn(LAB_GROUND, p), Object.values(TABLES))
export function areaAt(p: CampusPoint) {
  if (inStair(p)) return 'Laboratory stair'
  if (p.level) return 'Upstairs laboratory'
  if (p.z >= 0) return 'Laboratory yard'
  if (p.z > PARTITIONS[0]) return 'Front office'
  if (p.z > PARTITIONS[1]) return 'Library'
  return p.z > PARTITIONS[2] ? 'Model room' : 'Rear machine shop'
}
