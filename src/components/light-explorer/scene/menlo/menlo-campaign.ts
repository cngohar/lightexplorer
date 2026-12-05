import { getSources } from '@/data/sources'
import { STAGED_BAKE } from '@/lib/filament-trials'
import { menloChapterUnlocked, type MenloProgress } from '@/lib/menlo-progress'
import { NEW_SHIFT, ORDERS, type Effect, type Inventory, type Order, type PartId, type PrototypeEffect, type Shift, type SlotId } from '../edison/factory-work'
import { MENLO_SCENARIO } from './menlo-scenario'

export type CarbonMethod = 'staged' | 'rapid' | 'paper-core' | 'clay'
export const CARBON_TEST_DEFLECTION = 43
export const MUFFLE_WEIGHTS = [0, 126, 250, 400] as const
export type MuffleWeight = (typeof MUFFLE_WEIGHTS)[number]
export const muffleOutcome = (weight: MuffleWeight | null) => weight === null ? 'empty' : weight === 0 ? 'warped' : 'sound'
export const DECEMBER_BAKE = 9
export const DECEMBER_THIN_GLASS = 29
export const DECEMBER_SPRENGEL = 30

export function shuntEffect(gap: number, voltage: number) {
  if (gap < (voltage >= 110 ? 37 : 23)) return 'chatter'
  if (gap > (voltage >= 135 ? 64 : 79)) return 'shunt-melt'
  return 'regulator'
}

export const SHUNT_RESULT = {
  chatter: 'The close-set contact shunted the current too soon. The arm chattered and the light went out.',
  'shunt-melt': 'The wide gap delayed contact. Current stayed in the spiral until it sagged and melted.',
  regulator: 'The spiral glowed briefly. The arm diverted current, then reopened as it cooled. Thermal lag ended the steady glow.',
}
type MenloMission = {
  id: number
  title: string
  date: string
  brief: string
  result: string
  sources: string[]
  initial: Shift
  orders: Order[]
  effect?: PrototypeEffect
}

const initial = (inventory: Inventory): Shift => ({ index: 0, held: null, inventory })
const move = (phase: string, part: PartId, destination: SlotId, placement: string, after?: number[]): Order =>
  ({ kind: 'move', phase, part, destination, placement, after })
const work = (phase: string, slot: SlotId, effect: Effect, label: string, description: string, after: number[], remove?: PartId[], output?: Inventory): Order =>
  ({ kind: 'work', phase, slot, label, description, effect, after, remove, output })
const testLeads = { copperA: 'copperA', copperB: 'copperB' } as const
const leads = [
  move('Test circuit', 'copperA', 'terminalA', 'Connect the first copper lead'),
  move('Test circuit', 'copperB', 'terminalB', 'Connect the second copper lead'),
]

function regulatedOrders(oxide: boolean): Order[] {
  const orders: Order[] = [
    move('Mount', 'platinumIridium', 'assemblyFilament', 'Seat the platinum-iridium spiral'),
    move('Mount', 'regulator', 'assemblyClampA', 'Fit the thermal shunt arm'),
    move('Mount', 'globe', 'assemblyGlobe', 'Bring the early glass globe to the mount'),
    ...(oxide ? [move('Mount', 'oxidePaste', 'assemblyClampB', 'Bring the oxide charge to the burner')] : []),
    ...leads,
  ]
  const mount = orders.length
  orders.push(
    work('Mount', 'assemblyGlobe', 'mount', oxide ? 'Coat and assemble the oxide burner' : 'Assemble the regulated lamp',
      oxide ? 'Fit the refractory charge and enclose the regulated burner.' : 'Join the burner, shunt and globe.',
      oxide ? [0, 1, 2, 3] : [0, 1, 2], oxide ? ['platinumIridium', 'regulator', 'globe', 'oxidePaste'] : ['platinumIridium', 'regulator', 'globe'],
      { prototype: 'assemblyMount' }),
    move('Exhaust', 'prototype', 'pumpCradle', 'Connect the globe to the early pump', [mount]),
    work('Exhaust', 'pumpCradle', 'pump', 'Exhaust the early globe', 'Operated with a simulated early pump.', [mount + 1]),
    work('Exhaust', 'pumpCradle', 'seal', 'Close the exhaust tip', 'Trap the available vacuum.', [mount + 2]),
    move('Test circuit', 'prototype', 'testHolder', 'Fit the regulated burner in the test stand', [mount + 3]),
    work('Test circuit', 'testSwitch', 'light', oxide ? 'Test the oxide-coated burner' : 'Calibrate the thermal shunt',
      'Observe the burner as the current rises and the shunt responds.', [mount - 2, mount - 1, mount + 4]),
  )
  return orders
}

