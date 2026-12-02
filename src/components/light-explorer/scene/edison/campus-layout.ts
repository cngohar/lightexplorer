import type { CampusPoint } from '../campus/campus-position'
export type { CampusPoint } from '../campus/campus-position'

export const BUILDINGS = {
  shop: { name: 'Machine Shop', x: 13.4, z: -2.85, wall: '#895748', trim: '#6a4335' },
  lab: { name: 'Main Laboratory', x: -13.4, z: 0, wall: '#cfb793', trim: '#624736' },
  glass: { name: 'Glass House', x: 0, z: -1.1, wall: '#aa815a', trim: '#604d3b' },
} as const

export type Building = keyof typeof BUILDINGS
export type CampusBuildings = Record<Building, { name: string; x: number; z: number; wall: string; trim: string }>
export type CampusArea = Building | 'yard'
export const BUILDING_IDS = Object.keys(BUILDINGS) as Building[]

export const DOOR_Z = 5.95
export const YARD_PATH = 7.5
export const TOP_STEP = 2.72
export const UPPER_FLOOR = 2.35
export const STAIR_STEPS = 13
export const STAIR_FOOT = 5.63
export const AISLE = { halfWidth: 2.93, near: 5.6, far: -5.18 }
export const START = { x: 0, z: 13.15 }
const GATE = 6.3
const DOOR_HALF = 0.83
const STAIR_HALF = 1.14
/** Walkable yard bounds (campus x/z) — shared with the Schenectady yard dressing. */
export const LIMIT = { x: 20.75, z: 17.7 }

function buildingAtX(x: number) {
  return BUILDING_IDS.find((id) => Math.abs(x - BUILDINGS[id].x) < 6.02)
}

export function areaAt({ x, z }: CampusPoint): CampusArea {
  const building = buildingAtX(x)
  return building && z < GATE + BUILDINGS[building].z ? building : 'yard'
}

export function floorAt(p: CampusPoint, upstairs = true) {
  if (!upstairs || areaAt(p) !== 'lab') return 0
  const z = p.z - BUILDINGS.lab.z
  const rise = Math.min(1, Math.max(0, (STAIR_FOOT - z) / (STAIR_FOOT - TOP_STEP)))
  return UPPER_FLOOR * Math.ceil(rise * STAIR_STEPS) / STAIR_STEPS
}

export function canWalk(p: CampusPoint, upstairs = true) {
  const area = areaAt(p)
  if (area === 'yard') {
    const building = buildingAtX(p.x)
    const boundary = GATE + (building ? BUILDINGS[building].z : 0)
    return Math.abs(p.x) <= LIMIT.x && p.z >= boundary && p.z <= LIMIT.z
  }
  const localX = Math.abs(p.x - BUILDINGS[area].x)
  const z = p.z - BUILDINGS[area].z
  if (z < AISLE.far) return false
  if (z > AISLE.near) return localX <= DOOR_HALF
  if (upstairs && area === 'lab' && z > TOP_STEP) return localX <= STAIR_HALF
  return localX <= AISLE.halfWidth
}

export function entrance(building: Building, upstairs = true): CampusPoint {
  const { x, z } = BUILDINGS[building]
  return { x, z: z + (upstairs && building === 'lab' ? TOP_STEP - 0.32 : 4.7) }
}

export function yardPoint(x: number, z: number): CampusPoint {
  const clamped = Math.max(-LIMIT.x, Math.min(LIMIT.x, x))
  const building = buildingAtX(clamped)
  return { x: clamped, z: Math.max(GATE + 0.08 + (building ? BUILDINGS[building].z : 0), Math.min(LIMIT.z, z)) }
}

export function indoorPoint(building: Building, x: number, z: number, upstairs = true): CampusPoint {
  const center = BUILDINGS[building]
  const depth = Math.max(AISLE.far, Math.min(AISLE.near, z - center.z))
  const halfWidth = upstairs && building === 'lab' && depth > TOP_STEP ? STAIR_HALF - 0.11 : AISLE.halfWidth
  return { x: center.x + Math.max(-halfWidth, Math.min(halfWidth, x - center.x)), z: center.z + depth }
}

export function routeBetween(from: CampusPoint, to: CampusPoint, upstairs = true): CampusPoint[] {
  const start = areaAt(from)
  const end = areaAt(to)
  const points: CampusPoint[] = []
  const centerAt = (building: Building, depth: number) => ({ x: BUILDINGS[building].x, z: BUILDINGS[building].z + depth })
  const landing = (building: Building) => centerAt(building, upstairs && building === 'lab' ? TOP_STEP - 0.11 : 5.38)
  const porch = (building: Building) => ({ x: BUILDINGS[building].x, z: YARD_PATH })
  const throat = (building: Building) => centerAt(building, AISLE.near - 0.03)
  const upper = TOP_STEP + BUILDINGS.lab.z

  if (start !== end) {
    if (start !== 'yard') {
      if (from.z <= (upstairs && start === 'lab' ? upper : landing(start).z)) points.push(landing(start))
      points.push(throat(start), porch(start))
    } else if (from.z < YARD_PATH) {
      points.push({ x: from.x, z: YARD_PATH })
    }
    if (end !== 'yard') {
      points.push(porch(end), throat(end))
      if (to.z <= (upstairs && end === 'lab' ? upper : landing(end).z)) points.push(landing(end))
    } else if (to.z < YARD_PATH) {
      points.push({ x: to.x, z: YARD_PATH })
    }
  } else if (start === 'yard') {
    if (Math.min(from.z, to.z) < GATE) points.push({ x: from.x, z: YARD_PATH }, { x: to.x, z: YARD_PATH })
  } else if (upstairs && start === 'lab') {
    if ((from.z > upper) !== (to.z > upper)) points.push(landing(start))
  } else if (Math.max(from.z, to.z) > AISLE.near + BUILDINGS[start].z) {
    points.push(throat(start))
  }
  return [...points, to]
}
