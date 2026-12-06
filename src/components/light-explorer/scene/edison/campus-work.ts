import { AISLE, BUILDINGS, type CampusArea } from './campus-layout'
import { SLOTS, STATIONS, WALK_UP_X, type Action, type PartId, type SlotId, type StationId } from './factory-work'

export type CampusStations = Record<StationId, { building: keyof typeof BUILDINGS; name: string; color: string; x: number; z: number }>

export function standAt(station: StationId, z?: number, stations: CampusStations = STATIONS) {
  const bench = stations[station]
  return {
    x: BUILDINGS[bench.building].x + Math.sign(bench.x) * WALK_UP_X,
    z: BUILDINGS[bench.building].z + Math.max(AISLE.far, Math.min(AISLE.near, z ?? bench.z)),
  }
}

export function workSpot(action: Action, stations: CampusStations = STATIONS) {
  const { station, point } = SLOTS[action.slot]
  return standAt(station, point[2], stations)
}

export const FREE_LAB_SPOT = standAt('test', -4.31)
export const TONGS_SLOTS = ['shopTongs', 'glassTongs'] as const
export type TongsSlot = typeof TONGS_SLOTS[number]
export type TongsLocation = TongsSlot | 'hand'

export type Practice = { action: Action; input?: PartId; output?: PartId; note: string }

export const PRACTICES: Practice[] = [
  { action: { index: -1, verb: 'work', slot: 'shopVise', label: 'Try the bench vise', effect: 'fit' }, note: 'Close the jaws around a sample strip.' },
  { action: { index: -1, verb: 'work', slot: 'stemJig', label: 'Practice fusing a stem', effect: 'heat' }, input: 'tube', output: 'stem', note: 'Watch the glass close around the lead-in wires.' },
  { action: { index: -1, verb: 'work', slot: 'blower', label: 'Practice free-blowing glass', effect: 'blow' }, output: 'globe', note: 'Turn the hot glass as the envelope grows.' },
  { action: { index: -1, verb: 'work', slot: 'paperJig', label: 'Practice cutting a horseshoe', effect: 'cut' }, input: 'paper', output: 'paperLoop', note: 'The cut shape matches the surviving December lamp; the referenced paper-clamp drawing remains unavailable.' },
  { action: { index: -1, verb: 'work', slot: 'carbonOven', label: 'Try the carbonizing box', effect: 'bake' }, input: 'paperLoop', output: 'carbon', note: 'A compressed demonstration of carbonizing; support details for the December 31 lamp are unresolved.' },
  { action: { index: -1, verb: 'work', slot: 'assemblyGlobe', label: 'Practice joining glass', effect: 'heat' }, input: 'globe', output: 'lamp', note: 'Fuse the sample globe and stem at the neck.' },
  { action: { index: -1, verb: 'work', slot: 'pumpCradle', label: 'Try the vacuum pump', effect: 'pump' }, input: 'lamp', output: 'lamp', note: 'Watch the reconstructed pump draw air from the lamp.' },
  { action: { index: -1, verb: 'work', slot: 'pumpCradle', label: 'Practice sealing the tip', effect: 'seal' }, input: 'lamp', output: 'lamp', note: 'Close the exhaust tip of the sample lamp.' },
  { action: { index: -1, verb: 'work', slot: 'contactRest', label: 'Try the soldering iron', effect: 'solder' }, input: 'lamp', output: 'lamp', note: 'Touch the sample contacts with the heated copper tip.' },
  { action: { index: -1, verb: 'work', slot: 'testSwitch', label: 'Light a sample lamp', effect: 'light' }, input: 'lamp', output: 'lamp', note: 'Close the switch and watch the carbon light up.' },
]

export const TONGS_TRIAL: Practice = {
  action: { index: -1, verb: 'work', slot: 'blower', label: 'Use tongs at the Glass House bench', effect: 'fit' },
  input: 'gather', output: 'gather', note: 'Grip the sample glass with the tongs you brought.',
}

export function practiceAt(area: CampusArea, practices = PRACTICES, stations: CampusStations = STATIONS) {
  return practices.filter(({ action }) => stations[SLOTS[action.slot].station].building === area)
}

export function demoFor(action: Action | null, practices = PRACTICES, toolTrial: Practice | null = TONGS_TRIAL) {
  return action?.index === -1 ? (action === toolTrial?.action ? toolTrial : practices.find((demo) => demo.action === action)) : undefined
}

export function tongsAction(slot: TongsSlot, take: boolean, toolName = 'glassworking tongs'): Action {
  return { index: -1, verb: take ? 'take' : 'place', part: 'tongs', slot, label: take ? 'Pick up ' + toolName : 'Set down the ' + toolName }
}

export function sampleSlot(slot: SlotId) {
  return slot === 'testSwitch' ? 'testHolder' : slot
}
