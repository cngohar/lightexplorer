import type { CampusPoint } from '../campus/campus-position'

type Footprint = CampusPoint & { width: number; depth: number }

/**
 * Full-scale interpretive solid-state-lighting research & verification campus.
 * Grounded in Nichia's documented Anan headquarters and Tokushima Research Center
 * (491 Oka, Kaminaka-cho, Anan-shi) and pre-1989 phosphor manufacturing heritage.
 * Because no dated 1990s laboratory floor plan was recovered, building footprints
 * and room adjacency are reconstructed for navigation. The U.S. DOE L Prize
 * and Lighting Facts test bay is placed in a separate off-site annex wing.
 */
export const LED_BUILDINGS = {
  origin: {
    name: 'Origins & Indicator Gallery (1962–1989)',
    sign: 'ORIGINS GALLERY · 1962–1989',
    x: -24,
    z: 4,
    width: 16,
    depth: 16,
    turn: 1,
  },
  research: {
    name: 'Anan Nitride & White-Light Hall (491 Oka Reconstruction)',
    sign: 'TOKUSHIMA RESEARCH HALL · ANAN',
    x: -4,
    z: -20,
    width: 38,
    depth: 14,
    turn: 0,
  },
  annex: {
    name: 'U.S. DOE Verification & L Prize Annex (Off-Site Exhibit)',
    sign: 'OFF-SITE · U.S. DOE L PRIZE ANNEX',
    x: 31,
    z: 4,
    width: 16,
    depth: 18,
    turn: -1,
  },
} as const

export const LED_ANNEXES = {
  phosphorPlant: {
    name: 'Anan Phosphor & Fine-Chemicals Plant (1956+ Heritage)',
    x: -33,
    z: -19,
    width: 14,
    depth: 18,
  },
  adminBlock: {
    name: '491 Oka Headquarters & Reception Block (Reconstruction)',
    x: 29.5,
    z: -20,
    width: 15,
    depth: 12,
  },
  cleanroomSpine: {
    name: 'MOCVD Epitaxy & HVAC Utility Wing',
    x: -4,
    z: -30.5,
    width: 24,
    depth: 5,
  },
  signalPavilion: {
    name: '1994–1995 Signal & Display Context Wing',
    x: -25,
    z: 22,
    width: 16,
    depth: 10,
  },
  gatehouse: {
    name: 'Kaminaka-cho Gatehouse',
    x: 16,
    z: 24,
    width: 5,
    depth: 4,
  },
} as const

export type LedBuilding = keyof typeof LED_BUILDINGS
export type LedAnnex = keyof typeof LED_ANNEXES
export type LedRoom = LedBuilding | 'yard'
export const BUILDING_IDS = Object.keys(LED_BUILDINGS) as LedBuilding[]
export const ANNEX_IDS = Object.keys(LED_ANNEXES) as LedAnnex[]

export const LED_START: CampusPoint = { x: -4, z: 8 }
export const LED_BOUNDS = { left: -46, right: 50, north: -36, south: 36 }

export const LED_FOCUSES = {
  origin: {
    name: 'Origins & Indicator Exhibit',
    room: 'origin',
    x: -27.5,
    z: 4,
    stand: { x: -24.4, z: 4 },
  },
  nitride: {
    name: 'Nitride Crystal & MOCVD Bench',
    room: 'research',
    x: -15.5,
    z: -22.5,
    stand: { x: -15.5, z: -19.2 },
  },
  whitelight: {
    name: 'White-Light Conversion Bench',
    room: 'research',
    x: -4,
    z: -22.5,
    stand: { x: -4, z: -19.2 },
  },
  package: {
    name: 'Package & Systems Workshop',
    room: 'research',
    x: 7.5,
    z: -22.5,
    stand: { x: 7.5, z: -19.2 },
  },
  photometry: {
    name: 'Photometric Test Bay (L Prize)',
    room: 'annex',
    x: 34.2,
    z: 4,
    stand: { x: 30.8, z: 4 },
  },
  yardDemo: {
    name: 'Directional Application Yard',
    room: 'yard',
    x: -4,
    z: 18.5,
    stand: { x: -4, z: 15.2 },
  },
} as const

export type LedFocus = keyof typeof LED_FOCUSES
export const FOCUS_IDS = Object.keys(LED_FOCUSES) as LedFocus[]

