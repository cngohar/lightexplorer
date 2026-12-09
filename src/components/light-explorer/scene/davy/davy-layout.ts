// Horizontal measurements cited by Rumford are converted once, at the boundary.
export const ft = (feet: number) => feet * 0.3048
export const PLATE_SIDE = ft(4 / 12)
export const STEEL_LENGTH = ft(4 / 12)
export const THEATRE = { radius: ft(30), apron: ft(15), passage: ft(8), lantern: ft(15), pitRows: 11, galleryRows: 3 }
export const RISE = 4.25
export const GALLERY_Y = 5.9
export const elevation = (level: number) => level === 1 ? GALLERY_Y : level * RISE
export const nearestLevel = (y: number): Level => y > GALLERY_Y / 2 ? 1 : Math.max(-2, Math.min(0, Math.round(y / RISE))) as Level
export const R = THEATRE.radius
export const APRON = THEATRE.apron
export const AISLES = [1, 3, 5, 7].map((n) => n * Math.PI / 8)
export const PIT_INNER = 2.45
export const ROW = (R - PIT_INNER) / THEATRE.pitRows
export const GALLERY_INNER = R - 2.85
export const PASSAGE_INNER = R - THEATRE.passage
export type Level = -2 | -1 | 0 | 1
export type Position = { x: number; y: number; z: number }
export type Door = { side: 'x0' | 'x1' | 'z0' | 'z1'; at: number; width: number }
const door = (side: Door['side'], at: number, width = 1.65): Door => ({ side, at, width })
export type Room = { id: string; name: string; level: Level; x0: number; x1: number; z0: number; z1: number; doors: Door[] }
function room(id: string, name: string, level: Level, x0: number, x1: number, z0: number, z1: number, ...doors: Door[]): Room {
  return { id, name, level, x0, x1, z0, z1, doors }
}
export const STREET_FRONT = -12.8 - ft(24)
const readingFront = STREET_FRONT
export const ROOMS = [
  room('apparatus', 'Apparatus room', 0, -4.4, 8.5, -10.5, -APRON, door('z0', 5), door('z1', 2.65)),
  room('stores', 'Instrument stores', 0, -9, -4.4, -10.5, -APRON, door('z0', -6.5)),
  room('upper-passage', 'Lecture-floor passage', 0, -13.4, 11.45, -12.8, -10.5, door('x0', -11.65), door('x1', -11.65), door('z1', 5), door('z1', -6.5), door('z1', 10.25)),
  room('pit-entry', 'Pit entrance', 0, R, 11.45, -10.5, 1.25, door('z0', 10.25), door('x0', 0.67, 1.12)),
  room('gallery-landing', 'Gallery landing', 1, R, 11.45, -12.8, -10.5, door('x1', -11.65), door('z1', 10.25)),
  room('gallery-entry', 'Gallery entrance', 1, R, 11.45, -10.5, 1.25, door('z0', 10.25), door('x0', 0.67, 1.12)),
  room('entrance', 'Entrance hall', -1, 0.25, 8.6, readingFront, -12.8, door('z0', 4.3, 2), door('z1', 4.3), door('x0', -16.2)),
  room('reading', 'Principal reading room', -1, 0.25 - ft(26), 0.25, readingFront, -12.8, door('x1', -16.2), door('z1', -3.7)),
  room('conversation', 'Conversation room', -1, -13.4, 0.25 - ft(26), readingFront, -12.8, door('z1', -10.5)),
  room('gallery-door', 'Gallery street entrance', -1, 11.45, 15.65, readingFront, -12.8, door('z0', 12.6), door('z1', 12.6)),
  room('street-passage', 'Entrance passage', -1, -13.4, 11.45, -12.8, -10.5, door('x0', -11.65), door('z0', -10.5), door('z0', -3.7), door('z0', 4.3), door('z1', -1.5), door('z1', 4.56)),
  room('library', 'Second lecture room and library', -1, -6.5, 3.5, -10.5, -1.5, door('z0', -1.5)),
  room('repo-passage', 'Repository passage', -1, 3.5, 5.65, -10.5, -1.5, door('z0', 4.56), door('z1', 4.56)),
  room('repository', 'Repository of models', -1, -ft(22), ft(22), -1.5, -1.5 + ft(33), door('z0', 4.56)),
  room('basement-passage', 'Lower passage', -2, -13.4, 7, -12.8, -10.5, door('x0', -11.65), door('z1', 4.56), door('z1', -1.5), door('z0', -4)),
  room('kitchen', 'Model kitchen', -2, -7.8, 1.5, -19.5, -12.8, door('z1', -4)),
  room('workshop', 'Workshop', -2, -6.5, 3.5, -10.5, -1.5, door('z0', -1.5)),
  room('lab-passage', 'Laboratory passage', -2, 3.5, 5.65, -10.5, -1.5, door('z0', 4.56), door('z1', 4.56)),
  room('laboratory', 'Chemical laboratory', -2, -ft(22), ft(22), -1.5, -1.5 + ft(33), door('z0', 4.56)),
]
export const STAIR = { start: -10.5, end: -5.4, turn: -4.12, landing: -12.8, width: 2.1, steps: 13 }
function staircase(name: string, left: number, bottom: Level, top: Level) {
  const opposite = { x0: 'x1', x1: 'x0', z0: 'z1', z1: 'z0' } as const
  const storeys = Array.from({ length: top - bottom + 1 }, (_, i) => {
    const level = (bottom + i) as Level
    const shaft = room(name, name, level, left, left + 2 * STAIR.width, STAIR.landing, STAIR.turn)
    for (const adjacent of ROOMS.filter((r) => r.level === level)) {
      for (const opening of adjacent.doors) {
        const side = opposite[opening.side]
        const along = side[0] === 'x' ? 'z' : 'x'
        if (Math.abs(shaft[side] - adjacent[opening.side]) < 0.001 &&
          opening.at > shaft[`${along}0`] && opening.at < shaft[`${along}1`]) {
          shaft.doors.push({ ...opening, side })
        }
      }
    }
    return shaft
  })
  return { name, left, bottom, top, storeys }
}
export const STAIRCASES = [
  staircase('House staircase', -17.6, -2, 0),
  staircase('Stone gallery staircase', 11.45, -1, 1),
]
// Positions are the oil chimneys, with the backplates against the wall behind them.
export const HOUSE_SCONCES = [
  ...STAIRCASES.flatMap(st => st.storeys.flatMap(({level}) => {
    const y = elevation(level), x = st.left + 2*STAIR.width - 0.51
    const landing = { x, y: y+2.18, z: STAIR.landing+0.28, yaw: 0 }
    return level === st.top ? [landing] : [landing, {
      x, y: (y+elevation(level+1))/2+1.73, z: STAIR.turn-0.28, yaw: Math.PI,
    }]
  })),
  ...[-2,-1,0].flatMap(level => [-8.7,1.1,7.8].filter(x => level !== -2 || x < 7)
    .map(x => ({x,y:elevation(level)+2.05,z:-12.52,yaw:0}))),
  { x:8.32, y:-RISE+2.12, z:-16.5, yaw:-Math.PI/2 },
]
export const STATIONS = [
  { id: 'overview', label: 'Theatre', room: 'Lecture theatre', level: 0, x: -4.25, z: -4.02, look: [0.35, 3.55, 4.6] },
  { id: 'battery', label: 'Battery rack', room: 'Apparatus room', level: 0, x: 0, z: -6.48, look: [0, 1.09, -7.62] },
  { id: 'tray', label: 'Specimen tray', room: 'Apparatus room', level: 0, x: 5.35, z: -6.15, look: [5.35, 1.03, -7.7] },
  { id: 'stage', label: 'Lecture bench', room: 'Lecture theatre', level: 0, x: 0.1, z: -1.27, look: [-0.020, 1.10, -2.12] },
  { id: 'folio', label: 'Archive folio', room: 'Principal reading room', level: -1, x: -3.65, z: -15.2, look: [-3.65, -3.29, -16.55] },
] as const
export type StationId = typeof STATIONS[number]['id'] | 'laboratory'
export type Station = Destination & { id: StationId; room: string; focusWidth?: number; workSurfaces?: readonly Footprint[] }

