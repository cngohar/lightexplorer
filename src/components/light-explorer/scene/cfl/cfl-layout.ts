import type { CampusPoint } from '../campus/campus-position'
import { SLOTS, STATIONS, type Action, type StationId } from '../edison/factory-work'

type Footprint = CampusPoint & { width: number; depth: number }

/**
 * Representative reconstruction of the Philips Terneuzen SL-production setting (c. 1989).
 * Layout is arranged for navigation; no dated 1980s room-by-room floor plan was recovered.
 */
export const CFL_BUILDINGS = {
  hall: { name: 'SL Production Hall (Reconstruction)', sign: 'PHILIPS TERNEUZEN · SL HALL', x: 0, z: -6.5, width: 16, depth: 8, turn: 0 },
  testbay: { name: 'Lamp Test & Fit Bay', sign: 'LAMP TEST & FIT', x: -13.5, z: 3.5, width: 10.5, depth: 8, turn: 1 },
  warehouse: { name: '1985 Lamp Warehouse', sign: '1985 WAREHOUSE · DISPATCH', x: 13.5, z: 3.5, width: 10.5, depth: 8, turn: -1 },
} as const

export type CflBuilding = keyof typeof CFL_BUILDINGS
export type CflRoom = CflBuilding | 'yard'
export const BUILDING_IDS = Object.keys(CFL_BUILDINGS) as CflBuilding[]
export const CFL_START = { x: 0, z: 8.2 }
export const CFL_CART_SPOT = { x: 5.5, z: 7.4 }
export const CFL_BOUNDS = { left: -20, right: 20, north: -13, south: 14 }

export const CFL_BENCHES = {
  stores: { x: 2.8, z: -6.5, room: 'hall', side: 1 },
  assembly: { x: 6.4, z: -6.5, room: 'hall', side: -1 },
  test: { x: -14.8, z: 0.7, room: 'testbay', side: 1 },
} as const
export type CflBench = keyof typeof CFL_BENCHES
export const CFL_BENCH_IDS = Object.keys(CFL_BENCHES) as CflBench[]

export const CFL_FOCUSES = {
  paths: { name: 'Compact Lamp Design Paths', room: 'hall', x: -5.4, z: -7.8, stand: { x: -5.4, z: -6.2 } },
  engineering: { name: 'PL-Line Engineering Desk', room: 'hall', x: -1.2, z: -8.2, stand: { x: -1.2, z: -6.6 } },
  assembly: { name: 'SL Assembly Workcell', ...CFL_BENCHES.assembly, stand: { x: 5.02, z: -6.5 } },
  test: { name: 'SL-18 Test & Spec Bench', ...CFL_BENCHES.test, stand: { x: -13.42, z: 0.7 } },
  fit: { name: 'Household Holder Fit Station', room: 'testbay', x: -14.6, z: 6.1, stand: { x: -14.6, z: 4.6 } },
  dispatch: { name: 'Warehouse & Adoption Desk', room: 'warehouse', x: 14.3, z: 3.5, stand: { x: 12.2, z: 3.5 } },
} as const
export type CflFocus = keyof typeof CFL_FOCUSES
export const FOCUS_IDS = Object.keys(CFL_FOCUSES) as CflFocus[]

function inside(point: CampusPoint, rect: Footprint) {
  return Math.abs(point.x - rect.x) <= rect.width / 2 && Math.abs(point.z - rect.z) <= rect.depth / 2
}

function footprint(id: CflBuilding): Footprint {
  const { x, z, width, depth, turn } = CFL_BUILDINGS[id]
  return { x, z, width: turn % 2 ? depth : width, depth: turn % 2 ? width : depth }
}

export function cflDoor(id: CflBuilding, outside = false): CampusPoint {
  const { x, z, turn, depth } = CFL_BUILDINGS[id]
  const offset = depth / 2 + (outside ? 0.85 : -0.85)
  return { x: x + offset * Math.sin(turn * Math.PI / 2), z: z + offset * Math.cos(turn * Math.PI / 2) }
}

const walls = BUILDING_IDS.map((id) => ({ id, ...footprint(id) }))
const furniture: Footprint[] = [
  ...CFL_BENCH_IDS.map((id) => ({ ...CFL_BENCHES[id], width: 1.55, depth: 2.3 })),
  ...(['paths', 'engineering', 'fit', 'dispatch'] as const).map((id) => ({ ...CFL_FOCUSES[id], width: 2.5, depth: 1.15 })),
  { ...CFL_CART_SPOT, width: 1.35, depth: 0.85 },
]

