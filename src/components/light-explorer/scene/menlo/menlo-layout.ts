import { SLOTS, STATIONS, type Action, type StationId } from '../edison/factory-work'
import type { CampusPoint } from '../edison/campus-layout'

export const SITE = {
  lab: { name: 'Main Laboratory', x: 0, z: 0, w: 7.62, d: 30.48, floors: 2, wall: '#dbcdb0', evidence: 'Approximate position' },
  shop: { name: 'Machine Shop', x: 15, z: -41, w: 32, d: 10, floors: 1, wall: '#986154', evidence: 'Approximate position' },
  glass: { name: 'Glass House', x: 10, z: -22, w: 8, d: 6.6, floors: 1, wall: '#a77750', evidence: 'Approximate relationship' },
  office: { name: 'Office & Library', x: 29, z: 39, w: 7.4, d: 9.6, floors: 2, wall: '#a26958', evidence: 'Approximate position' },
  carbon: { name: 'Carbon Shed', x: -17, z: -26, w: 4.6, d: 4.2, floors: 1, wall: '#91724f', evidence: 'Interpretive position' },
  carpenter: { name: 'Carpenter Shed', x: -20, z: -10, w: 6, d: 4.6, floors: 1, wall: '#a68259', evidence: 'Interpretive position' },
  smith: { name: 'Blacksmith Shed', x: -16, z: 6, w: 5.2, d: 4.8, floors: 1, wall: '#88694d', evidence: 'Interpretive position' },
} as const
export type SiteBuilding = keyof typeof SITE
export const BUILDING_KEYS = Object.keys(SITE) as SiteBuilding[]
export const UPPER = 3.2
export const START = { x: 7, z: 24 }
export const CHRISTIE_X = 38
export const WOODBRIDGE_Z = 47
export const PRACTICE_WALL = 4
export const GENERATOR = { x: 24, z: -43.2 }
export const POLES = [{ x: 25, z: -34 }, { x: 17, z: -16 }, { x: 9, z: 3 }, { x: 9, z: 22 }, { x: 16, z: 40 }, { x: 37, z: 45 }]

export const WORKSTATIONS = {
  stores: { x: 6, z: -42.5, level: 0 },
  stem: { x: 7.7, z: -22.6, level: 0 },
  glass: { x: 12.3, z: -22.6, level: 0 },
  filament: { x: -2.1, z: -3.0, level: 1 },
  assembly: { x: 2.04, z: -2.2, level: 1 },
  vacuum: { x: 2.04, z: -6.1, level: 1 },
  test: { x: 1.65, z: -11.35, level: 1 },
} as const satisfies Record<StationId, CampusPoint>

export const INSPECT = {
  test: { x: 0.25, z: -9.9, level: 1 },
  vacuum: { x: 0.75, z: -4.8, level: 1 },
  filament: { x: -0.8, z: -2.75, level: 1 },
  trials: { x: -0.3, z: -0.7, level: 0 },
  office: { x: 28, z: 39, level: 0 },
  library: { x: 28, z: 39, level: 1 },
  carbon: { x: -17, z: -26, level: 0 },
  carpenter: { x: -20, z: -10, level: 0 },
  smith: { x: -16, z: 6, level: 0 },
  generator: { x: 24, z: -41, level: 0 },
} as const satisfies Record<string, CampusPoint>

export type MenloFocus = keyof typeof INSPECT
export type MenloRoom = SiteBuilding | 'yard' | 'upperLab' | 'library' | 'trials'
export const INSPECT_NAMES: Record<MenloFocus, string> = {
  test: 'Lamp inspection & test bench', vacuum: 'Vacuum experiment', filament: 'Filament materials',
  trials: 'Filament Trials', office: 'Office records', library: 'Library records',
  carbon: 'Soot collection display', carpenter: 'Carpenter’s tools', smith: 'Blacksmith’s tools', generator: 'Demonstration generator',
}

export function stationOrigin(id: StationId): [number, number, number] {
  const p = WORKSTATIONS[id]
  return [p.x - STATIONS[id].x, p.level * UPPER, p.z - STATIONS[id].z]
}

export function workStand(id: StationId, z: number = STATIONS[id].z): CampusPoint {
  const p = WORKSTATIONS[id]
  const side = Math.sign(STATIONS[id].x)
  return { x: p.x - side * (id === 'test' ? 1.9 : 1.3), z: p.z + z - STATIONS[id].z, level: p.level }
}

export function menloWorkSpot(action: Action) {
  const { station, point } = SLOTS[action.slot]
  return workStand(station, point[2])
}

export function sameLevel(a: CampusPoint, b: CampusPoint) {
  return (a.level ?? 0) === (b.level ?? 0)
}

export function nearWork(a: CampusPoint, b: CampusPoint, range = 0.93) {
  return sameLevel(a, b) && Math.hypot(a.x - b.x, a.z - b.z) <= range
}

export function stationRoom(id: StationId): MenloRoom {
  const building = STATIONS[id].building
  return building === 'lab' ? 'upperLab' : building
}