export function stationInReach(position: Position, room: string, stations: readonly Station[] = STATIONS): StationId | null {
  const station = stations.find((s) => {
    if (s.room !== room || Math.abs(position.y - elevation(s.level)) > 0.35) return false
    if (s.workSurfaces) return s.workSurfaces.some((rack) => {
      const dx = Math.max(0, Math.abs(position.x - rack.x) - rack.w / 2)
      const dz = Math.max(0, Math.abs(position.z - rack.z) - rack.d / 2)
      return Math.hypot(dx, dz) <= 1.5
    })
    const [x, , z] = s.look
    return s.id === 'overview'
      ? Math.hypot(position.x - s.x, position.z - s.z) < 1.4
      : Math.hypot(position.x - x, position.z - z) <= 2.1
  })
  return station?.id ?? null
}
export type Destination = { id: string; label: string; level: Level; x: number; z: number; look: readonly number[] }
export const STREET: Destination = { id: 'street', label: 'Albemarle Street', level: -1, x: -23.4, z: STREET_FRONT - 14.7, look: [2, 0.95, STREET_FRONT - 0.8] }
export const STREET_DOORS = {
  main: { x: 4.3, width: 2, hall: { id: 'entrance', label: 'Entrance hall', level: -1, x: 4.3, z: STREET_FRONT + 1.8, look: [4.3, -2.68, -12.8] } },
  gallery: { x: 12.6, width: 1.65, hall: { id: 'gallery-door', label: 'Gallery street entrance', level: -1, x: 12.6, z: STREET_FRONT + 1.8, look: [12.6, -2.66, -12.8] } },
} as const satisfies Record<string, {x: number; width: number; hall: Destination}>
export type StreetDoor = keyof typeof STREET_DOORS
export const STREET_PLAN = { opposite: STREET_FRONT - 17.8, curb: 3.65, area: 1.18, walkEnd: 40, blockEnd: 78 }
export const STREET_COACH = { x: 16.8, z: STREET_FRONT - 5.2, w: 4.9, d: 1.78 }
export const STREET_LAMPS = [STREET_FRONT - STREET_PLAN.curb + 0.35, STREET_PLAN.opposite + STREET_PLAN.curb - 0.35]
  .flatMap((z, side) => Array.from({ length: 10 }, (_, i) => ({ x: -69 + i * 15 + side * 5.8, z })))

