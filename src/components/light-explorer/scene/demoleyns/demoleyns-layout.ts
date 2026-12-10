import { walkingGrid } from '../campus/walking-grid'
import { canStandIn, interiorWall, point, shellWalls, type Point, type Vec } from '../delarue/delarue-layout'
import { workSpot } from '../campus/visitor-work'
import type { Cells, Spiral } from './demoleyns-simulation'

// Metres. This is a conjectural Cheltenham terrace, with no assigned house number.
export const FRONT = 10.8
export const DEPTH = 12
export const DOOR = -2.55
export const OPENING = 2.1
export const PASSAGE = -1.95
export const OUTLINE = [point(-FRONT / 2, 0), point(FRONT / 2, 0), point(FRONT / 2, -DEPTH), point(-FRONT / 2, -DEPTH)]
export const TABLE = {
  battery: { x: 2.4, z: -2.65, width: 2.75, depth: 0.86 },
  globe: { x: 0, z: -6.55, width: 3.55, depth: 1.04 },
  ledger: { x: -1.65, z: -10.8, width: 2.55, depth: 0.96 },
}
const room = {
  outline: OUTLINE, streetWidth: 12, door: DOOR, doorWidth: OPENING,
  walls: [...shellWalls(OUTLINE, DOOR, OPENING, 3.65),
    interiorWall(-FRONT / 2, PASSAGE, DOOR - OPENING / 2, PASSAGE, 3.65),
    interiorWall(DOOR + OPENING / 2, PASSAGE, FRONT / 2, PASSAGE, 3.65)],
  obstacles: Object.values(TABLE),
}
export const canStand = (p: Point) => canStandIn(room, p)
export const routes = { canStand, ...walkingGrid(canStand) }
export const areaAt = (p: Point) => p.z > 0 ? 'Cheltenham street' : p.z > PASSAGE ? 'Entrance passage' : 'Private workshop'

export type StationId = 'street' | 'entry' | 'battery' | 'globe' | 'trial' | 'ledger'
export type Station = { id: StationId; name: string; eye: Point; look: Vec; width?: number }
export const GLOBE_X = 0.24
export const STATIONS: Station[] = [
  { id: 'street', name: 'Street', eye: point(-0.4, 6.6), look: [DOOR, 2, 0] },
  { id: 'entry', name: 'Threshold', eye: point(DOOR, -0.82), look: [DOOR, 1.4, -5] },
  { id: 'battery', name: 'Battery', eye: point(2.5, -4.25), look: [2.4, 1.06, -2.65], width: 2.25 },
  { id: 'globe', name: 'Globe & pump', eye: point(-0.8, -4.94), look: [-0.37, 1.25, -6.55], width: 2.1 },
  { id: 'trial', name: 'Ignition', eye: point(0.92, -4.88), look: [GLOBE_X, 1.37, -6.55], width: 1.76 },
  { id: 'ledger', name: 'Patent ledger', eye: point(-1.6, -9.15), look: [-1.65, 1.02, -10.8], width: 1.6 },
]
export const BENCH_Y = 0.86
export const RIG_Z = TABLE.globe.z
export const spiralTray = (spiral: Spiral): Vec => [GLOBE_X + (spiral === 'upper' ? -0.17 : 0.17), 0.095, 0.34]
export const spiralSeat = (spiral: Spiral): Vec => [GLOBE_X, spiral === 'upper' ? 0.485 : 0.408, 0]
export const rigSpot = ([x, y, z]: Vec) => workSpot(x, BENCH_Y + y, RIG_Z + z)
export const batterySpot = (x: number, y: number, z: number) => workSpot(TABLE.battery.x - x, BENCH_Y + y, TABLE.battery.z - z, Math.PI)
export function cellPosition(i: number): Vec {
  return [((i < 6 ? i : 11 - i) - 2.5) * 0.31 - 0.18, 0, i < 6 ? -0.145 : 0.145]
}
export function bankTerminal(cells: Cells) {
  const [x, , z] = cellPosition(cells - 1)
  return batterySpot(x, 0.315, z)
}