export function doorPoint(id: SiteBuilding, outside = false): CampusPoint {
  const { x, z, d } = SITE[id]
  return { x, z: z + d / 2 + (outside ? 1 : -1) }
}

export const STAIRS = {
  lab: { x: -2.3, bottom: 12.9, top: 7.3 },
  office: { x: 31.05, bottom: 42.75, top: 37.0 },
}
export const STAIR_HALF = 0.83

function inside(p: CampusPoint, rect: { x: number; z: number; w: number; d: number }, margin = 0) {
  return Math.abs(p.x - rect.x) <= rect.w / 2 + margin && Math.abs(p.z - rect.z) <= rect.d / 2 + margin
}

function stairsAt(p: CampusPoint) {
  return Object.values(STAIRS).find((s) => Math.abs(s.x - p.x) < STAIR_HALF && p.z >= s.top && p.z <= s.bottom)
}

export function stepOnCampus(from: CampusPoint, next: CampusPoint): CampusPoint {
  const stairs = stairsAt(next)
  const level = stairs ? Number(next.z < (stairs.top + stairs.bottom) / 2) : (from.level ?? 0)
  return { ...next, level }
}

export function floorHeight(p: CampusPoint) {
  const stair = stairsAt(p)
  return stair ? UPPER * (stair.bottom - p.z) / (stair.bottom - stair.top) : (p.level ?? 0) * UPPER
}

export function placeAt(p: CampusPoint): MenloRoom {
  const id = BUILDING_KEYS.find((key) => inside(p, SITE[key]))
  if (!id) return 'yard'
  if (id === 'lab') return p.level ? 'upperLab' : p.z < PRACTICE_WALL ? 'trials' : 'lab'
  return id === 'office' && p.level ? 'library' : id
}

export const ROOM_NAMES: Record<MenloRoom, string> = {
  ...Object.fromEntries(BUILDING_KEYS.map((id) => [id, SITE[id].name])) as Record<SiteBuilding, string>,
  yard: 'Menlo Park yard', upperLab: 'Main Laboratory · Upper hall', trials: 'Main Laboratory · Spare experiment room', library: 'Technical Library · Upstairs',
}

export const EXPERIMENT_BENCHES = {
  trialTable: { x: -0.6, z: -2.15, w: 2.9, d: 1.15, level: 0 },
  officeDesk: { x: 28.6, z: 36.5, w: 2.5, d: 1.05, level: 0 },
  libraryDesk: { x: 28.6, z: 36.5, w: 2.5, d: 1.05, level: 1 },
  batteryRack: { x: -2.1, z: -8.0, w: 1.2, d: 2.05, level: 1 },
}
const furniture = [
  ...Object.entries(WORKSTATIONS).map(([id, pt]) => ({ ...pt, w: id === 'test' ? 2.5 : 1.42, d: id === 'test' ? 1.75 : 2.58 })),
  ...Object.values(EXPERIMENT_BENCHES),
  { x: -2.6, z: -2.6, w: 0.94, d: 1.06, level: 0 },
  ...(['carbon', 'carpenter', 'smith'] as const).map((id) => ({ x: SITE[id].x, z: SITE[id].z - 1.28, w: 2.45, d: 0.65, level: 0 })),
  { ...GENERATOR, w: 2.8, d: 1.45, level: 0 },
  ...POLES.map((p) => ({ ...p, w: 0.18, d: 0.18, level: 0 })),
]

export function canWalkMenlo(p: CampusPoint) {
  if (p.x < -30 || p.x > 42 || p.z < -52 || p.z > 51) return false
  const key = BUILDING_KEYS.find((id) => inside(p, SITE[id], 0.33))
  const level = p.level ?? 0
  if (!key) return !level && !furniture.some((f) => !f.level && inside(p, f, 0.23))
  const b = SITE[key]
  const wall = !inside(p, b, -0.33)
  if (wall && (level || Math.abs(p.x - b.x) > 0.79 || p.z < b.z + b.d / 2 - 0.33)) return false
  if (level && b.floors === 1) return false
  if (key === 'lab' && !level && Math.abs(p.z - PRACTICE_WALL) < 0.28 && Math.abs(p.x) > 0.82) return false
  const stair = key === 'lab' || key === 'office' ? STAIRS[key] : undefined
  if (stair && Math.abs(stair.x - p.x) <= STAIR_HALF + 0.23 && p.z > stair.top && p.z < stair.bottom) {
    if (Math.abs(stair.x - p.x) >= STAIR_HALF - 0.24) return false
    const stairLevel = Number(p.z < (stair.top + stair.bottom) / 2)
    if (level !== stairLevel) return false
  }
  return !furniture.some((f) => f.level === level && inside(p, f, 0.24))
}