const CARBON_RESULTS: Record<CarbonMethod, string> = {
  staged: `After the staged holds and final flame heating, the specimen was tested in an evacuated bulb on nine Condit & Hanson cells. Batchelor recorded a ${CARBON_TEST_DEFLECTION}° galvanometer deflection.`,
  rapid: 'Yellow oil escaped, the tube filled with white smoke, and the carbon broke. Batchelor suspected benzole or a related compound.',
  'paper-core': 'The paper core contracted as it heated and broke the spiral. Batchelor found this happened even with a very thin core.',
  clay: 'Clay was tried to insulate the spiral from itself. Batchelor found it made the spiral crack more readily.',
}

function carbonOrders(method: CarbonMethod): Order[] {
  const charge = move('Carbonize', 'tarLampblack', 'carbonOven', 'Load the tar and lampblack spiral')
  if (method !== 'staged') return [charge, work('Carbonize', 'carbonOven', 'bake',
    method === 'rapid' ? 'Heat the spiral rapidly' : method === 'paper-core' ? 'Bake on a paper core' : 'Bake with clay insulation',
    'Watch the specimen during heating.', [0], ['tarLampblack'], { prototype: 'carbonOven' })]

  return [
    charge,
    ...STAGED_BAKE.map(({ fahrenheit, hold }, index) => work('Carbonize', 'carbonOven', 'bake', `Hold at ${fahrenheit}°F`,
      `Historical hold of ${hold}. The simulation compresses the hold.`, [index])),
    work('Carbonize', 'carbonOven', 'heat', 'Finish heating over a flame', 'Batchelor heated the tube over a flame before mounting the specimen.', [3], ['tarLampblack'], { prototype: 'carbonOven' }),
    move('Mount', 'prototype', 'assemblyMount', 'Bring the baked carbon to the mounting jig', [4]),
    move('Mount', 'globe', 'assemblyGlobe', 'Bring the experimental globe to the mount', [4]),
    work('Mount', 'assemblyGlobe', 'mount', 'Mount the baked carbon in glass', 'Join the baked carbon to leads in the experimental globe.', [5, 6], ['globe']),
    move('Exhaust', 'prototype', 'pumpCradle', 'Connect the lamp to the pump', [7]),
    work('Exhaust', 'pumpCradle', 'pump', 'Draw a vacuum', 'The source describes a test in vacuum on nine cells.', [8]),
    work('Exhaust', 'pumpCradle', 'seal', 'Close the exhaust tip', 'Keep air off the hot carbon during the test.', [9]),
    move('Test circuit', 'prototype', 'testHolder', 'Mount the evacuated carbon specimen', [10]),
    ...leads.map((lead) => ({ ...lead, after: [4] })),
    work('Test circuit', 'testSwitch', 'light', 'Test on nine cells', 'Watch the galvanometer during the nine-cell test.', [11, 12, 13]),
  ]
}

