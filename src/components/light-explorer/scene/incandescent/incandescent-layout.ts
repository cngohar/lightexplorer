import type { CampusPoint } from '../campus/campus-position'
import { SLOTS, STATIONS, type Action, type StationId } from '../edison/factory-work'

type Footprint = CampusPoint & { width: number; depth: number }

/**
 * Full-scale 1936 Lamp Engineering Works (140 m × 114 m Interpretive / Composite Estate).
 * Sized to realistic 1930s daylight-factory bays (32–46 m halls) separated by freight
 * rail avenues, furnace/acid hazard setbacks, and a Nela Park–proportioned quadrangle
 * with reflecting pool. Historically, GE distributed these four operations across
 * Cleveland Wire Works (Euclid), New Pitney (1133 E. 152nd St.), Euclid Lamp Works
 * (1814 E. 45th St.), and Nela Park (NRHP #75001365).
 */
export const INC_BUILDINGS = {
  shop: {
    name: 'Wire, Coiling & Acid-Etch Wing (32 m Bay)',
    sign: 'CLEVELAND WIRE BAY · COILING & ACID',
    x: 44,
    z: -2,
    width: 32,
    depth: 16,
    turn: -1,
  },
  glass: {
    name: 'Glass, Frosting & Stem Wing (32 m Bay)',
    sign: 'NEW PITNEY BAY · FROSTING & STEM',
    x: -44,
    z: -2,
    width: 32,
    depth: 16,
    turn: 1,
  },
  assembly: {
    name: 'Main Sealex & Assembly Hall (46 m Daylight Hall)',
    sign: 'EUCLID BAY · SEALEX, AUTOMOUNT & BASING',
    x: 0,
    z: -26,
    width: 46,
    depth: 16,
    turn: 0,
  },
  lab: {
    name: 'Photometry, Aging & Archive Hall (34 m Quad Wing)',
    sign: 'NELA QUAD BAY · PHOTOMETRY & ARCHIVE',
    x: 0,
    z: 36,
    width: 34,
    depth: 14,
    turn: 2,
  },
} as const

export const INC_POOL = { x: 0, z: 16.5, radius: 4.5 } as const

// Exterior industrial estate structures along the north rail spur & quadrangle flanks.
export const INC_ANNEXES = {
  manifoldHouse: {
    name: 'Argon–Nitrogen Separation & Manifold House',
    x: -42,
    z: -29,
    width: 14,
    depth: 10,
  },
  powerhouse: {
    name: 'H₂ Cracker & Steam Powerhouse',
    x: 42,
    z: -29,
    width: 14,
    depth: 10,
  },
  culletSilos: {
    name: 'Glass Batch & Cullet Silos',
    x: -56,
    z: 22,
    width: 16,
    depth: 12,
  },
  wireMillAnnex: {
    name: 'Swaging & Diamond-Die Drawing Annex',
    x: 56,
    z: 22,
    width: 16,
    depth: 12,
  },
  lightingInstitute: {
    name: 'Lighting Institute Pavilion (1933 Conversion)',
    x: -29,
    z: 36,
    width: 14,
    depth: 11,
  },
  gatehouse: {
    name: 'East Drive Gatehouse',
    x: 26,
    z: 36,
    width: 7,
    depth: 5,
  },
  shippingDock: {
    name: 'North Trunk Rail Freight Warehouse',
    x: 0,
    z: -49,
    width: 58,
    depth: 8,
  },
} as const

export type IncBuilding = keyof typeof INC_BUILDINGS
export type IncAnnex = keyof typeof INC_ANNEXES
export type IncRoom = IncBuilding | 'yard'
export const BUILDING_IDS = Object.keys(INC_BUILDINGS) as IncBuilding[]
export const ANNEX_IDS = Object.keys(INC_ANNEXES) as IncAnnex[]

export const INC_START: CampusPoint = { x: 0, z: 4 }
export const INC_BOUNDS = { left: -70, right: 70, north: -60, south: 54 }

export const INC_BENCHES = {
  filament: { x: 47.5, z: -8.5, room: 'shop', side: -1 },
  stores: { x: 47.5, z: 4.5, room: 'shop', side: -1 },
  glass: { x: -47.5, z: -8.5, room: 'glass', side: 1 },
  stem: { x: -47.5, z: 4.5, room: 'glass', side: 1 },
  assembly: { x: -4.5, z: -26.5, room: 'assembly', side: 1 },
  test: { x: -8.5, z: 36.0, room: 'lab', side: 1 },
} as const

export type IncBench = keyof typeof INC_BENCHES
export const INC_BENCH_IDS = Object.keys(INC_BENCHES) as IncBench[]

export const INC_FOCUSES = {
  winding: {
    name: 'Two-Pass Mandrel & H₂ Furnace Bench',
    room: 'shop',
    x: INC_BENCHES.filament.x,
    z: INC_BENCHES.filament.z,
    stand: { x: 46.12, z: -8.5 },
  },
  acid: {
    name: 'Acid Mandrel-Etch & Wash Hood',
    room: 'shop',
    x: INC_BENCHES.stores.x,
    z: INC_BENCHES.stores.z,
    stand: { x: 46.12, z: 4.5 },
  },
  frosting: {
    name: 'Pipkin Inside-Frosting Bay',
    room: 'glass',
    x: INC_BENCHES.glass.x,
    z: INC_BENCHES.glass.z,
    stand: { x: -46.12, z: -8.5 },
  },
  stem: {
    name: 'Tipless Dumet Stem Press',
    room: 'glass',
    x: INC_BENCHES.stem.x,
    z: INC_BENCHES.stem.z,
    stand: { x: -46.12, z: 4.5 },
  },
  assembly: {
    name: 'Automount, Rotary Sealex & Basing Line',
    room: 'assembly',
    x: INC_BENCHES.assembly.x,
    z: INC_BENCHES.assembly.z,
    stand: { x: -3.12, z: -26.5 },
  },
  test: {
    name: 'Photometry & Coil Comparison Bench',
    room: 'lab',
    x: INC_BENCHES.test.x,
    z: INC_BENCHES.test.z,
    stand: { x: -7.12, z: 36.0 },
  },
  archive: {
    name: 'Cleveland Ecosystem & 1936 Archive Desk',
    room: 'lab',
    x: 8.5,
    z: 36.0,
    stand: { x: 6.4, z: 36.0 },
  },
} as const