export function walkStep(from: CampusPoint, next: CampusPoint) {
  const p = stepOnCampus(from, next)
  // Side rails are solid even when a frame step crosses their entire thickness.
  const a = stairsAt(from)
  const b = stairsAt(p)
  if (a !== b && (a || b)) {
    const stair = a ?? b!
    const approach = a ? p : from
    const landing = a ? from : p
    const upperEnd = approach.z <= stair.top && Boolean(approach.level)
    const lowerEnd = approach.z >= stair.bottom && !approach.level
    if ((!upperEnd && !lowerEnd) || Math.abs(landing.x - stair.x) > STAIR_HALF - 0.24) return null
  }
  return canWalkMenlo(p) ? p : null
}

function buildingAt(p: CampusPoint) {
  return BUILDING_KEYS.find((id) => inside(p, SITE[id], 0.33))
}

function clearOutdoorSegment(from: CampusPoint, to: CampusPoint) {
  const dx = to.x - from.x
  const dz = to.z - from.z
  const range = (p: number, delta: number, center: number, half: number) => {
    if (delta === 0) return Math.abs(p - center) <= half ? [-Infinity, Infinity] : [Infinity, -Infinity]
    const a = (center - half - p) / delta
    const b = (center + half - p) / delta
    return [Math.min(a, b), Math.max(a, b)]
  }
  return [...Object.values(SITE), ...POLES.map((pole) => ({ ...pole, w: 0.18, d: 0.18 }))].every((rect) => {
    const [x0, x1] = range(from.x, dx, rect.x, rect.w / 2 + 0.33)
    const [z0, z1] = range(from.z, dz, rect.z, rect.d / 2 + 0.33)
    return Math.max(0, x0, z0) > Math.min(1, x1, z1)
  })
}

export function segmentWalk(from: CampusPoint, to: CampusPoint) {
  const a = buildingAt(from)
  const b = buildingAt(to)
  if (!a && !b) return !from.level && !to.level && canWalkMenlo(to) && clearOutdoorSegment(from, to)
  if (a && b && a !== b) return false
  const count = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.16))
  let p = from
  for (let i = 1; i <= count; i++) {
    const next = walkStep(p, { x: from.x + (to.x - from.x) * i / count, z: from.z + (to.z - from.z) * i / count })
    if (!next) return false
    p = next
  }
  return sameLevel(p, to)
}

const corners = (rect: { x: number; z: number; w: number; d: number; level?: number }, gap: number) =>
  [-1, 1].flatMap((a) => [-1, 1].map((b) => ({ x: rect.x + a * (rect.w / 2 + gap), z: rect.z + b * (rect.d / 2 + gap), level: rect.level })))

const nodes = [
  START, ...BUILDING_KEYS.flatMap((id) => [...corners(SITE[id], 0.52), doorPoint(id), doorPoint(id, true)]),
  ...furniture.flatMap((f) => corners(f, 0.42)),
  ...Object.values(STAIRS).flatMap((s) => [
    { x: s.x, z: s.bottom + 0.18, level: 0 }, { x: s.x, z: s.top - 0.18, level: 1 },
    ...[-1, 1].flatMap((sign) => [0, 1].flatMap((level) => [s.bottom + 0.16, s.top - 0.16].map((z) => ({ x: s.x + sign * 1.13, z, level })))),
  ]),
  { x: 0, z: PRACTICE_WALL - 0.75 }, { x: 0, z: PRACTICE_WALL + 0.75 },
].filter(canWalkMenlo)

type Edge = { index: number; distance: number }
let graph: Edge[][] | undefined
const distance = (a: CampusPoint, b: CampusPoint) => Math.hypot(a.x - b.x, a.z - b.z)

function link(a: CampusPoint, b: CampusPoint) {
  const start = buildingAt(a)
  const end = buildingAt(b)
  if (start === end) return segmentWalk(a, b)
  if (start && end) return false
  const porch = doorPoint((start ?? end)!, true)
  return distance(start ? b : a, porch) < 1.85 && segmentWalk(a, b)
}

export function routeMenlo(from: CampusPoint, to: CampusPoint): CampusPoint[] {
  if (!canWalkMenlo(to)) return []
  if (segmentWalk(from, to)) return [to]
  graph ??= nodes.map((a, index) => nodes.flatMap((b, i) =>
    i !== index && link(a, b) ? [{ index: i, distance: distance(a, b) }] : []))
  const end = nodes.length
  const costs = nodes.map((p) => link(from, p) ? distance(from, p) : Infinity)
  costs.push(Infinity)
  const previous = costs.map(() => -1)
  const open = new Set(costs.keys())
  while (open.size) {
    let best = end
    for (const index of open) if (costs[index] < costs[best]) best = index
    if (best === end) break
    open.delete(best)
    const edges = graph[best]
    for (const edge of edges) {
      const cost = costs[best] + edge.distance
      if (cost < costs[edge.index]) {
        costs[edge.index] = cost
        previous[edge.index] = best
      }
    }
    const total = costs[best] + distance(nodes[best], to)
    if (total < costs[end] && link(nodes[best], to)) {
      costs[end] = total
      previous[end] = best
    }
  }
  if (!Number.isFinite(costs[end])) return []
  const path = [to]
  for (let i = previous[end]; i >= 0; i = previous[i]) path.unshift(nodes[i])
  return path
}