const cottonOrders = [
  move('Carbonize', 'cottonThread', 'carbonOven', 'Load straight, uncoated Coats thread'),
  work('Carbonize', 'carbonOven', 'bake', 'Carbonize the uncoated thread', 'The notebook describes a closed chamber and straight thread attached to platinum wires.', [0], ['cottonThread'], { cottonThread: 'carbonOven' }),
  move('Mount', 'cottonThread', 'assemblyFilament', 'Seat the straight carbon thread', [1]),
  move('Mount', 'platinumA', 'assemblyClampA', 'Bring the left platinum lead to the mount'),
  move('Mount', 'platinumB', 'assemblyClampB', 'Bring the right platinum lead to the mount'),
  move('Mount', 'globe', 'assemblyGlobe', 'Bring the glass globe to the mount'),
  work('Mount', 'assemblyGlobe', 'mount', 'Assemble the cotton-thread lamp', 'Join the globe and the platinum leads, leaving the exhaust tip open.', [2, 3, 4, 5], ['cottonThread', 'platinumA', 'platinumB', 'globe'], { prototype: 'assemblyMount' }),
  move('Exhaust', 'prototype', 'pumpCradle', 'Connect the October lamp to the pump', [6]),
  work('Exhaust', 'pumpCradle', 'pump', 'Draw a high vacuum', 'Take the initial air out through the exhaust connection.', [7]),
  work('Exhaust', 'pumpCradle', 'dry', 'Warm and exhaust the burner', 'Simulated warming helps release residual gas.', [8]),
  work('Exhaust', 'pumpCradle', 'seal', 'Seal the October lamp', 'Close the thin tube while the globe is evacuated.', [9]),
  move('Test circuit', 'prototype', 'testHolder', 'Fit the cotton-thread lamp', [10]),
  ...leads,
  work('Test circuit', 'testSwitch', 'fit', 'Prepare the 18-cell test', 'Finish connecting the battery bank, then replay both stages at the Test Bench.', [11, 12, 13]),
]

// The December work orders already define the model, tool paths and stock.
const decemberAfter: Record<number, number[]> = {
  3: [0, 1, 2], 5: [4], 7: [6], 9: [8], 10: [DECEMBER_THIN_GLASS], 15: [10, 11, 12, 13, 14],
  17: [16], 18: [28], 19: [18], 22: [19, 20, 21], 23: [22], 24: [22, 23],
  27: [24, 25, 26],
}
const decemberRough = work('Vacuum & seal', 'pumpCradle', 'pump', 'Rough out the air with the Geissler pump', 'The percentages are simulated. Start by removing most of the air.', [16])
const decemberOrders = [
  ...ORDERS.map((order, i) => i === 17 ? decemberRough : { ...order, after: decemberAfter[i] }),
  work('Vacuum & seal', 'pumpCradle', 'dry', 'Warm and degas the December lamp', 'Pump while warming the burner to release residual gases.', [DECEMBER_SPRENGEL]),
  work('Lead-in wires', 'stemJig', 'blow', 'Blow the inside glass thinner', 'Böhm blew thinner inside glass for lamps 137–140. The shape and hand motions shown here are an interpretive reconstruction.', [3]),
  work('Vacuum & seal', 'pumpCradle', 'mercury', 'Exhaust with the Sprengel fall-tubes', 'Falling mercury carries away traces of air. The exact pump for this specimen is uncertain.', [17]),
]

