import { SLOTS } from '../edison/factory-work'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'
import { INSPECT, WORKSTATIONS, UPPER, stationOrigin, type MenloFocus, type MenloRoom } from './menlo-layout'

export const TEST_BENCH = SLOTS.testHolder.point.map((n, i) => n + stationOrigin('test')[i] - (i === 1 ? 1.14 : 0)) as [number, number, number]
export const VACUUM_BENCH: [number, number, number] = [WORKSTATIONS.vacuum.x + 0.16, UPPER + 0.04, WORKSTATIONS.vacuum.z]
type Frame = [number, number, number, number, number, number]
const labFrame = (origin: [number, number, number], pose: Frame): Frame =>
  [pose[0] + origin[0], pose[1] + origin[1], pose[2] + origin[2], pose[3] + origin[0], pose[4] + origin[1], pose[5] + origin[2]]

const test: Frame = [-0.3, 1.92, 2.2, 0, 1.45, 0]
const BUILD_FRAMES: Frame[] = [
  [0.4, 1.55, 1.9, 0, 1.22, 0],
  [0.4, 1.55, 1.9, 0, 1.22, 0],
  [0.45, 1.6, 1.6, 0, 1.3, 0],
  [0.35, 1.66, 1.4, 0, 1.47, 0],
  [0.35, 1.66, 1.4, 0, 1.47, 0],
  [0.55, 1.85, 2.2, 0, 1.5, 0],
  [-0.8, 1.95, 2, -0.28, 1.57, 0],
  [0.25, 2, 1.5, 0, 1.86, 0],
  [0.55, 1.85, 2.2, 0, 1.5, 0],
]
export const TOUR_ROOMS: MenloRoom[] = ['yard', 'upperLab', 'upperLab', 'upperLab', 'shop']
export function menloFrame(focus: MenloFocus | null, tour: number, build: number, exploded: boolean): Frame | null {
  if (tour >= 0) {
    return [
      [18, 12, 32, 3, 2.6, -1],
      labFrame([WORKSTATIONS.filament.x, UPPER, WORKSTATIONS.filament.z], [0.55, 1.76, 2.12, 0, 1.17, 0]),
      labFrame(VACUUM_BENCH, EDISON_TOUR_STOPS[2].pose),
      labFrame(TEST_BENCH, EDISON_TOUR_STOPS[3].pose),
      [23.3, 2.42, -39.5, 24, 1.15, -43.2],
    ][tour] as Frame
  }
  if (focus === 'test') return labFrame(TEST_BENCH, BUILD_FRAMES[build] ?? (exploded ? [-0.36, 2.54, 3.3, 0, 1.95, 0] : test))
  if (focus === 'vacuum') return labFrame(VACUUM_BENCH, [-0.83, 2.19, 2.86, -0.63, 1.34, 0])
  if (focus === 'filament') return labFrame([WORKSTATIONS.filament.x, UPPER, WORKSTATIONS.filament.z], [0.65, 1.92, 2.3, 0, 1.19, 0])
  if (focus === 'trials') return [0.35, 2.36, 1.46, -1.53, 1.12, -2.27]
  if (focus) {
    const { x, z, level } = INSPECT[focus]
    const depth = focus === 'office' || focus === 'library' ? 2.4 : focus === 'generator' ? 2.2 : 1.28
    return [x + 0.15, level * UPPER + 2.15, z + 1.65, x, level * UPPER + 1.16, z - depth]
  }
  return null
}
