import type { CampusPoint } from '../campus/campus-position'
import type { Vec } from '../davy/DavyParts'

export type Point = CampusPoint
export type StationId = 'battery' | 'burner' | 'rail' | 'ledger'
export type Destination = StationId | 'entrance' | 'street'
export const BENCH_TOP = 0.86
export const EYE_HEIGHT = 1.62
export const PERSON_RADIUS = 0.22
export const ARRIVAL: Vec = [-1.8, EYE_HEIGHT, 13.9]
export const ARRIVAL_LOOK: Vec = [0, 3.35, 0]
export const RAIL_LAMP_X = -0.43

// Trace of the National Library of Scotland's georeferenced OS Dundee town plan,
// 1857–58. Coordinates are pixels on the street-up working sheet (864 × 816).
// The published plan image is turned through 180° to keep its lettering upright.
// The resampled sheet has 24 px/m at 56.459° N. Its front wall defines local X.
const ORIGIN = [479, 544]
const length = Math.hypot(512, -9)
const cos = 512 / length, sin = -9 / length
export function surveyPoint(px: number, py: number): Point {
  const dx = px - ORIGIN[0], dy = py - ORIGIN[1]
  return { x: (dx * cos + dy * sin) / 24, z: (-dx * sin + dy * cos) / 24 }
}
export function onSurveySheet({ x, z }: Point) {
  return { x: 864 - ORIGIN[0] - 24 * (x * cos - z * sin), y: 816 - ORIGIN[1] - 24 * (x * sin + z * cos) }
}
type Pair = [number, number]
const trace = (...p: Pair[]) => p.map(([x, y]) => surveyPoint(x, y))

export const OUTLINE = trace([223, 548.5], [212, 165], [599, 163], [600, 71], [725, 71], [736, 539.5])
export const FRONT_LEFT = OUTLINE[0].x, FRONT_RIGHT = OUTLINE[OUTLINE.length - 1].x
export const DOOR_HALF = 0.98
export const FRONT_BAYS = [269, 365, 479, 597, 694].map(px => surveyPoint(px, 544).x)
export const STREET_EDGE = 2.6
export const STREET_LIMIT = 15.9
export const ENTRY = { x: 0, z: -1.65 }
export const STREET = { x: ARRIVAL[0], z: ARRIVAL[2] }

export type Wall = { a: Point; b: Point; thickness: number }
const line = (a: Point, b: Point, thickness: number): Wall => ({ a, b, thickness })
function wallsAlong(p: Point[], thickness: number) {
  return p.slice(1).map((b, i) => line(p[i], b, thickness))
}
export const OUTER_WALLS = wallsAlong(OUTLINE, 0.48)
const front = (x: number) => ({ x, z: 0 })
export const FRONT_WALLS = [line(front(FRONT_LEFT), front(-DOOR_HALF), 0.48), line(front(DOOR_HALF), front(FRONT_RIGHT), 0.48)]
// The four interruptions in the transverse wall and the small compartments behind
// it are visible on both town plans. Preserve those physical passages.
export const SCREEN_WALLS = [
  ...wallsAlong(trace([222, 284], [237, 284]), 0.48),
  ...wallsAlong(trace([267, 284], [345, 283]), 0.48),
  ...wallsAlong(trace([379, 283], [451, 282]), 0.48),
  ...wallsAlong(trace([491, 281], [578, 280]), 0.48),
  ...wallsAlong(trace([605, 278], [726, 277]), 0.48),
]
export const REAR_WALLS = [
  ...wallsAlong(trace([315, 187], [316, 244]), 0.25),
  ...wallsAlong(trace([315, 201], [372, 201], [372, 241], [350, 241]), 0.25),
  ...wallsAlong(trace([408, 246], [406, 158]), 0.36),
  ...wallsAlong(trace([528, 245], [528, 184], [549, 184]), 0.32),
  ...wallsAlong(trace([529, 239], [569, 238], [569, 215]), 0.23),
  ...wallsAlong(trace([609, 244], [603, 159]), 0.32),
]
export const WALLS = [...OUTER_WALLS, ...FRONT_WALLS, ...SCREEN_WALLS, ...REAR_WALLS]