// The carriageway is crowned, dropping into a shallow gutter at either kerb.
export function streetHeight(z: number) {
  const fromKerb = Math.min(STREET_FRONT - STREET_PLAN.curb - z, z - STREET_PLAN.opposite - STREET_PLAN.curb)
  if (fromKerb < -0.0001 || fromKerb >= 1.15) return -RISE
  return -RISE - 0.065 * (1 + Math.cos(Math.PI * Math.max(0,fromKerb) / 1.15))
}
export const DESTINATIONS: readonly Destination[] = [...STATIONS, STREET, STREET_DOORS.main.hall, STREET_DOORS.gallery.hall,
  { id: 'gallery', label: 'Upper gallery', level: 1, x: 0, z: 6.58, look: [0, 1.4, -1.95] },
  { id: 'repository', label: 'Repository', level: -1, x: 4.56, z: -0.65, look: [-1, -3, 4] },
  { id: 'laboratory', label: 'Chemical laboratory', level: -2, x: 4.56, z: -0.7, look: [-2, -7.3, 4] },
  { id: 'workshop', label: 'Workshop', level: -2, x: -1.5, z: -9.5, look: [-3.5, -7.5, -4.5] },
  { id: 'kitchen', label: 'Model kitchen', level: -2, x: -4, z: -14, look: [-4, -7.3, -18] },
  { id: 'library', label: 'Second lecture room', level: -1, x: -1.5, z: -9.7, look: [-2, -3, -3] },
  { id: 'conversation', label: 'Conversation room', level: -1, x: -10.5, z: -13.75, look: [-11, -3, -18] },
]
export const LEVEL_NAMES = ['Sunk laboratory', 'Street floor', 'Lecture floor', 'Upper gallery']

