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
const DECEMBER_BAKE = 9
const DECEMBER_DEGAS = 28
const DECEMBER_SPRENGEL = 29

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
function preparation(part: PartId, slot: SlotId, effect: Effect, label: string, description: string, output: Inventory, source: string) {
  return { stock: { [part]: slot }, order: { ...work('Prepare stock', slot, effect, label, description, [], [part], output), source } }
}

function withPreparation(stock: Inventory, orders: Order[], ...steps: ReturnType<typeof preparation>[]) {
  return {
    initial: initial(Object.assign({}, stock, ...steps.map((step) => step.stock))),
    orders: [...steps.map((step) => step.order), ...orders.map((order) => order.after
      ? { ...order, after: order.after.map((index) => steps.length + index) }
      : order)],
  }
}

const copperLeads = preparation('copperWire', 'menloWireWork', 'cut', 'Cut and loop the copper test leads',
  'Cut two lengths of supplied copper wire and loop the ends for binding posts. Franklin Pope describes this terminal connection in an 1872 telegraph journal. These leads connect the external test circuit.',
  { copperA: 'copperA', copperB: 'copperB' }, 'pope-1872-binding-posts')
const platinumSpiral = preparation('platinumWire', 'menloCoiling', 'wind', 'Wind the platinum spiral',
  'Wind the platinum wire into a spiral. Edison describes making a spiral and securing it to clamping posts in his 1879 paper on heating platinum.',
  { platinumSpiral: 'menloCoiling' }, 'rutgers-platinum-spiral-paper')
const platinumIridiumSpiral = preparation('platinumIridiumWire', 'menloCoiling', 'wind', 'Wind the platinum-iridium spiral',
  'Coil the platinum-iridium wire. Edison’s March 1879 vacuum-lamp draft describes winding that alloy wire on a small spool.',
  { platinumIridium: 'menloCoiling' }, 'rutgers-platinum-iridium-coil')
const shunt = preparation('shuntParts', 'menloShuntWork', 'fit', 'Assemble the thermal shunt',
  'Connect the thin expansion wire between the lever and its support, then set the movable contact. Patent 214,636 shows how the expanding wire lets the lever close the shunt.',
  { regulator: 'menloShuntWork' }, 'us-214636')
const experimentalGlobe = preparation('gather', 'blower', 'blow', 'Blow an experimental glass globe',
  'Shape a softened glass charge with a blowpipe. Menlo Park employed a lamp-blower and ordered tables with bellows in 1879. The globe here represents that workshop process.',
  { globe: 'blower' }, 'rutgers-december-orders')
const magnesiaCharge = preparation('oxideStock', 'menloFilamentPrep', 'mix', 'Mix magnesia with finely divided iridium',
  'Patent 219,628 describes mixing refractory oxides such as magnesia with finely divided metals such as iridium. This step illustrates that patent method.',
  { oxidePaste: 'menloFilamentPrep' }, 'us-219628')
const straightCarbon = preparation('carbonStock', 'menloFilamentPrep', 'press', 'Form and attach the straight carbon specimen',
  'Batchelor formed a straight piece of carbon and fastened it to two wires before heating it in a closed tube. The entry leaves the mixture and tool unspecified.',
  { straightCarbon: 'menloFilamentPrep' }, 'rutgers-batchelor-1830-results')
const carbonSpiral = preparation('tarLampblackStock', 'menloFilamentPrep', 'wind', 'Roll and wind the lampblack spiral',
  'Roll the tarred lampblack into a slender wire and wind it into a spiral. The Edison Papers describe the lampblack analogy and Batchelor recorded the spiral trials.',
  { tarLampblack: 'menloFilamentPrep' }, 'rutgers-carbon-filament')
