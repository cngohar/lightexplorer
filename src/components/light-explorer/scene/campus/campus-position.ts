export type CampusPoint = { x: number; z: number; level?: number }

export function sameLevel(a: CampusPoint, b: CampusPoint) {
  return (a.level ?? 0) === (b.level ?? 0)
}

export function nearWork(a: CampusPoint, b: CampusPoint, range = 0.93) {
  return sameLevel(a, b) && Math.hypot(a.x - b.x, a.z - b.z) <= range
}
