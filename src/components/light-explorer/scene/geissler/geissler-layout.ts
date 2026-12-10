import type { GeisslerVenue } from '@/lib/store/types'
import { walkingGrid } from '../campus/walking-grid'
import { canStandIn, interiorWall, point, shellWalls, type Obstacle, type Point, type Vec } from '../delarue/delarue-layout'

export type Bench = 'glass' | 'pump' | 'coil' | 'spectra' | 'ledger'
export type StopId = Bench | 'street' | 'entry' | 'portal'
export type Stop = { id: StopId; name: string; eye: Point; look: Vec; width?: number }
const stop = (id: StopId, name: string, x: number, z: number, look: Vec, width?: number): Stop =>
  ({ id, name, eye: point(x, z), look, width })

// Metres. Historical sites are identified in the ledger; the rooms and bench positions are reconstructed.
export const TABLES = {
  glass: { x: -2.6, z: -5.0, width: 2.5, depth: 0.9 },
  pump: { x: 1.65, z: -8.9, width: 2.2, depth: 1.0 },
  optics: { x: 1.1, z: -7.8, width: 3.6, depth: 1.0 },
  ledger: { x: -4.7, z: -11.7, width: 2.15, depth: 0.9 },
} satisfies Record<string, Obstacle>
export const TUBE_X = 0.77
export const TUBE_Y = 0.34
export const TABLE_Y = 0.86
export function cellPosition(index: number) {
  const column = index < 3 ? index : 5 - index
  return { x: -1.44 + column * 0.17, z: index < 3 ? -0.12 : 0.11 }
}
const room = (id: GeisslerVenue, name: string, street: string, inside: string, front: number, depth: number,
  height: number, door: number, doorWidth: number, obstacles: Obstacle[], stops: Stop[]) => {
  const outline = [point(-front / 2, 0), point(front / 2, 0), point(front / 2, -depth), point(-front / 2, -depth)]
  const vestibule = id === 'bonn-cabinet' ? -3.6 : -2.3
  const walls = [...shellWalls(outline, door, doorWidth, height),
    interiorWall(-front / 2, vestibule, door - doorWidth / 2, vestibule, height),
    interiorWall(door + doorWidth / 2, vestibule, front / 2, vestibule, height)]
  const streetWidth = id === 'bonn-cabinet' ? 17 : 12
  const canStand = (p: Point) => canStandIn({ outline, streetWidth, door, doorWidth, walls, obstacles }, p)
  return { id, name, street, inside, front, depth, height, door, doorWidth, vestibule, streetWidth, walls, obstacles, outline, stops,
    areaAt: (p: Point) => p.z > 0 ? street : p.z > vestibule ? 'Entrance passage' : inside,
    routes: { canStand, ...walkingGrid(canStand) } }
}
const workshop = room('geissler-workshop', 'Geissler’s instrument workshop', 'Bonn street', 'Glass workshop', 9.4, 13, 3.8, -0.8, 1.7,
  [TABLES.glass, TABLES.pump, { x: -3.4, z: -10.8, width: 1.55, depth: 1.3 }], [
    stop('street', 'Street', 1.9, 7.6, [-0.8, 2.35, 0]),
    stop('entry', 'Threshold', -0.8, -1.2, [-0.8, 1.45, -5.7]),
    stop('glass', 'Glass bench', -2.66, -3.6, [-2.6, TABLE_Y + TUBE_Y, -5], 0.72),
    stop('pump', 'Mercury pump', 1.65, -7.35, [1.65, 1.41, -8.9], 1.65),
    stop('portal', 'Street passage', 5.15, 3.0, [5.15, 1.4, 1.55]),
  ])
const cabinet = room('bonn-cabinet', 'Physikalisches Kabinett', 'Palace forecourt', 'Optical cabinet', 16, 15.3, 5.1, 0, 2.6,
  [TABLES.optics, TABLES.ledger], [
    stop('street', 'Forecourt', 2.6, 10.7, [0, 3.2, 0]),
    stop('entry', 'Threshold', 0, -1.65, [0, 1.5, -7.8]),
    stop('coil', 'Induction coil', 0.40, -6.15, [0.62, 1.20, -7.8], 2.65),
    stop('spectra', 'Prism & magnet', 1.95, -6.4, [TABLES.optics.x + TUBE_X, TABLE_Y + TUBE_Y, -7.8], 0.89),
    stop('ledger', 'Research ledger', -4.65, -10.15, [-4.7, 0.97, -11.7], 1.6),
    stop('portal', 'Street passage', 6.1, 4.1, [6.1, 1.4, 2.65]),
  ])
export const VENUES = { 'geissler-workshop': workshop, 'bonn-cabinet': cabinet }
export type Venue = typeof workshop
export const isBench = (id: StopId): id is Bench => id !== 'street' && id !== 'entry' && id !== 'portal'