const obstacles = [
  ...furniture.map((piece) => ({ ...piece, width: piece.width + 0.46, depth: piece.depth + 0.46 })),
  ...BUILDING_IDS.flatMap((id) => {
    const building = CFL_BUILDINGS[id]
    const angle = building.turn * Math.PI / 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const sideways = building.turn % 2 !== 0
    const wall = (across: number, front: number, width: number, depth: number) => ({
      x: building.x + across * cos + front * sin,
      z: building.z - across * sin + front * cos,
      width: sideways ? depth : width,
      depth: sideways ? width : depth,
    })
    const halfWidth = building.width / 2
    const halfDepth = building.depth / 2
    const doorway = 0.9
    const wing = halfWidth + 0.25 - doorway
    return [
      wall(0, -halfDepth, building.width + 0.5, 0.5),
      wall(-halfWidth, 0, 0.5, building.depth + 0.5),
      wall(halfWidth, 0, 0.5, building.depth + 0.5),
      wall(-doorway - wing / 2, halfDepth, wing, 0.5),
      wall(doorway + wing / 2, halfDepth, wing, 0.5),
    ]
  }),
]

export function cflRoomAt(point: CampusPoint): CflRoom {
  return walls.find((wall) => inside(point, wall))?.id ?? 'yard'
}

function withinCflBounds(point: CampusPoint) {
  const { x, z } = point
  const { left, right, north, south } = CFL_BOUNDS
  return x >= left && x <= right && z >= north && z <= south
}

export function canWalkCfl(point: CampusPoint) {
  return withinCflBounds(point) && !obstacles.some((piece) => inside(point, piece))
}

function axisInterval(from: number, delta: number, center: number, half: number) {
  if (delta === 0) return Math.abs(from - center) <= half ? [-Infinity, Infinity] : [Infinity, -Infinity]
  const low = (center - half - from) / delta
  const high = (center + half - from) / delta
  return [Math.min(low, high), Math.max(low, high)]
}

export function cflSegment(from: CampusPoint, to: CampusPoint) {
  if (!withinCflBounds(to)) return false
  const dx = to.x - from.x
  const dz = to.z - from.z
  return obstacles.every(({ x, z, width, depth }) => {
    const [enterX, exitX] = axisInterval(from.x, dx, x, width / 2)
    const [enterZ, exitZ] = axisInterval(from.z, dz, z, depth / 2)
    return Math.max(0, enterX, enterZ) > Math.min(1, exitX, exitZ)
  })
}

export function stepCfl(from: CampusPoint, to: CampusPoint) {
  if (cflSegment(from, to)) return to
  const alongX = { x: to.x, z: from.z }
  if (cflSegment(from, alongX)) return alongX
  const alongZ = { x: from.x, z: to.z }
  return cflSegment(from, alongZ) ? alongZ : from
}

const corners = ({ x, z, width, depth }: Footprint) => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
  x: x + sx * (width / 2 + 0.52),
  z: z + sz * (depth / 2 + 0.52),
})))

const WAYPOINTS = [
  ...BUILDING_IDS.flatMap((id) => [cflDoor(id), cflDoor(id, true), ...corners(footprint(id))]),
  ...furniture.flatMap(corners),
].filter(canWalkCfl)

export function routeCfl(from: CampusPoint, to: CampusPoint): CampusPoint[] {
  if (!canWalkCfl(to)) return []
  if (cflSegment(from, to)) return [to]
  const points = [from, ...WAYPOINTS, to]
  const end = points.length - 1
  const open = new Set(points.keys())
  const costs = points.map(() => Infinity)
  const previous = points.map(() => -1)
  costs[0] = 0
  for (let current = 0; current !== end;) {
    open.delete(current)
    const point = points[current]
    let best = -1
    for (const index of open) {
      const next = points[index]
      const distance = costs[current] + Math.hypot(next.x - point.x, next.z - point.z)
      if (distance < costs[index] && cflSegment(point, next)) {
        costs[index] = distance
        previous[index] = current
      }
      if (best === -1 || costs[index] < costs[best]) best = index
    }
    if (best === -1 || !Number.isFinite(costs[best])) return []
    current = best
  }
  const path: CampusPoint[] = []
  for (let index = end; index > 0; index = previous[index]) path.unshift(points[index])
  return path
}

export function cflStationOrigin(station: StationId): [number, number, number] {
  const bench = CFL_BENCHES[station as CflBench]
  return [bench.x - STATIONS[station].x, 0, bench.z - STATIONS[station].z]
}

export function cflWorkSpot({ slot }: Action): CampusPoint {
  const { station, point } = SLOTS[slot]
  const bench = CFL_BENCHES[station as CflBench]
  return { x: bench.x + bench.side * 1.38, z: cflStationOrigin(station)[2] + point[2] }
}
