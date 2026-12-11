import type { CampusPoint as Point } from './campus-position'

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

// Each footprint has its own cached lattice and uses one clearance rule for pathfinding and WASD.
export function walkingGrid(canStand: (point: Point) => boolean, crossesBarrier?: (a: Point, b: Point) => boolean) {
  function clearWalk(a: Point, b: Point) {
    if (crossesBarrier?.(a, b)) return false
    const n = Math.max(1, Math.ceil(distance(a, b) / 0.10))
    for (let i = 1; i <= n; i++) {
      if (!canStand({ x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n })) return false
    }
    return true
  }
  function moveVisitor(p: Point, dx: number, dz: number) {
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
  function walkingRoute(from: Point, to: Point): Point[] {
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
  return { clearWalk, moveVisitor, walkingRoute }
}