export const MENLO_MISSIONS: MenloMission[] = [
  {
    id: 1, title: 'Open-Air Platinum Spiral', date: '1878 · Guided tutorial',
    brief: 'Can a coiled platinum wire glow in air? Gather platinum, clamps and copper leads, assemble the burner and try the Test Bench.',
    result: 'The low-resistance spiral drew a surge of current and sagged. Edison’s later experiments found that air absorbed as the metal heated weakened it and lowered the temperature at which it melted.',
    sources: ['rutgers-platinum-filament'], effect: 'melt',
    initial: initial({ platinumSpiral: 'paper', clampA: 'clampA', clampB: 'clampB', ...testLeads }),
    orders: [
      move('Assembly', 'platinumSpiral', 'assemblyFilament', 'Seat the platinum spiral between the clamps'),
      move('Assembly', 'clampA', 'assemblyClampA', 'Fit the left clamp'),
      move('Assembly', 'clampB', 'assemblyClampB', 'Fit the right clamp'),
      work('Assembly', 'assemblyMount', 'mount', 'Assemble the open-air burner', 'Tighten the platinum spiral in its open test holder.', [0, 1, 2], ['platinumSpiral', 'clampA', 'clampB'], { prototype: 'assemblyMount' }),
      move('Test circuit', 'prototype', 'testHolder', 'Mount the burner on the open bench', [3]),
      ...leads,
      work('Test circuit', 'testSwitch', 'light', 'Test the platinum spiral', 'Watch the galvanometer surge as the filament heats in air.', [4, 5, 6]),
    ],
  },
  {
    id: 2, title: 'Thermal Regulator', date: 'October 1878–April 1879',
    brief: 'Can a mechanical shunt protect the platinum-iridium spiral? Fit the arm, an early glass globe and pump, then close the test circuit.',
    result: 'The arm shunted current as it heated, then opened again as it cooled. The simulated lamp flickers and overheats as the mechanism lags behind the hot spiral.',
    sources: ['us-214636', 'us-214637', 'rutgers-platinum-filament', 'us-227229'], effect: 'regulator',
    initial: initial({ platinumIridium: 'paper', regulator: 'plateA', globe: 'blower', ...testLeads }),
    orders: regulatedOrders(false),
  },
  {
    id: 3, title: 'Oxide Burner', date: 'December 1878–September 1879',
    brief: 'Can a refractory charge protect the burner at a brighter test setting? Collect the platinum-iridium burner, oxide charge, regulator and globe.',
    result: 'The simulated burner glows briefly before its brittle refractory coating cracks and flakes. Edison’s patent describes refractory oxides and finely divided platinum or iridium.',
    sources: ['us-219628', 'rutgers-september-oxides'], effect: 'flake',
    initial: initial({ platinumIridium: 'paper', regulator: 'plateA', oxidePaste: 'binder', globe: 'blower', ...testLeads }),
    orders: regulatedOrders(true),
  },
  {
    id: 4, title: 'Carbon Spirals', date: '21 October 1879',
    brief: 'Can controlled heating keep tar and lampblack intact? Load the charge at the Filament Bench and choose a heating method. Bring a sound specimen through mounting, exhaust and testing.',
    result: CARBON_RESULTS.staged, sources: ['rutgers-batchelor-1830', 'rutgers-batchelor-1831'], effect: 'steady',
    initial: initial({ tarLampblack: 'paper', globe: 'blower', ...testLeads }), orders: carbonOrders('staged'),
  },
  {
    id: 5, title: 'October 22 Cotton Thread', date: '22 October 1879',
    brief: 'Can straight Coats six-cord thread hold in a high vacuum? Carbonize the thread, fit the platinum leads, degas and seal. Replay the 18-cell test and the step-up.',
    result: 'The 18-cell test held for 13½ hours at roughly half a candle. Batchelor recorded 113 Ω rising to about 140 Ω. The glass cracked about an hour after adding cells.',
    sources: ['rutgers-batchelor-1831'], effect: 'cotton',
    initial: initial({ cottonThread: 'paper', platinumA: 'platinumA', platinumB: 'platinumB', globe: 'blower', ...testLeads }),
    orders: cottonOrders,
  },
  {
    id: 6, title: 'December 31 Demonstration', date: '31 December 1879',
    brief: 'Carbonize a Bristol-board horseshoe between weighted cards and work the inside glass thinner. Exhaust and seal the lamp, then fit the bound contacts into the wooden holder.',
    result: MENLO_SCENARIO.result, sources: ['us-223898', 'rutgers-december-muffle', 'si-nmah-995925', 'si-nmah-705033'],
    initial: NEW_SHIFT, orders: decemberOrders,
  },
]

export function nextMenloChapter(progress: MenloProgress, afterChapter = 0) {
  return MENLO_MISSIONS.find(({ id }) => id > afterChapter && !progress.completed.includes(id) && menloChapterUnlocked(progress, id))?.id
}

export function menloMission(id: number, carbon: CarbonMethod): MenloMission {
  const mission = MENLO_MISSIONS.find((chapter) => chapter.id === id) ?? MENLO_MISSIONS[0]
  if (mission.id !== 4 || carbon === 'staged') return mission
  return { ...mission, result: CARBON_RESULTS[carbon], orders: carbonOrders(carbon), effect: 'soot' }
}

export function menloScenario(mission: MenloMission, oxideName?: string) {
  return {
    ...MENLO_SCENARIO, date: mission.date, orders: mission.orders, initial: mission.initial, finish: mission.title,
    result: mission.result, artifact: getSources(mission.sources)[0].url,
    names: oxideName ? { ...MENLO_SCENARIO.names, oxidePaste: `${oxideName} charge` } : MENLO_SCENARIO.names,
  }
}
