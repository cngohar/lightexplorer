import type { CampusPoint } from '../campus/campus-position'
import { SLOTS, STATIONS, type Action, type StationId } from '../edison/factory-work'

type Footprint = CampusPoint & { width: number; depth: number }

export const HID_BUILDINGS = {
  engineering: { name: 'Engineering Building', sign: 'ENGINEERING', x: 0, z: -13.5, width: 16.5, depth: 8, turn: 0 },
  advertising: { name: 'Advertising Building', sign: 'ADVERTISING', x: 16.5, z: 0, width: 13, depth: 7.8, turn: -1 },
  laboratory: { name: 'Lamp Laboratory', sign: 'LAMP LABORATORY', x: 0, z: 14.1, width: 21, depth: 9.2, turn: 2 },
  institute: { name: 'Lighting Institute', sign: 'LIGHTING INSTITUTE', x: -16.5, z: 0, width: 13.5, depth: 8, turn: 1 },
  research: { name: 'Niskayuna Research Annex', sign: 'NISKAYUNA, NY · OFF-SITE EXHIBIT', x: 32, z: -13, width: 12, depth: 7.5, turn: -1 },
} as const

export type HidBuilding = keyof typeof HID_BUILDINGS
export type HidRoom = HidBuilding | 'yard'
export const BUILDING_IDS = Object.keys(HID_BUILDINGS) as HidBuilding[]
export const HID_START = { x: -5.6, z: 5.3 }
export const POOL_RADIUS = 4.05
export const HID_BOUNDS = { left: -25, right: 39, north: -21, south: 22 }

export const HID_BENCHES = {
  stores: { x: -4, z: -13.5, room: 'engineering', side: 1 },
  assembly: { x: 3.8, z: -13.5, room: 'engineering', side: -1 },
  test: { x: -2.8, z: 13.8, room: 'laboratory', side: 1 },
} as const
export type HidBench = keyof typeof HID_BENCHES
export const HID_BENCH_IDS = Object.keys(HID_BENCHES) as HidBench[]
export const HID_COMPARE_TABLE = { width: 2.78, depth: 2.12 }

export const HID_FOCUSES = {
  institute: { name: 'Institute Records Desk', room: 'institute', x: -16.5, z: -0.5, stand: { x: -16.5, z: 1 } },
  research: { name: 'Ceramics Research Bench', room: 'research', x: 31, z: -13, stand: { x: 31, z: -11.4 } },
  assembly: { name: 'Lamp Assembly Bench', ...HID_BENCHES.assembly, stand: { x: 2.4, z: -13.5 } },
  exhibit: { name: 'Public Debut Exhibit', room: 'advertising', x: 16.3, z: 0, stand: { x: 16.3, z: 1.6 } },
  test: { name: 'Photometric Test Bay', ...HID_BENCHES.test, stand: { x: -1.43, z: 13.8 } },
  compare: { name: 'Lamp Comparison Bench', room: 'laboratory', x: 0.59, z: 13.18, stand: { x: 0.59, z: 14.65 } },
  endurance: { name: 'Endurance Bay', room: 'laboratory', x: 4, z: 13.5, stand: { x: 4, z: 15 } },
  yard: { name: 'Test Yard Floodlight', room: 'yard', x: 5.8, z: 4.2, stand: { x: 4.8, z: 5 } },
} as const
export type HidFocus = keyof typeof HID_FOCUSES
export const FOCUS_IDS = Object.keys(HID_FOCUSES) as HidFocus[]

function inside(point: CampusPoint, rect: Footprint) {
  return Math.abs(point.x - rect.x) <= rect.width / 2 && Math.abs(point.z - rect.z) <= rect.depth / 2
}

function footprint(id: HidBuilding): Footprint {
  const { x, z, width, depth, turn } = HID_BUILDINGS[id]
  return { x, z, width: turn % 2 ? depth : width, depth: turn % 2 ? width : depth }
}

export function hidDoor(id: HidBuilding, outside = false): CampusPoint {
  const { x, z, turn, depth } = HID_BUILDINGS[id]
  const offset = depth / 2 + (outside ? 0.85 : -0.85)
  return { x: x + offset * Math.sin(turn * Math.PI / 2), z: z + offset * Math.cos(turn * Math.PI / 2) }
}