const cottonThread = preparation('cottonSpool', 'menloFilamentPrep', 'cut', 'Take a length of Coats cotton thread',
  'Prepare a straight length of No. 24 six-cord thread. Batchelor records taking a piece of this thread and fastening it to platinum wires before carbonizing.',
  { cottonThread: 'menloFilamentPrep' }, 'rutgers-batchelor-1831')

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
      oxide ? 'Fit the issued refractory charge and enclose the burner. The September list establishes the trial materials.' : 'Join the burner, shunt and globe.',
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
  staged: `Batchelor records a separate straight-carbon test: staged heating, a final flame, then an evacuated bulb on nine Condit & Hanson cells produced a ${CARBON_TEST_DEFLECTION}° galvanometer deflection. This reading does not establish a durable finished lamp; the mounting sequence here is reconstructed.`,
  rapid: 'As Batchelor heated a straight carbon specimen, yellow oil escaped, the tube filled with white smoke, and the carbon broke. He suspected benzole or a related compound.',
  'paper-core': 'The paper core contracted as it heated and broke the spiral. Batchelor found this happened even with a very thin core.',
  clay: 'Clay was tried to insulate the spiral from itself. Batchelor found it made the spiral crack more readily.',
}

function carbonOrders(method: CarbonMethod): Order[] {
  const straight = method === 'staged' || method === 'rapid'
  const sample = straight ? 'straightCarbon' : 'tarLampblack'
  const charge = move('Carbonize', sample, 'carbonOven', straight ? 'Load the straight carbon specimen' : 'Load the tar and lampblack spiral')
  if (method !== 'staged') return [charge, work('Carbonize', 'carbonOven', 'bake',
    method === 'rapid' ? 'Heat the straight specimen rapidly' : method === 'paper-core' ? 'Bake on a paper core' : 'Bake with clay insulation',
    'This replay compresses a documented failure.', [0], [sample])]

  return [
    charge,
    ...STAGED_BAKE.map(({ fahrenheit, hold }, index) => work('Carbonize', 'carbonOven', 'bake', `Hold at ${fahrenheit}°F`,
      `Historical hold of ${hold}. The simulation compresses the hold.`, [index])),
    work('Carbonize', 'carbonOven', 'heat', 'Finish heating over a flame', 'Batchelor records a final flame treatment before the straight specimen test.', [3], [sample], { prototype: 'carbonOven' }),
    move('Mount', 'prototype', 'assemblyMount', 'Bring the treated specimen to the reconstructed mount', [4]),
    move('Mount', 'globe', 'assemblyGlobe', 'Bring the experimental globe to the mount', [4]),
    work('Mount', 'assemblyGlobe', 'mount', 'Mount the specimen for testing', 'The notebook records a vacuum test; this in-game fixture and mounting action are reconstructed.', [5, 6], ['globe']),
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
  move('Carbonize', 'platinumA', 'chamberLeadA', 'Fasten the left platinum wire to the thread', [0]),
  move('Carbonize', 'platinumB', 'chamberLeadB', 'Fasten the right platinum wire to the thread', [0]),
  work('Carbonize', 'carbonOven', 'bake', 'Carbonize the thread in the closed chamber', 'Batchelor records straight thread fastened to platinum wires before carbonizing. The chamber fixture is interpretive and the heating time is simulated.', [1, 2], ['cottonThread', 'platinumA', 'platinumB'], { carbonizedThread: 'carbonOven' }),
  move('Mount', 'carbonizedThread', 'assemblyFilament', 'Seat the carbonized thread with its platinum wires', [3]),
  move('Mount', 'globe', 'assemblyGlobe', 'Bring the glass globe to the mount'),
  work('Mount', 'assemblyGlobe', 'mount', 'Assemble the cotton-thread lamp', 'Join the globe and the platinum leads, leaving the exhaust tip open.', [4, 5], ['carbonizedThread', 'globe'], { prototype: 'assemblyMount' }),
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
  3: [0, 1, 2], 5: [4], 7: [6], 9: [8], 10: [3], 11: [10], 12: [10],
  13: [9, 11, 12], 14: [13], 15: [10, 11, 12, 13, 14],
  17: [16], 18: [DECEMBER_DEGAS], 19: [18], 22: [19, 20, 21], 23: [22], 24: [22, 23],
  27: [24, 25, 26],
}
const decemberRough = work('Vacuum & seal', 'pumpCradle', 'pump', 'Rough out the air with the Geissler pump', 'Interpretive pump setup. Start by removing most of the air.', [16])
const decemberInventory = { ...NEW_SHIFT.inventory }
delete decemberInventory.copperA
delete decemberInventory.copperB
const decemberOrders = [
  ...ORDERS.map((order, i) => i === 17 ? decemberRough
    : i === 4 && order.kind === 'move' ? { ...order, placement: 'Load the glass charge onto the blowpipe' }
    : i === 5 && order.kind === 'work' ? { ...order, after: decemberAfter[i], description: 'Free-blow the softened glass and leave an exhaust path. Kruesi’s December orders list tables with bellows for the glassblowers.', source: 'rutgers-december-orders' }
    : i === 7 && order.kind === 'work' ? { ...order, after: decemberAfter[i], description: 'Cut the Bristol-board horseshoe. Order No. 295 calls for a paper-cutting clamp, and the surviving lamp shows the filament’s form.', source: 'rutgers-november-cutting-clamp' }
    : i === DECEMBER_BAKE && order.kind === 'work' ? { ...order, after: decemberAfter[i], description: 'Carbonize the Bristol-board horseshoe in the chamber and muffle. The December 8 weights are documented trials. The setup for the December 31 lamp is interpretive.' }
    : { ...order, after: decemberAfter[i] }),
  work('Vacuum & seal', 'pumpCradle', 'dry', 'Warm and degas the December lamp', 'Simulated warming and pumping release residual gases.', [DECEMBER_SPRENGEL]),
  work('Vacuum & seal', 'pumpCradle', 'mercury', 'Exhaust with the Sprengel fall-tubes', 'Interpretive pump setup. Falling mercury carries away traces of air.', [17]),
]

export const MENLO_MISSIONS: MenloMission[] = [
  {
    id: 1, title: 'Open-Air Platinum Spiral', date: '1878–1879 · Guided tutorial',
    brief: 'Wind platinum wire into a spiral. Prepare copper leads for the external circuit, then mount the spiral on clamping posts and test it in air.',
    result: 'The low-resistance spiral drew a surge of current and sagged. Edison’s later experiments found that air absorbed as the metal heated weakened it and lowered the temperature at which it melted.',
    sources: ['rutgers-platinum-spiral-paper', 'rutgers-platinum-filament', 'pope-1872-binding-posts'], effect: 'melt',
    ...withPreparation({ clampA: 'clampA', clampB: 'clampB' }, [
      move('Assembly', 'platinumSpiral', 'assemblyFilament', 'Seat the platinum spiral between the clamping posts'),
      move('Assembly', 'clampA', 'assemblyClampA', 'Fit the left clamping post'),
      move('Assembly', 'clampB', 'assemblyClampB', 'Fit the right clamping post'),
      work('Assembly', 'assemblyMount', 'mount', 'Assemble the open-air burner', 'Tighten the platinum spiral in its open test holder.', [0, 1, 2], ['platinumSpiral', 'clampA', 'clampB'], { prototype: 'assemblyMount' }),
      move('Test circuit', 'prototype', 'testHolder', 'Mount the burner on the open bench', [3]),
      ...leads,
      work('Test circuit', 'testSwitch', 'light', 'Test the platinum spiral', 'Watch the galvanometer surge as the filament heats in air.', [4, 5, 6]),
    ], platinumSpiral, copperLeads),
  },
  {
    id: 2, title: 'Thermal Regulator', date: 'October 1878–April 1879',
    brief: 'Wind the platinum-iridium spiral and assemble the regulator’s lever, expansion wire and movable contact. Prepare the globe and leads before testing the shunt.',
    result: 'The arm shunted current as it heated, then opened again as it cooled. The simulated lamp flickers and overheats as the mechanism lags behind the hot spiral.',
    sources: ['us-214636', 'us-214637', 'rutgers-platinum-iridium-coil', 'rutgers-platinum-filament', 'us-227229'], effect: 'regulator',
    ...withPreparation({}, regulatedOrders(false), platinumIridiumSpiral, shunt, experimentalGlobe, copperLeads),
  },
  {
    id: 3, title: 'Oxide Burner', date: 'December 1878–September 1879',
    brief: 'Prepare the spiral, shunt, globe and test leads. Mix the patented magnesia charge or use an issued charge from the September notebook list.',
    result: 'The simulated burner glows briefly before its brittle refractory coating cracks and flakes. Edison’s patent describes refractory oxides and finely divided platinum or iridium.',
    sources: ['us-219628', 'rutgers-september-oxides'], effect: 'flake',
    ...withPreparation({}, regulatedOrders(true), platinumIridiumSpiral, shunt, experimentalGlobe, copperLeads, magnesiaCharge),
  },
  {
    id: 4, title: 'Carbon Trials', date: '7–21 October 1879',
    brief: 'Review the spiral failures and the separate straight-carbon test. The notebook drawing is a loop-shaped specimen, not an identified Bristol-board form; the recorded 43° result belongs to straight carbon.',
    result: CARBON_RESULTS.staged, sources: ['rutgers-carbon-filament', 'rutgers-batchelor-1830', 'rutgers-batchelor-1830-results'], effect: 'carbon',
    ...withPreparation({}, carbonOrders('staged'), straightCarbon, experimentalGlobe, copperLeads),
  },
  {
    id: 5, title: 'October 21–22 Cotton Thread', date: '21–22 October overnight',
    brief: 'Take a length of Coats six-cord thread, fasten it to platinum wires, and carbonize it in a closed chamber. Blow the globe and prepare the copper leads for the overnight test.',
    result: 'The 18-cell test held for 13½ hours at roughly half a candle. Batchelor recorded 113 Ω rising to about 140 Ω. The glass cracked about an hour after adding cells.',
    sources: ['rutgers-batchelor-1831'], effect: 'cotton',
    ...withPreparation({ platinumA: 'platinumA', platinumB: 'platinumB' }, cottonOrders, cottonThread, experimentalGlobe, copperLeads),
  },
  {
    id: 6, title: 'December 31 Demonstration', date: '31 December 1879',
    brief: 'Cut and carbonize the Bristol-board horseshoe, fuse the glass stem, blow the globe and prepare the test leads. Use the issued platinum screw clamps from the shop order.',
    result: `Simulated · ${MENLO_SCENARIO.result}`, sources: ['rutgers-november-cutting-clamp', 'rutgers-december-shop-orders', 'rutgers-december-orders', 'rutgers-december-muffle', 'rutgers-december-muffle-weights', 'si-nmah-995925', 'si-nmah-705033'],
    ...withPreparation(decemberInventory, decemberOrders, copperLeads),
  },
]

export function nextMenloChapter(progress: MenloProgress, afterChapter = 0) {
  return MENLO_MISSIONS.find(({ id }) => id > afterChapter && !progress.completed.includes(id) && menloChapterUnlocked(progress, id))?.id
}

export function menloMission(id: number, carbon: CarbonMethod, oxideName?: string): MenloMission {
  const mission = MENLO_MISSIONS.find((chapter) => chapter.id === id) ?? MENLO_MISSIONS[0]
  if (mission.id === 3 && oxideName && oxideName !== 'Magnesia') {
    const orders = mission.orders.map((order) => order.kind === 'work' && order.remove?.includes('oxideStock') ? {
      ...order, effect: 'fit' as const, label: `Issue the ${oxideName.toLowerCase()} charge`,
      description: 'The September notebook lists this oxide. Use an issued charge for this specimen.', source: 'rutgers-september-oxides',
    } : order)
    return { ...mission, orders }
  }
  if (mission.id !== 4 || carbon === 'staged') return mission
  return { ...mission, ...withPreparation({}, carbonOrders(carbon), carbon === 'rapid' ? straightCarbon : carbonSpiral),
    result: CARBON_RESULTS[carbon], effect: 'soot' }
}

export function menloScenario(mission: MenloMission, oxideName?: string) {
  const names = { ...MENLO_SCENARIO.names, gather: 'Glass charge' }
  return {
    ...MENLO_SCENARIO, date: mission.date, orders: mission.orders, initial: mission.initial, finish: mission.title,
    result: mission.result, artifact: getSources(mission.sources)[0].url,
    names: mission.id === 1 ? { ...names, clampA: 'Left clamping post', clampB: 'Right clamping post' }
      : mission.id === 6 ? { ...names, clampA: 'Issued left platinum screw clamp', clampB: 'Issued right platinum screw clamp' }
        : oxideName ? { ...names, oxideStock: oxideName === 'Magnesia' ? names.oxideStock : `Issued ${oxideName.toLowerCase()} charge`, oxidePaste: `${oxideName} charge` } : names,
  }
}
