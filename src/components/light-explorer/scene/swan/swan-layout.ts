import { LIT_PHIL, THEATRE_DEPTH, UNDERHILL_OUTLINE, WORKROOM } from '@/data/swan-survey'
import type { SwanVenue } from '@/lib/store/types'
import { walkingGrid } from '../campus/walking-grid'
import { canStandIn, clearsFixtures, interiorWall, point, shellWalls, type Obstacle, type Point, type Vec } from '../delarue/delarue-layout'

export type Station = 'burners' | 'pump' | 'lecture' | 'switchboard'
export type StopId = Station | 'entry' | 'hall'
export type Stop = { id: StopId; name: string; eye: Point; look: Vec; width?: number }
// Tree positions are a reconstruction of the grounds around the surveyed house.
export const GARDEN_TREES = [[26, -26, 8.5], [36, -16, 9.2], [-30, 8, 6.8], [-33, -6, 10.1],
  [-18, -32, 7.0], [-3, -31, 8.6], [12, -32, 9.0], [-30, 17, 9.0], [31, 26, 8.2], [40, 9, 7.6]] as const
export const TABLE_Y = 0.86
export const TABLES = {
  burners: { x: -15.8, z: -18.45, width: 2.65, depth: 0.82 },
  pump: { x: 1.25, z: -6.35, width: 2.7, depth: 0.94 },
  lecture: { x: -1.7, z: -26.75, width: 2.4, depth: 0.83 },
  switchboard: { x: 2.9, z: -26.75, width: 2.25, depth: 0.86 },
} satisfies Record<Station, Obstacle>
export const SEAT_ROWS = Array.from({ length: 13 }, (_, row) => ({
  z: -6.5 - row * 1.18, height: 0.15 + (12 - row) * 0.185,
}))
export const SEAT_BANKS = [-1, 1].map(side => ({ x: side * LIT_PHIL.width * 0.25, width: LIT_PHIL.width / 2 - 2.2 }))
const seating = SEAT_BANKS.map(({ x, width }) => ({ x, width, z: (SEAT_ROWS[0].z + SEAT_ROWS[12].z) / 2, depth: 15.4 }))
function bench(id: Station, name: string, width: number, lookHeight: number, offsetX = 0): Stop {
  const { x, z } = TABLES[id]
  return { id, name, eye: point(x + offsetX, z + 1.35), look: [x + offsetX, TABLE_Y + lookHeight, z], width }
}
function rectangle(width: number, depth: number) {
  return [point(-width / 2, 0), point(width / 2, 0), point(width / 2, -depth), point(-width / 2, -depth)]
}
function makeVenue(id: SwanVenue, outline: Point[], height: number, door: number, doorWidth: number, streetWidth: number,
  obstacles: Obstacle[], stops: Stop[]) {
  const walls = shellWalls(outline, door, doorWidth, height)
  if (id === 'rock-ferry') walls.push(interiorWall(door - doorWidth / 2, 0, door + doorWidth / 2, 0, height))
  const canStand = (p: Point) => {
    if (id === 'underhill') return p.x >= -27 && p.x <= 33 && p.z >= -24 && p.z <= streetWidth && clearsFixtures(p, walls, obstacles)
    return (id !== 'rock-ferry' || p.z < 0) && canStandIn({ outline, door, doorWidth, streetWidth, obstacles, walls }, p)
  }
  return { id, outline, height, door, doorWidth, streetWidth, walls, stops, routes: { canStand, ...walkingGrid(canStand) } }
}
export const VENUES = {
  underhill: makeVenue('underhill', UNDERHILL_OUTLINE, 3.1, 0, 1.7, 20,
    [TABLES.burners, ...GARDEN_TREES.map(([x, z]) => ({ x, z, width: 0.4, depth: 0.4 }))], [
      { id: 'entry', name: 'North entrance', eye: point(11.4, 15), look: [-2, 4.3, -5] },
      bench('burners', 'Burner bench', 1.7, 0.16),
    ]),
  'rock-ferry': makeVenue('rock-ferry', rectangle(WORKROOM.width, WORKROOM.depth), 3.7, 0, 1.5, 0,
    [TABLES.pump, { x: -2.45, z: -8.45, width: 1.65, depth: 1.0 }, { x: -3.92, z: -5.7, width: 0.43, depth: 4.0 }], [
      { id: 'entry', name: 'Workroom', eye: point(-1.1, -2.3), look: [1.1, 1.5, -6.4] },
      bench('pump', 'Sprengel pump', 2.4, 0.56),
    ]),
  'lit-phil': makeVenue('lit-phil', rectangle(LIT_PHIL.width, THEATRE_DEPTH), 7.0, 0, 3.1, 18,
    [...seating, TABLES.lecture, TABLES.switchboard, ...[-3.28, -1.89, 1.89, 3.28].map(x => ({ x, z: 1.59, width: 0.79, depth: 0.79 }))], [
      { id: 'entry', name: 'Westgate Road', eye: point(-4.75, 15.2), look: [0, 4.7, -0.6] },
      { id: 'hall', name: 'Theatre aisle', eye: point(0.15, -27.85), look: [0, 3.55, -9.5] },
      bench('lecture', '1879 lecture bench', 0.37, 0.085),
      bench('switchboard', '1880 hall switchboard', 1.6, 0.18),
    ]),
}
export type Venue = typeof VENUES[SwanVenue]
export const isStation = (id: StopId): id is Station => id in TABLES
