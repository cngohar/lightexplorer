import { EDWARDS } from '@/data/delarue-survey'
import { interiorWall, shellWalls, stop, type Venue } from './delarue-layout'

const door = 0,
  doorWidth = 1.7
export const HALL_FRONT = -12.8
export const STAGE_Z = -31.55
// The 1890s width steps out on the west at z = -22.3. The street-to-mews trace
// bounds the reconstruction. Baynes supplies the interior arrangement, not a scale.
// Baynes shows the central pit as well as the raised banks. The distribution of 600
// places among the continuous benches is an exhibit assumption. The centre aisle
// stays clear right through to the lecture table.
export const TIERS = [
  { x: -3.45, z: -22.7, width: 2.22, depth: 15.3, facing: 'east', rows: 4, placesPerRow: 34 },
  { x: 3.75, z: -18.37, width: 1.65, depth: 7.64, facing: 'west', rows: 3, placesPerRow: 17 },
  { x: 6.65, z: -26.74, width: 5.5, depth: 8.6, facing: 'west', rows: 9, placesPerRow: 19 },
  { x: -2.01, z: -14.02, width: 2.7, depth: 1.85, facing: 'stage', rows: 3, placesPerRow: 6 },
  { x: 2.01, z: -14.02, width: 2.7, depth: 1.85, facing: 'stage', rows: 3, placesPerRow: 6 },
  { x: -1.47, z: -22.1, width: 1.36, depth: 13.6, facing: 'pit', rows: 20, placesPerRow: 3 },
  { x: 1.77, z: -22.1, width: 1.81, depth: 13.6, facing: 'pit', rows: 20, placesPerRow: 4 },
  { x: 3.3, z: -25.56, width: 0.92, depth: 4.94, facing: 'pit', rows: 7, placesPerRow: 2 },
  { x: 2.1, z: -34.47, width: 5.89, depth: 2.44, facing: 'apse', rows: 4, placesPerRow: 13 },
] as const
export const MARYLEBONE_LAYOUT: Venue = {
  id: 'marylebone-1836',
  name: '17 Edwards Street',
  street: 'Edwards Street',
  date: '12 September 1836',
  ...EDWARDS,
  door,
  doorWidth,
  walls: [
    ...shellWalls(EDWARDS.outline, door, doorWidth, 7.6),
    interiorWall(-1.2, -1.15, -1.2, -4.2, 3.3),
    interiorWall(-1.2, -5.7, -1.2, -11.8, 3.3),
    interiorWall(1.3, -1.15, 1.3, -6, 3.3),
    interiorWall(1.3, -7.5, 1.3, -11.8, 3.3),
    interiorWall(1.3, -6.4, 4.46, -6.4, 3.3),
    interiorWall(-4.45, HALL_FRONT, -0.9, HALL_FRONT, 4.4),
    interiorWall(0.9, HALL_FRONT, 4.6, HALL_FRONT, 4.4),
  ],
  obstacles: [
    ...TIERS,
    { x: 0.1, z: STAGE_Z, width: 3.0, depth: 1.1 },
    { x: 5.85, z: STAGE_Z, width: 4.8, depth: 1.4 },
  ],
  stops: [
    stop('street', 'Edwards Street', 0.4, EDWARDS.streetWidth - 2.75, [0, 2.95, 0]),
    stop('entry', 'Townhouse passage', 0, -1.15, [0, 1.55, -12]),
    stop('gallery', 'Amphitheatre', 0.02, -15.4, [0.1, 3.45, STAGE_Z]),
    stop('lecture', 'Hemming’s lecture', 0.05, STAGE_Z + 3.0, [0.1, 1.1, STAGE_Z]),
  ],
}
