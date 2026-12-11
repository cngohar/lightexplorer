import type { SurveyPoint } from '@/data/delarue-survey'
import type { DeLaRueVenue } from '@/lib/store/types'

export type Point = SurveyPoint
export type StopId = 'street' | 'entry' | 'battery' | 'pump' | 'trial' | 'ledger' | 'gallery' | 'lecture'
export type Vec = [number, number, number]
export type Wall = { a: Point; b: Point; height: number; internal?: boolean }
export type Obstacle = { x: number; z: number; width: number; depth: number }
export type Stop = { id: StopId; name: string; eye: Point; look: Vec }
export type Venue = {
  id: DeLaRueVenue
  name: string
  street: string
  date: string
  outline: Point[]
  frontage: number
  streetWidth: number
  door: number
  doorWidth: number
  walls: Wall[]
  obstacles: Obstacle[]
  stops: Stop[]
}
export const point = (x: number, z: number) => ({ x, z })
export const wall = (a: Point, b: Point, height: number, internal = false): Wall => ({ a, b, height, internal })
export const stop = (id: StopId, name: string, x: number, z: number, look: Vec): Stop => ({
  id,
  name,
  eye: point(x, z),
  look,
})
export const interiorWall = (x1: number, z1: number, x2: number, z2: number, h: number) =>
  wall(point(x1, z1), point(x2, z2), h, true)

export function shellWalls(outline: Point[], door: number, opening: number, height: number): Wall[] {
  return [
    wall(outline[0], point(door - opening / 2, 0), height),
    wall(point(door + opening / 2, 0), outline[1], height),
    ...outline.slice(1).map((a, i) => wall(a, outline[(i + 2) % outline.length], height)),
  ]
}
export function canStandIn(venue: Pick<Venue, 'outline' | 'streetWidth' | 'door' | 'doorWidth' | 'walls' | 'obstacles'>, p: Point) {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return false
  if (p.z >= 0) {
    if (Math.abs(p.x) > 18 || p.z > venue.streetWidth - 0.3) return false
    if (p.z < 0.35 && Math.abs(p.x - venue.door) >= venue.doorWidth / 2 - 0.23) return false
  } else if (!insideFootprint(p, venue.outline)) return false
  return clearsFixtures(p, venue.walls, venue.obstacles)
}
export function insideFootprint(p: Point, outline: Point[]) {
  let inside = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i], b = outline[j]
    if (a.z > p.z !== b.z > p.z && p.x < ((b.x - a.x) * (p.z - a.z)) / (b.z - a.z) + a.x) inside = !inside
  }
  return inside
}
export function clearsFixtures(p: Point, walls: Wall[], obstacles: Obstacle[]) {
  // Walking in frame-sized increments can put a point on either side of a lattice
  // coordinate by a few ulps, especially along the 0.34 m wall clearance.
  const epsilon = 1e-9
  for (const { a, b } of walls) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)))
    if (Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz) < 0.34 - epsilon) return false
  }
  return !obstacles.some(
    (o) => Math.abs(p.x - o.x) < o.width / 2 + 0.23 - epsilon && Math.abs(p.z - o.z) < o.depth / 2 + 0.23 - epsilon,
  )
}