export type Footprint = { x: number; z: number; w: number; d: number; level: Level }
export const TABLES: Record<string, Footprint> = {
  battery: { x: 0, z: -7.64, w: 2.85, d: 1.18, level: 0 },
  tray: { x: 5.35, z: -7.75, w: 2.2, d: 1, level: 0 },
  stage: { x: 0, z: -2.12, w: 3.5, d: 1.05, level: 0 },
  folio: { x: -3.7, z: -16.6, w: ft(11), d: ft(3 + 10 / 12), level: -1 },
  reading: { x: -3.7, z: -18.7, w: ft(11), d: ft(3 + 10 / 12), level: -1 },
}
export const MODEL_TABLES = [-4.6, 0, 4.6].map((x): Footprint => ({ x, z: 4.6, w: 1.65, d: 0.85, level: -1 }))
export const WORK_TABLES: Footprint[] = [
  { x: -4.8, z: -5.0, level: -2, w: 2.5, d: 1 },
  { x: -3.2, z: -17.8, level: -2, w: 2.5, d: 1 },
  { x: -10.6, z: -17, level: -1, w: 2.5, d: 1 },
  { x: -0.8, z: -6.8, level: -1, w: 2.5, d: 1 },
]
export const BOOKCASES: Footprint[] = [
  { x: -6.1, z: -5, level: -1, w: 0.6, d: 3.56 },
  { x: -7.25, z: -16.6, level: -1, w: 0.6, d: 3.56 },
  { x: -8.6, z: -7.8, level: 0, w: 0.6, d: 3.56 },
]
export const HALL_BENCHES = [
  { x: 8.23, z: -16.5, level: -1, w: 0.58, d: 2.7, face: -1 },
  { x: -13.03, z: -16.4, level: -1, w: 0.58, d: 2.1, face: 1 },
  { x: 3.13, z: -4.1, level: -1, w: 0.58, d: 2.1, face: -1 },
] as const satisfies readonly (Footprint & { face: number })[]
export const COLUMNS = [-2.55, 2.55].flatMap((x) => [0.75, 3.65, 6.55].map((z) => ({ x, z })))
export const FURNACES = [-5.9, 5.9].flatMap((x) => Array.from({ length: 8 }, (_, i) => ({ x, z: -0.59 + i * 1.13 })))
const furniture: Footprint[] = [...Object.values(TABLES), ...MODEL_TABLES, ...WORK_TABLES, ...BOOKCASES, ...HALL_BENCHES,
  ...COLUMNS.map((c): Footprint => ({ ...c, level: -1, w: 0.54, d: 0.54 })),
  ...FURNACES.map((f): Footprint => ({ ...f, level: -2, w: 1.20, d: 1.06 }))]
