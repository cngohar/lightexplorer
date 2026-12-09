import { AISLES, DESTINATIONS, NO_FURNITURE, GALLERY_INNER, GALLERY_Y, R, RISE, ROOMS, STAIR, STAIRCASES, STATIONS, STREET_DOORS, STREET_FRONT, STREET_PLAN, elevation, walkSurface, type Position, type Station, type Footprint } from './davy-layout'

export type WalkTarget = 'entrance' | 'laboratory' | 'battery' | 'tray' | 'stage' | 'folio' | 'exit'
export type Landmark = Position & { label: string }
export function clearWalk(from: Position, to: Position, extraFurniture: readonly Footprint[] = NO_FURNITURE) {
  const length = Math.hypot(to.x - from.x, to.z - from.z)
  if (Math.abs(to.y - from.y) > length + 0.35) return false
  const samples = Math.max(1, Math.ceil(length / 0.12))
  let y = from.y
  for (let i = 1; i <= samples; i++) {
    const t = i / samples
    const floor = walkSurface(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t, y, extraFurniture)
    if (!floor) return false
    y = floor.y
  }
  return Math.abs(y - to.y) < 0.35
}

export function createHouseRoutes(stations: readonly Station[], extraFurniture: readonly Footprint[] = NO_FURNITURE) {
  const paths = new Map<Landmark, Landmark[]>()
  const roomAisles = new Map<Landmark, string>()
  const point = (x: number, y: number, z: number, label: string): Landmark => ({ x, y, z, label })
  const distance = (a: Position, b: Position) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
  function connect(...points: Landmark[]) {
    points.forEach((p, i) => {
      const adjacent = paths.get(p) ?? []
      if (i > 0) adjacent.push(points[i - 1])
      if (i + 1 < points.length) adjacent.push(points[i + 1])
      paths.set(p, adjacent)
    })
  }
  function stationPoint(id: 'battery' | 'tray' | 'stage' | 'folio' | 'laboratory') {
    const s = stations.find((s) => s.id === id) ?? DESTINATIONS.find((s) => s.id === id)!
    return point(s.x, elevation(s.level), s.z, s.label)
  }
  // A visitor exploring a side room can be on the far side of a table or column.
  // Join its open aisles to the doorway using the same floor and furniture checks.
  function connectRoom(id: string, passage: Landmark) {
    const room = ROOMS.find((r) => r.id === id)!
    const door = room.doors[0], across = door.side.startsWith('x'), y = elevation(room.level)
    const inside = room[door.side] + (door.side.endsWith('0') ? 0.65 : -0.65)
    const threshold = point(across ? inside : door.at, y, across ? door.at : inside, room.name + ' doorway')
    connect(passage, point(across ? passage.x : door.at, y, across ? door.at : passage.z, threshold.label), threshold)
    const aisles = [threshold]
    if (id === 'laboratory') {
      const target = targets.laboratory
      if (clearWalk(threshold, target, extraFurniture)) connect(threshold, target)
      aisles.push(target)
    }
    for (const x of [room.x0 + 0.5, (room.x0 + room.x1) / 2, room.x1 - 0.5]) {
      for (const z of [room.z0 + 0.5, (room.z0 + room.z1) / 2, room.z1 - 0.5]) {
        if (walkSurface(x, z, y, extraFurniture)?.room !== room.name) continue
        const corner = point(x, y, z, room.name + ' aisle')
        roomAisles.set(corner, room.name)
        for (const other of aisles) if (clearWalk(corner, other, extraFurniture)) connect(corner, other)
        aisles.push(corner)
      }
    }
  }
  const mainX = STREET_DOORS.main.x, galleryX = STREET_DOORS.gallery.x
  const targets: Record<WalkTarget, Landmark> = {
    entrance: point(mainX, -RISE, STREET_FRONT + 0.8, 'Main entrance'),
    exit: point(mainX, -RISE, STREET_FRONT - 1, 'Albemarle Street'),
    laboratory: stationPoint('laboratory'), battery: stationPoint('battery'), tray: stationPoint('tray'), stage: stationPoint('stage'), folio: stationPoint('folio'),
  }
  const hall = point(mainX, -RISE, -16.2, 'Entrance hall')
  const entrancePassage = point(mainX, -RISE, -11.65, 'Entrance passage')
  const lecturePassage = point(5, 0, -11.65, 'Apparatus-room doorway')
  const apparatusBack = point(5, 0, -9.4, 'Apparatus room')
  const sideAisle = point(2.65, 0, -9.4, 'Aisle between the tables')
  const apparatusFront = point(2.65, 0, -6.15, 'Aisle between the tables')
  const theatreDoor = point(2.65, 0, -3.6, 'Door beside the fireplace')
  const benchEnd = point(2.65, 0, -0.85, 'End of the lecture bench')
  const galleryDoor = point(galleryX, -RISE, STREET_FRONT - 1, 'Gallery street door')
  const approach = point(mainX, -RISE, STREET_FRONT - 2.35, 'Main entrance pavement')
  connect(approach, targets.exit)
  for (const x of [-STREET_PLAN.walkEnd + 1, mainX, STREET_PLAN.walkEnd - 1]) {
    const crossing = point(x, -RISE, (STREET_FRONT + STREET_PLAN.opposite) / 2, 'Albemarle Street')
    connect(crossing, point(x, -RISE, STREET_FRONT - 2.35, 'Pavement'), approach)
    connect(crossing, point(x, -RISE, STREET_PLAN.opposite + 2.35, 'Opposite pavement'))
  }
  connect(targets.exit, targets.entrance, hall, entrancePassage)
  const readingDoor = point(-0.45, -RISE, -16.2, 'Reading-room doorway')
  connect(hall, readingDoor, point(-1.3, -RISE, -15.2, 'Reading-room table'), targets.folio)
  connect(readingDoor, point(-1.35, -RISE, -17.65, 'Aisle between the reading tables'))
  connect(lecturePassage, apparatusBack, sideAisle, apparatusFront, targets.battery)
  connect(sideAisle, point(-2.1, 0, -9.4, 'Rear of the battery rack'), point(-2.1, 0, -6.45, 'End of the battery rack'), targets.battery)
  connect(apparatusFront, targets.tray)
  connect(apparatusFront, theatreDoor, benchEnd, targets.stage)

  // The two flights share a half landing. The same plan coordinates occur on
  // several storeys, so each landing and every route segment has an elevation.
  for (const stair of STAIRCASES) {
    const house = stair === STAIRCASES[0]
    const first = stair.left + STAIR.width / 2, second = first + STAIR.width
    let previousEnd: Landmark | undefined
    for (let level: number = stair.bottom; level < stair.top; level++) {
      const y = elevation(level), above = elevation(level + 1), half = (y + above) / 2
      const start = point(first, y, -11.65, stair.name)
      const end = point(second, above, -11.65, stair.name)
      connect(start, point(first, half, -4.76, 'Stair turning'), point(second, half, -4.76, 'Stair turning'), end)
      if (previousEnd) connect(previousEnd, start)
      previousEnd = end
      if (house && level === -2) {
        // Approach the stair opening from within the narrow lower passage.
        // Its east wall can conceal the landing from a visitor walking along it.
        const stairDoor = point(-12.9, y, -11.65, 'House staircase doorway')
        connect(stairDoor, start)
        for (const id of ['kitchen', 'workshop', 'laboratory']) connectRoom(id, stairDoor)
        connect(end, entrancePassage)
      } else if (!house && level === -1) {
        connect(start, point(galleryX, -RISE, -13.5, 'Gallery entrance hall'), galleryDoor)
        connect(end, lecturePassage)
      }
    }
    if (house) connect(previousEnd!, lecturePassage)
    else {
      const upperDoor = point(10.25, GALLERY_Y, -11.65, 'Gallery landing')
      const opening = point(8.75, GALLERY_Y, 0.67, 'Gallery entrance')
      connect(previousEnd!, upperDoor, point(10.25, GALLERY_Y, 0.67, 'Gallery entrance'), opening)
      // The narrow gallery and curved pit passage need intermediate turns.
      for (const [y, radius, door] of [[GALLERY_Y, GALLERY_INNER + 0.45, opening], [0, R - 0.55, benchEnd]] as const) {
        const arc = Array.from({ length: 17 }, (_, i) => point(radius * Math.cos(i * Math.PI / 16), y, radius * Math.sin(i * Math.PI / 16), y ? 'Gallery aisle' : 'Covered pit passage'))
        connect(door, arc[0], ...arc.slice(1))
        if (!y) {
          const centre = point(0, 0, 0.4, 'Floor of the lecture theatre')
          connect(centre, benchEnd)
          for (const a of AISLES) connect(centre, arc[Math.round(a * 16 / Math.PI)])
        }
      }
    }
  }
  // Doorways of rooms branching off the main walk also lead back to a route.
  for (const id of ['conversation', 'library', 'repository']) connectRoom(id, entrancePassage)
  connectRoom('stores', lecturePassage)
  connectRoom('reading', hall)
  connect(entrancePassage, point(-3.7, -RISE, -11.65, 'Reading-room doorway'))
  const pitEntry = point(10.25, 0, 0.67, 'Pit entrance')
  connect(lecturePassage, point(10.25, 0, -11.65, 'Lecture-floor passage'), pitEntry, point(8.3, 0, 0.67, 'Covered pit passage'), benchEnd)

  type Leg = { remaining: number; next?: Landmark }
  const cachedRoutes = new Map<WalkTarget, Map<Landmark, Leg>>()
  function routesTo(target: WalkTarget) {
    const cached = cachedRoutes.get(target)
    if (cached) return cached
    const legs = new Map<Landmark, Leg>([[targets[target], { remaining: 0 }]])
    if (target === 'exit') legs.set(galleryDoor, { remaining: 0 })
    const pending = new Set(legs.keys())
    while (pending.size) {
      const here = [...pending].reduce((a, b) => legs.get(a)!.remaining < legs.get(b)!.remaining ? a : b)
      pending.delete(here)
      for (const neighbor of paths.get(here) ?? []) {
        const remaining = legs.get(here)!.remaining + distance(here, neighbor)
        if (remaining >= (legs.get(neighbor)?.remaining ?? Infinity)) continue
        legs.set(neighbor, { remaining, next: here })
        pending.add(neighbor)
      }
    }
    cachedRoutes.set(target, legs)
    return legs
  }

  function walkingRoute(from: Position, target: WalkTarget): Landmark[] {
    const ends = target === 'exit' ? [targets.exit, galleryDoor].sort((a, b) => distance(from, a) - distance(from, b)) : [targets[target]]
    const visibleEnd = ends.find((p) => clearWalk(from, p, extraFurniture))
    if (visibleEnd) return [visibleEnd]
    const legs = routesTo(target)
    const room = walkSurface(from.x, from.z, from.y, extraFurniture)?.room
    const candidates = [...legs.keys()].filter((p) => !roomAisles.has(p) || roomAisles.get(p) === room)
      .sort((a, b) => (distance(from, a) + legs.get(a)!.remaining) - (distance(from, b) + legs.get(b)!.remaining))
    const route: Landmark[] = []
    let node = candidates.find((p) => !(from.z >= STREET_FRONT && p.z < STREET_FRONT) && distance(from, p) > 0.18 && clearWalk(from, p, extraFurniture))
    while (node) {
      route.push(node)
      node = legs.get(node)?.next
    }
    return route
  }
  return { targets, walkingRoute }
}

export type HouseRoutes = ReturnType<typeof createHouseRoutes>
export const HOUSE_ROUTES = createHouseRoutes(STATIONS)
export const { targets: WALK_TARGETS, walkingRoute } = HOUSE_ROUTES
