import { walkingGrid } from '../campus/walking-grid'
import { OUTLINE, PERSON_RADIUS, STAIR_BANKS, STREET_LIMIT, VISIT_ORDER, WALLS, type Point } from './lindsay-layout'

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
const segments = WALLS.map(({ a, b, thickness }) => {
  const dx = b.x - a.x, dz = b.z - a.z
  return { a, dx, dz, length2: dx * dx + dz * dz, clearance2: (thickness / 2 + PERSON_RADIUS) ** 2 }
})
const fixtures = [
  ...VISIT_ORDER.map(s => ({ at: s.at, yaw: s.yaw, width: s.benchWidth, depth: 0.93 })),
  ...STAIR_BANKS.map(s => ({ at: { x: (s.start.x + s.end.x) / 2, z: (s.start.z + s.end.z) / 2 }, yaw: Math.atan2(s.end.x - s.start.x, s.end.z - s.start.z), width: s.width, depth: distance(s.start, s.end) })),
].map(s => ({ ...s, cos: Math.cos(s.yaw), sin: Math.sin(s.yaw) }))

function insideOutline(p: Point) {
  let inside = false
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const a = OUTLINE[i], b = OUTLINE[j]
    if ((a.z > p.z) !== (b.z > p.z) && p.x < a.x + (p.z - a.z) * (b.x - a.x) / (b.z - a.z)) inside = !inside
  }
  return inside
}

export function canStand(p: Point) {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return false
  if (p.z >= 0 ? Math.abs(p.x) > 24 || p.z > STREET_LIMIT : !insideOutline(p)) return false
  for (const s of segments) {
    const dx = p.x - s.a.x, dz = p.z - s.a.z
    const t = Math.max(0, Math.min(1, (dx * s.dx + dz * s.dz) / s.length2))
    if ((dx - t * s.dx) ** 2 + (dz - t * s.dz) ** 2 < s.clearance2) return false
  }
  return !fixtures.some(s => {
    const dx = p.x - s.at.x, dz = p.z - s.at.z
    return Math.abs(dx * s.cos - dz * s.sin) < s.width / 2 + PERSON_RADIUS &&
      Math.abs(dx * s.sin + dz * s.cos) < s.depth / 2 + PERSON_RADIUS
  })
}

export const { clearWalk, moveVisitor, walkingRoute } = walkingGrid(canStand)