type Station = {
  id: StationId; number: number; label: string; title: string; place: string; task: string
  at: Point; yaw: number; benchWidth: number; width: number; eye: Vec; look: Vec; stepBack: Point
}
export function localPoint(at: Point, yaw: number, x: number, z: number): Point {
  return { x: at.x + x * Math.cos(yaw) + z * Math.sin(yaw), z: at.z - x * Math.sin(yaw) + z * Math.cos(yaw) }
}
function station(id: StationId, number: number, label: string, title: string, place: string, task: string,
  at: Point, yaw: number, benchWidth: number, width: number, focusX = 0): Station {
  const eye = localPoint(at, yaw, focusX + 0.05, 1.1)
  const look = localPoint(at, yaw, focusX, 0)
  return { id, number, label, title, place, task, at, yaw, benchWidth, width,
    eye: [eye.x, id === 'rail' ? 1.49 : 1.41, eye.z], look: [look.x, 1.01, look.z], stepBack: localPoint(at, yaw, 0, 1.95) }
}
export const STATIONS: Record<StationId, Station> = {
  battery: station('battery', 1, 'Battery', 'The voltaic chest', 'Rear bay · south end', 'Fit, charge and link the one-inch plates.', { x: -8.55, z: -14.5 }, 0, 2.02, 0.96),
  burner: station('burner', 2, 'Burner', 'The burner bench', 'Assembly hall · south windows', 'Fit a specimen and compare the tube, candle, wind and water.', { x: -6.75, z: -2.55 }, Math.PI, 2.44, 1.14, -0.12),
  rail: station('rail', 3, 'Reading rail', 'The reading rail', 'Assembly hall · north end', 'Set the distance from the lamp to the page and compare one, two and three lights.', { x: 6.5, z: -6.8 }, -Math.PI / 2, 3.12, 1.65),
  ledger: station('ledger', 4, 'Ledger', 'The Dundee ledger', 'Rear return · north end', 'File the reading beside the dated notices and letters.', { x: 7.7, z: -16.7 }, 0, 2.12, 1.15),
}
export const VISIT_ORDER = Object.values(STATIONS)
export function destination(id: Destination): Point {
  if (id === 'entrance') return ENTRY
  if (id === 'street') return STREET
  const { eye } = STATIONS[id]
  return { x: eye[0], z: eye[2] }
}
export function railFocus(inches: number, inchM: number) {
  const s = STATIONS.rail
  const p = localPoint(s.at, s.yaw, RAIL_LAMP_X + inches * inchM, 0)
  return [p.x, BENCH_TOP + 0.167, p.z] as Vec
}
export type Area = 'street' | 'threshold' | 'hall' | 'passage' | 'south' | 'north'
export const AREAS: Record<Area, string> = {
  street: 'Union Street', threshold: 'Street entrance', hall: 'The assembly hall', passage: 'Rear cross-passage',
  south: 'South rear bay', north: 'North rear return',
}
export function areaAt({ x, z }: Point): Area {
  if (z > 0.55) return 'street'
  if (z > -2.15 && Math.abs(x) < 1.8) return 'threshold'
  if (z > -10.72) return 'hall'
  if (z < -12.22 && x < -6.35) return 'south'
  if (z < -12.14 && x > 5.65) return 'north'
  return 'passage'
}
export function nearestStation(p: Point) {
  return VISIT_ORDER.find(s => Math.hypot(s.eye[0] - p.x, s.eye[2] - p.z) < 1.2)?.id ?? null
}

export type TreadBank = { start: Point; end: Point; width: number; lines: number }
// Symbols on the surveyed plan. Their horizontal extents are recorded, their
// storey heights are not. Keep the stair wells out of the public walking surface.
function bank(x: number, y0: number, y1: number, width: number, lines: number): TreadBank {
  return { start: surveyPoint(x, y0), end: surveyPoint(x, y1), width: width / 24, lines }
}
export const STAIR_BANKS = [bank(433, 192, 245, 28, 9), bank(470, 192, 245, 32, 9), bank(506, 191, 244, 30, 9), bank(595, 176, 240, 17, 11)]