export type IncFocus = keyof typeof INC_FOCUSES
export const FOCUS_IDS = Object.keys(INC_FOCUSES) as IncFocus[]

function inside(point: CampusPoint, rect: Footprint) {
  return Math.abs(point.x - rect.x) <= rect.width / 2 && Math.abs(point.z - rect.z) <= rect.depth / 2
}

function footprint(id: IncBuilding): Footprint {
  const { x, z, width, depth, turn } = INC_BUILDINGS[id]
  return { x, z, width: turn % 2 ? depth : width, depth: turn % 2 ? width : depth }
}

export function incDoor(id: IncBuilding, outside = false): CampusPoint {
  const { x, z, turn, depth } = INC_BUILDINGS[id]
  const offset = depth / 2 + (outside ? 0.85 : -0.85)
  return { x: x + offset * Math.sin(turn * Math.PI / 2), z: z + offset * Math.cos(turn * Math.PI / 2) }
}

const walls = BUILDING_IDS.map((id) => ({ id, ...footprint(id) }))
const furniture: Footprint[] = [
  ...INC_BENCH_IDS.map((id) => ({ ...INC_BENCHES[id], width: 1.55, depth: 2.3 })),
  { x: INC_FOCUSES.archive.x, z: INC_FOCUSES.archive.z, width: 1.55, depth: 2.3 },
]
const poolBox: Footprint = { x: INC_POOL.x, z: INC_POOL.z, width: INC_POOL.radius * 2 + 0.8, depth: INC_POOL.radius * 2 + 0.8 }
const annexBoxes: Footprint[] = [...ANNEX_IDS.map((id) => INC_ANNEXES[id]), poolBox]

const obstacles = [
  ...furniture.map((piece) => ({ ...piece, width: piece.width + 0.46, depth: piece.depth + 0.46 })),
  ...annexBoxes.map((piece) => ({ ...piece, width: piece.width + 0.4, depth: piece.depth + 0.4 })),
  ...BUILDING_IDS.flatMap((id) => {
    const building = INC_BUILDINGS[id]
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
    const doorway = 1.15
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

export function incRoomAt(point: CampusPoint): IncRoom {
  return walls.find((wall) => inside(point, wall))?.id ?? 'yard'
}

function withinIncBounds(point: CampusPoint) {
  const { x, z } = point
  const { left, right, north, south } = INC_BOUNDS
  return x >= left && x <= right && z >= north && z <= south
}

export function canWalkInc(point: CampusPoint) {
  return withinIncBounds(point) && !obstacles.some((piece) => inside(point, piece))
}

function axisInterval(from: number, delta: number, center: number, half: number) {
  if (delta === 0) return Math.abs(from - center) <= half ? [-Infinity, Infinity] : [Infinity, -Infinity]
  const low = (center - half - from) / delta
  const high = (center + half - from) / delta
  return [Math.min(low, high), Math.max(low, high)]
}

export function incSegment(from: CampusPoint, to: CampusPoint) {
  if (!withinIncBounds(to)) return false
  const dx = to.x - from.x
  const dz = to.z - from.z
  return obstacles.every(({ x, z, width, depth }) => {
    const [enterX, exitX] = axisInterval(from.x, dx, x, width / 2)
    const [enterZ, exitZ] = axisInterval(from.z, dz, z, depth / 2)
    return Math.max(0, enterX, enterZ) > Math.min(1, exitX, exitZ)
  })
}

export function stepInc(from: CampusPoint, to: CampusPoint) {
  if (incSegment(from, to)) return to
  const alongX = { x: to.x, z: from.z }
  if (incSegment(from, alongX)) return alongX
  const alongZ = { x: from.x, z: to.z }
  return incSegment(from, alongZ) ? alongZ : from
}

const corners = ({ x, z, width, depth }: Footprint) => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
  x: x + sx * (width / 2 + 0.55),
  z: z + sz * (depth / 2 + 0.55),
})))

const WAYPOINTS = [
  ...BUILDING_IDS.flatMap((id) => [incDoor(id), incDoor(id, true), ...corners(footprint(id))]),
  ...annexBoxes.flatMap(corners),
  ...furniture.flatMap(corners),
].filter(canWalkInc)

export function routeInc(from: CampusPoint, to: CampusPoint): CampusPoint[] {
  if (!canWalkInc(to)) return []
  if (incSegment(from, to)) return [to]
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
      if (distance < costs[index] && incSegment(point, next)) {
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

export function incStationOrigin(station: StationId): [number, number, number] {
  const bench = INC_BENCHES[station as IncBench]
  return [bench.x - STATIONS[station].x, 0, bench.z - STATIONS[station].z]
}

export function incWorkSpot({ slot }: Action): CampusPoint {
  const { station, point } = SLOTS[slot]
  const bench = INC_BENCHES[station as IncBench]
  return { x: bench.x + bench.side * 1.38, z: incStationOrigin(station)[2] + point[2] }
}