const walls = BUILDING_IDS.map((id) => ({ id, ...footprint(id) }))
const furniture: Footprint[] = [
  ...HID_BENCH_IDS.map((id) => ({ ...HID_BENCHES[id], width: 1.55, depth: 2.3 })),
  ...(['institute', 'research', 'exhibit', 'endurance'] as const).map((id) => ({ ...HID_FOCUSES[id], width: 2.5, depth: 1.15 })),
  { ...HID_FOCUSES.compare, ...HID_COMPARE_TABLE },
  { ...HID_FOCUSES.yard, width: 0.42, depth: 0.42 },
  ...[-10.6, 10.6].flatMap((x) => [-7.6, 7.6].map((z) => ({ x, z, width: 0.34, depth: 0.34 }))),
]

const obstacles = [
  ...furniture.map((piece) => ({ ...piece, width: piece.width + 0.46, depth: piece.depth + 0.46 })),
  ...BUILDING_IDS.flatMap((id) => {
    const building = HID_BUILDINGS[id]
    const angle = building.turn * Math.PI / 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const sideways = building.turn % 2 !== 0
    const wall = (across: number, front: number, width: number, depth: number) => ({
      x: building.x + across * cos + front * sin, z: building.z - across * sin + front * cos,
      width: sideways ? depth : width, depth: sideways ? width : depth,
    })
    const halfWidth = building.width / 2
    const halfDepth = building.depth / 2
    const doorway = 0.87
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

export function hidRoomAt(point: CampusPoint): HidRoom {
  return walls.find((wall) => inside(point, wall))?.id ?? 'yard'
}

function withinHidBounds(point: CampusPoint) {
  const { x, z } = point
  const { left, right, north, south } = HID_BOUNDS
  return x >= left && x <= right && z >= north && z <= south
}

export function canWalkHid(point: CampusPoint) {
  return withinHidBounds(point) && Math.hypot(point.x, point.z) > POOL_RADIUS + 0.3 && !obstacles.some((piece) => inside(point, piece))
}

function axisInterval(from: number, delta: number, center: number, half: number) {
  if (delta === 0) return Math.abs(from - center) <= half ? [-Infinity, Infinity] : [Infinity, -Infinity]
  const low = (center - half - from) / delta
  const high = (center + half - from) / delta
  return [Math.min(low, high), Math.max(low, high)]
}

export function hidSegment(from: CampusPoint, to: CampusPoint) {
  if (!withinHidBounds(to)) return false
  const dx = to.x - from.x
  const dz = to.z - from.z
  const square = dx * dx + dz * dz
  const nearest = square ? Math.max(0, Math.min(1, -(from.x * dx + from.z * dz) / square)) : 0
  if (Math.hypot(from.x + nearest * dx, from.z + nearest * dz) <= POOL_RADIUS + 0.3) return false
  return obstacles.every(({ x, z, width, depth }) => {
    const [enterX, exitX] = axisInterval(from.x, dx, x, width / 2)
    const [enterZ, exitZ] = axisInterval(from.z, dz, z, depth / 2)
    return Math.max(0, enterX, enterZ) > Math.min(1, exitX, exitZ)
  })
}

export function stepHid(from: CampusPoint, to: CampusPoint) {
  if (hidSegment(from, to)) return to
  const alongX = { x: to.x, z: from.z }
  if (hidSegment(from, alongX)) return alongX
  const alongZ = { x: from.x, z: to.z }
  return hidSegment(from, alongZ) ? alongZ : from
}

const corners = ({ x, z, width, depth }: Footprint) => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
  x: x + sx * (width / 2 + 0.52), z: z + sz * (depth / 2 + 0.52),
})))

const WAYPOINTS = [
  ...BUILDING_IDS.flatMap((id) => [hidDoor(id), hidDoor(id, true), ...corners(footprint(id))]),
  ...corners({ x: 0, z: 0, width: 2 * POOL_RADIUS, depth: 2 * POOL_RADIUS }),
  ...furniture.flatMap(corners),
].filter(canWalkHid)

export function routeHid(from: CampusPoint, to: CampusPoint): CampusPoint[] {
  if (!canWalkHid(to)) return []
  if (hidSegment(from, to)) return [to]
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
      if (distance < costs[index] && hidSegment(point, next)) {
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

export function hidStationOrigin(station: StationId): [number, number, number] {
  const bench = HID_BENCHES[station as HidBench]
  return [bench.x - STATIONS[station].x, 0, bench.z - STATIONS[station].z]
}

export function hidWorkSpot({ slot }: Action): CampusPoint {
  const { station, point } = SLOTS[slot]
  const bench = HID_BENCHES[station as HidBench]
  return { x: bench.x + bench.side * 1.38, z: hidStationOrigin(station)[2] + point[2] }
}
