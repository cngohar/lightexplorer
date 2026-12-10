import { BUNHILL } from '@/data/delarue-survey'
import { interiorWall, shellWalls, stop, type Venue } from './delarue-layout'

const door = 0.85,
  doorWidth = 1.45
// The map supplies the shell. All section heights, openings and fixtures are reconstructed.
export const BUNHILL_LAYOUT: Venue = {
  id: 'bunhill-row',
  name: '110 Bunhill Row',
  street: 'Bunhill Row',
  date: '1836–40',
  ...BUNHILL,
  door,
  doorWidth,
  walls: [...shellWalls(BUNHILL.outline, door, doorWidth, 6.8), interiorWall(-3.3, -3.55, -0.6, -3.55, 2.7)],
  obstacles: [
    { x: -1.55, z: -2.45, width: 2.08, depth: 0.82 },
    { x: -1.85, z: -6.4, width: 2.1, depth: 0.9 },
    { x: -1.88, z: -9.65, width: 2.1, depth: 0.95 },
    { x: 1.15, z: -9.65, width: 1.3, depth: 0.82 },
  ],
  stops: [
    stop('street', 'Bunhill Row', 0.65, BUNHILL.streetWidth - 0.65, [0, 2.6, 0]),
    stop('entry', 'Workshop threshold', door, -0.55, [-1.2, 1.1, -3]),
    stop('battery', 'Copper-sulphate cells', -1.51, -1.36, [-1.55, 1.05, -2.45]),
    stop('pump', 'Vessel & air pump', -1.85, -5.14, [-1.85, 1.09, -6.4]),
    stop('trial', 'Thermal trial', -1.88, -8.42, [-1.88, 1.1, -9.65]),
    stop('ledger', 'Evidence & cost ledger', 1.1, -8.4, [1.15, 1.0, -9.65]),
  ],
}
