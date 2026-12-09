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

export function clearWalk(a: Point, b: Point) {
  const n = Math.max(1, Math.ceil(distance(a, b) / 0.10))
  for (let i = 1; i <= n; i++) {
    if (!canStand({ x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n })) return false
  }
  return true
}
export function moveVisitor(p: Point, dx: number, dz: number) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.10))
  let here = p
  for (let i = 0; i < steps; i++) {
    const x = { x: here.x + dx / steps, z: here.z }
    if (canStand(x)) here = x
    const z = { x: here.x, z: here.z + dz / steps }
    if (canStand(z)) here = z
  }
  return here
}

// Use the very same clearance test for assisted walking and manual movement.
// The small lattice also connects arbitrary floor taps on either side of a table.
const PITCH = 0.34
const neighbors = [-1, 0, 1].flatMap(x => [-1, 0, 1].filter(z => x || z).map(z => [x, z]))
type Node = Point & { col: number; row: number }
const grid = new Map<string, Node | null>()
const edges = new Map<Node, Node[]>()
function nodeAt(col: number, row: number) {
  const key = col + ',' + row
  if (!grid.has(key)) {
    const node = { x: col * PITCH, z: row * PITCH, col, row }
    grid.set(key, canStand(node) ? node : null)
  }
  return grid.get(key)
}
function connections(n: Node) {
  if (!edges.has(n)) {
    const links: Node[] = []
    for (const [dc, dr] of neighbors) {
      const other = nodeAt(n.col + dc, n.row + dr)
      if (other && clearWalk(n, other)) links.push(other)
    }
    edges.set(n, links)
  }
  return edges.get(n)!
}
function nearGrid(p: Point) {
  const nearby: Node[] = []
  const col = Math.round(p.x / PITCH), row = Math.round(p.z / PITCH)
  for (let x = col - 1; x <= col + 1; x++) for (let z = row - 1; z <= row + 1; z++) {
    const n = nodeAt(x, z)
    if (n && clearWalk(p, n)) nearby.push(n)
  }
  return nearby
}
export function walkingRoute(from: Point, to: Point): Point[] {
  if (!canStand(from) || !canStand(to)) return []
  if (clearWalk(from, to)) return [to]
  const ends = new Set(nearGrid(to)), pending = new Map<Node, number>(), cost = new Map<Node, number>()
  const previous = new Map<Node, Node>()
  for (const n of nearGrid(from)) {
    cost.set(n, distance(from, n))
    pending.set(n, cost.get(n)! + distance(n, to))
  }
  while (pending.size) {
    let best = Infinity, next: Node | undefined
    for (const [node, rank] of pending) if (rank < best) { best = rank; next = node }
    const here = next!
    if (ends.has(here)) {
      const path: Point[] = [to]
      for (let n: Node | undefined = here; n; n = previous.get(n)) path.push(n)
      path.reverse()
      const turns: Point[] = []
      let start = from
      for (let i = 0; i < path.length; i++) {
        while (i + 1 < path.length && clearWalk(start, path[i + 1])) i++
        start = path[i]
        turns.push(start)
      }
      return turns
    }
    pending.delete(here)
    for (const n of connections(here)) {
      const score = cost.get(here)! + distance(here, n)
      if (score >= (cost.get(n) ?? Infinity)) continue
      cost.set(n, score)
      previous.set(n, here)
      pending.set(n, score + distance(n, to))
    }
  }
  return []
}