const between = (n: number, a: number, b: number) => n >= a - 0.001 && n <= b + 0.001
function admits(room: Room, x: number, z: number) {
  if (!between(x, room.x0, room.x1) || !between(z, room.z0, room.z1)) return false
  for (const side of ['x0', 'x1', 'z0', 'z1'] as const) {
    const across = side[0] === 'x'
    if (Math.abs((across ? x : z) - room[side]) < 0.16 &&
      !room.doors.some((d) => d.side === side && Math.abs(d.at - (across ? z : x)) < d.width / 2 - 0.10)) return false
  }
  return true
}
export function aisleHeight(radius: number) {
  if (radius < PIT_INNER) return 0
  if (radius < R - THEATRE.passage - 0.65) return Math.floor((radius - PIT_INNER) / ROW + 1) * 0.17
  return Math.max(0, Math.floor((R - 1.75 - radius) / 0.25) * 0.17)
}
export const NO_FURNITURE: readonly Footprint[] = []
export function walkSurface(x: number, z: number, previousY: number, extraFurniture: readonly Footprint[] = NO_FURNITURE): { y: number; room: string } | null {
  const near = (y: number) => Math.abs(y - previousY) <= 0.39
  const blocked = (t: Footprint) => near(elevation(t.level)) && Math.abs(x - t.x) < t.w / 2 + 0.13 && Math.abs(z - t.z) < t.d / 2 + 0.13
  if (furniture.some(blocked) || extraFurniture.some(blocked)) return null

  for (const st of STAIRCASES) {
    if (!between(x, st.left, st.left + 2 * STAIR.width)) continue
    for (const shaft of st.storeys) {
      const level = shaft.level
      if (!admits(shaft, x, z)) continue
      const base = elevation(level)
      if (between(z, STAIR.landing, STAIR.start) && near(base)) return { y: base, room: st.name }
      if (level === st.top) continue
      const half = (elevation(level + 1) - base) / 2
      if (between(z, STAIR.end, STAIR.turn) && near(base + half)) return { y: base + half, room: st.name }
      if (!between(z, STAIR.start, STAIR.end)) continue
      if (Math.abs(x - st.left - STAIR.width) < 0.15) continue
      const t = (z - STAIR.start) / (STAIR.end - STAIR.start)
      const y = base + half * (x < st.left + STAIR.width ? t : 2 - t)
      if (near(y)) return { y, room: st.name }
    }
  }
  for (const room of ROOMS) {
    if (near(elevation(room.level)) && admits(room, x, z)) return { y: elevation(room.level), room: room.name }
  }
  if (near(-RISE) && Math.abs(x) <= STREET_PLAN.walkEnd && between(z, STREET_PLAN.opposite + STREET_PLAN.area + 0.16, STREET_FRONT)) {
    if (z > STREET_FRONT - STREET_PLAN.area - 0.16 &&
        !Object.values(STREET_DOORS).some((entry) => Math.abs(x - entry.x) < entry.width / 2 - 0.13)) return null
    if (STREET_LAMPS.some((lamp) => Math.abs(x - lamp.x) < 0.27 && Math.abs(z - lamp.z) < 0.27)) return null
    if (Math.abs(x-STREET_COACH.x) < STREET_COACH.w/2 + 0.12 && Math.abs(z-STREET_COACH.z) < STREET_COACH.d/2 + 0.12) return null
    return { y: streetHeight(z), room: STREET.label }
  }
  if (near(0) && between(x, -R + 0.12, R - 0.12) && between(z, -APRON, 0)) {
    if (z < -APRON + 0.16 && Math.abs(x - 2.65) > 0.7) return null
    return { y: 0, room: 'Lecture theatre' }
  }
  const radius = Math.hypot(x, z)
  const angle = Math.atan2(z, x)
  const aisle = AISLES.some((a) => Math.abs(a - angle) * radius < 0.44)
  const end = angle < 0.15 || angle > Math.PI - 0.15
  if (z >= 0 && radius <= R + 0.12) {
    if (radius > R - 0.18 && !(x > 0 && Math.abs(z - 0.67) < 0.46)) return null
    if (near(GALLERY_Y) && radius >= GALLERY_INNER + 0.13 && (end || aisle || radius < GALLERY_INNER + 0.8)) return { y: GALLERY_Y, room: 'Upper gallery' }
    if (near(0) && (radius < PIT_INNER || end || radius > R - THEATRE.passage)) return { y: 0, room: radius > R - THEATRE.passage ? 'Covered pit passage' : 'Lecture theatre' }
    if (aisle && near(aisleHeight(radius))) return { y: aisleHeight(radius), room: 'Pit stairs' }
  }
  return null
}