const BENCH_FOOTPRINTS: Record<LedFocus, { width: number; depth: number }> = {
  origin: { width: 2.0, depth: 3.4 },
  nitride: { width: 3.4, depth: 1.6 },
  whitelight: { width: 3.2, depth: 1.6 },
  package: { width: 3.2, depth: 1.6 },
  photometry: { width: 2.0, depth: 3.4 },
  yardDemo: { width: 2.8, depth: 1.6 },
}

function inside(point: CampusPoint, rect: Footprint) {
  return Math.abs(point.x - rect.x) <= rect.width / 2 && Math.abs(point.z - rect.z) <= rect.depth / 2
}

function footprint(id: LedBuilding): Footprint {
  const { x, z, width, depth, turn } = LED_BUILDINGS[id]
  return { x, z, width: turn % 2 ? depth : width, depth: turn % 2 ? width : depth }
}

export function ledDoor(id: LedBuilding, outside = false): CampusPoint {
  const { x, z, turn, depth } = LED_BUILDINGS[id]
  const offset = depth / 2 + (outside ? 0.95 : -0.95)
  return {
    x: x + offset * Math.sin((turn * Math.PI) / 2),
    z: z + offset * Math.cos((turn * Math.PI) / 2),
  }
}

const walls = BUILDING_IDS.map((id) => ({ id, ...footprint(id) }))
const furniture: Footprint[] = [
  ...FOCUS_IDS.map((id) => ({
    x: LED_FOCUSES[id].x,
    z: LED_FOCUSES[id].z,
    ...BENCH_FOOTPRINTS[id],
  })),
  // Central reflecting basin
  { x: -4, z: -2.5, width: 5.2, depth: 2.6 },
]
const annexBoxes: Footprint[] = ANNEX_IDS.map((id) => LED_ANNEXES[id])

const obstacles: Footprint[] = [
  ...furniture.map((piece) => ({ ...piece, width: piece.width + 0.5, depth: piece.depth + 0.5 })),
  ...annexBoxes.map((piece) => ({ ...piece, width: piece.width + 0.45, depth: piece.depth + 0.45 })),
  ...BUILDING_IDS.flatMap((id) => {
    const building = LED_BUILDINGS[id]
    const angle = (building.turn * Math.PI) / 2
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
    const doorway = 1.2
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

export function ledRoomAt(point: CampusPoint): LedRoom {
  return walls.find((wall) => inside(point, wall))?.id ?? 'yard'
}

function withinLedBounds(point: CampusPoint) {
  const { x, z } = point
  const { left, right, north, south } = LED_BOUNDS
  return x >= left && x <= right && z >= north && z <= south
}

export function canWalkLed(point: CampusPoint) {
  return withinLedBounds(point) && !obstacles.some((piece) => inside(point, piece))
}

function axisInterval(from: number, delta: number, center: number, half: number) {
  if (delta === 0) return Math.abs(from - center) <= half ? [-Infinity, Infinity] : [Infinity, -Infinity]
  const low = (center - half - from) / delta
  const high = (center + half - from) / delta
  return [Math.min(low, high), Math.max(low, high)]
}

export function ledSegment(from: CampusPoint, to: CampusPoint) {
  if (!withinLedBounds(to)) return false
  const dx = to.x - from.x
  const dz = to.z - from.z
  return obstacles.every(({ x, z, width, depth }) => {
    const [enterX, exitX] = axisInterval(from.x, dx, x, width / 2)
    const [enterZ, exitZ] = axisInterval(from.z, dz, z, depth / 2)
    return Math.max(0, enterX, enterZ) > Math.min(1, exitX, exitZ)
  })
}

export function stepLed(from: CampusPoint, to: CampusPoint) {
  if (ledSegment(from, to)) return to
  const alongX = { x: to.x, z: from.z }
  if (ledSegment(from, alongX)) return alongX
  const alongZ = { x: from.x, z: to.z }
  return ledSegment(from, alongZ) ? alongZ : from
}

const corners = ({ x, z, width, depth }: Footprint) =>
  [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => ({
      x: x + sx * (width / 2 + 0.58),
      z: z + sz * (depth / 2 + 0.58),
    })),
  )

const WAYPOINTS = [
  ...BUILDING_IDS.flatMap((id) => [ledDoor(id), ledDoor(id, true), ...corners(footprint(id))]),
  ...annexBoxes.flatMap(corners),
  ...furniture.flatMap(corners),
].filter(canWalkLed)

export function routeLed(from: CampusPoint, to: CampusPoint): CampusPoint[] {
  if (!canWalkLed(to)) return []
  if (ledSegment(from, to)) return [to]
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
      if (distance < costs[index] && ledSegment(point, next)) {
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
