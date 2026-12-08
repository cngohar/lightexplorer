import type { Building } from './campus-layout'

type Point = [x: number, y: number, z: number]

export const STATIONS = {
  stores: { name: 'Parts & Tools', building: 'shop', x: -4.05, z: 1.6, color: '#d9ad65' },
  stem: { name: 'Lead & Stem Bench', building: 'glass', x: -4.05, z: -3.5, color: '#b9cddb' },
  filament: { name: 'Filament Bench', building: 'lab', x: -4.05, z: -0.95, color: '#e2a475' },
  glass: { name: 'Glassblowing Bench', building: 'glass', x: 4.05, z: -3.5, color: '#a4cec3' },
  assembly: { name: 'Lamp Assembly', building: 'lab', x: 4.05, z: -0.95, color: '#ecc686' },
  vacuum: { name: 'Vacuum Bench', building: 'lab', x: 4.05, z: 1.6, color: '#a9c9dc' },
  test: { name: 'Test Bench', building: 'lab', x: 4.05, z: -3.5, color: '#e7bd76' },
} as const satisfies Record<string, { name: string; building: Building; x: number; z: number; color: string }>

export type StationId = keyof typeof STATIONS
export const WALK_UP_X = 2.75

function slot(station: StationId, x: number, z: number, y = 1.075) {
  return { station, point: [STATIONS[station].x + x, y, STATIONS[station].z + z] as Point }
}

export const SLOTS = {
  platinumA: slot('stores', 0.34, -0.82),
  platinumB: slot('stores', 0.34, -0.49),
  paper: slot('stores', 0.35, -0.11),
  clampA: slot('stores', 0.34, 0.27),
  clampB: slot('stores', 0.34, 0.54),
  copperA: slot('stores', -0.28, 0.18),
  copperB: slot('stores', -0.28, 0.65),
  plateA: slot('stores', -0.28, -0.78),
  plateB: slot('stores', -0.28, -0.47),
  cord: slot('stores', 0.34, 0.85),
  shopTongs: slot('stores', 0.52, -0.94, 1.16),
  glassTongs: slot('glass', -0.53, 0.77, 1.08),
  shopVise: slot('stores', -0.38, 0.96, 1.24),
  menloWireWork: slot('stores', -0.23, 0.42),
  menloCoiling: slot('stores', 0.24, -0.09, 1.13),
  menloShuntWork: slot('stores', -0.25, -0.48),
  tube: slot('glass', -0.24, -0.79),
  gather: slot('glass', -0.24, 0.75),
  stemA: slot('stem', 0.21, -0.4),
  stemB: slot('stem', -0.13, -0.4),
  stemTube: slot('stem', -0.04, 0.29),
  stemJig: slot('stem', -0.07, -0.08, 1.12),
  paperJig: slot('filament', 0.21, -0.43),
  menloFilamentPrep: slot('filament', -0.23, -0.72),
  carbonOven: slot('filament', -0.03, 0.5, 1.22),
  chamberLeadA: slot('filament', -0.155, 0.54, 1.22),
  chamberLeadB: slot('filament', 0.095, 0.54, 1.22),
  blower: slot('glass', 0.18, 0.07, 1.13),
  assemblyMount: slot('assembly', -0.16, -0.12, 1.13),
  assemblyClampA: slot('assembly', -0.285, -0.12, 1.61),
  assemblyClampB: slot('assembly', -0.035, -0.12, 1.61),
  assemblyFilament: slot('assembly', -0.16, -0.12, 1.61),
  assemblyGlobe: slot('assembly', -0.16, -0.12, 1.13),
  pumpCradle: slot('vacuum', -0.28, -0.33, 1.14),
  terminalA: slot('test', -0.42, -0.33, 1.12),
  terminalB: slot('test', 0.22, -0.33, 1.12),
  contactRest: slot('test', -0.34, -0.76, 1.13),
  testHolder: slot('test', -0.27, -0.02, 1.17),
  testPlateA: slot('test', -0.44, -0.76, 1.20),
  testPlateB: slot('test', -0.24, -0.76, 1.20),
  testCord: slot('test', -0.34, -0.76, 1.23),
  powder: slot('stores', 0.37, -0.72),
  binder: slot('stores', 0.37, -0.15),
  wire: slot('stores', 0.36, 0.60),
  base: slot('stores', 0.32, 0.05),
  stemStock: slot('stem', 0.24, 0.4),
  leadStock: slot('stem', 0.27, -0.48),
  envelopeStock: slot('glass', -0.25, 0.6),
  mixPowder: slot('filament', 0.24, -0.83),
  mixBinder: slot('filament', 0.25, -0.48),
  mixture: slot('filament', 0.16, -0.64),
  die: slot('filament', 0.13, 0.01, 1.13),
  kiln: slot('filament', 0.10, 0.77, 1.22),
  archTrayA: slot('filament', 0.42, 0.47),
  archTrayB: slot('filament', 0.42, 0.68),
  archTrayC: slot('filament', 0.42, 0.88),
  archTrayD: slot('filament', 0.42, 1.09),
  archMountA: slot('assembly', -0.177, 0.023, 1.57),
  archMountB: slot('assembly', -0.383, 0.023, 1.57),
  archMountC: slot('assembly', -0.383, -0.183, 1.57),
  archMountD: slot('assembly', -0.177, -0.183, 1.57),
  neck: slot('assembly', -0.28, -0.08, 1.12),
  mount: slot('assembly', -0.28, -0.08, 1.12),
  mountFilament: slot('assembly', -0.28, -0.08, 1.57),
  baseJig: slot('test', -0.33, -0.69, 1.10),
  baseRest: slot('test', 0.09, -0.71),
  testHanging: slot('test', -0.27, -0.02, 2.19),
  testSwitch: slot('test', -0.28, 0.49, 1.17),
  hidTubeStock: slot('stores', 0.08, -0.7),
  hidSealStock: slot('stores', 0.08, 0),
  hidJacketStock: slot('stores', 0.08, 0.64),
  hidCapStock: slot('stores', 0.47, 0.06),
  hidTubeJig: slot('assembly', 0, -0.57),
  hidSealJig: slot('assembly', 0, -0.01),
  hidJacketJig: slot('assembly', 0, 0.64),
  hidCapJig: slot('assembly', -0.48, 0.78),
  hidTestHolder: slot('test', 0.19, -0.56, 1.13),
  hidTestSwitch: slot('test', -0.39, 0.43, 1.44),
  cflTubeStock: slot('stores', 0.08, -0.7),
  cflGearStock: slot('stores', 0.08, 0),
  cflHousingStock: slot('stores', 0.08, 0.64),
  cflCapStock: slot('stores', 0.47, 0.06),
  cflTubeJig: slot('assembly', 0, -0.56),
  cflGearJig: slot('assembly', 0, 0),
  cflHousingJig: slot('assembly', 0, 0.64),
  cflCapJig: slot('assembly', -0.45, 0.76),
  cflTestHolder: slot('test', 0.16, -0.48, 1.13),
  cflTestSwitch: slot('test', -0.38, 0.58, 1.21),
  incWireStock: slot('filament', -0.15, -0.78),
  incWinderJig: slot('filament', -0.15, -0.02, 1.13),
  incFurnaceJig: slot('filament', -0.15, 0.74, 1.18),
  incAcidJig: slot('stores', -0.15, 0.0, 1.13),
  incBlankStock: slot('glass', 0.18, -0.72),
  incFrostJig: slot('glass', 0.18, 0.45, 1.13),
  incFlareStock: slot('stem', 0.18, -0.72),
  incStemJig: slot('stem', 0.18, 0.45, 1.13),
  incMountJig: slot('assembly', 0.18, -0.78, 1.13),
  incSealexJig: slot('assembly', 0.18, 0.02, 1.13),
  incBaseStock: slot('assembly', -0.38, 0.72),
  incBasingJig: slot('assembly', 0.18, 0.78, 1.13),
  incTestHolder: slot('test', 0.18, -0.48, 1.13),
  incTestSwitch: slot('test', 0.18, 0.58, 1.21),
} as const

export type SlotId = keyof typeof SLOTS

export const PARTS = {
  platinumA: 'Left platinum lead',
  platinumB: 'Right platinum lead',
  tube: 'Glass stem tube',
  paper: 'Bristol board blank',
  paperLoop: 'Paper horseshoe',
  carbon: 'Carbon filament',
  gather: 'Blowpipe with glass gather',
  globe: 'Hand-blown glass globe',
  stem: 'Glass stem with leads',
  clampA: 'Left platinum clamp',
  clampB: 'Right platinum clamp',
  lamp: 'Carbon-filament lamp',
  copperA: 'First copper test lead',
  copperB: 'Second copper test lead',
  plateA: 'Left copper contact plate',
  plateB: 'Right copper contact plate',
  cord: 'Length of binding cord',
  powder: 'Tungsten powder tin',
  binder: 'Binder cup',
  paste: 'Tungsten paste',
  greenArches: 'Freshly extruded filament sections',
  bakedArches: 'Baked filament sections',
  arches: 'Brittle sintered tungsten sections',
  archA: 'Tungsten arch A',
  archB: 'Tungsten arch B',
  archC: 'Tungsten arch C',
  archD: 'Tungsten arch D',
  wire: 'Spool of drawn tungsten wire',
  coil: 'Single helical tungsten coil',
  doubleCoil: 'Double-helical tungsten coil',
  leads: 'Set of leads and supports',
  mount: 'Stem with filament and supports',
  base: 'Metal screw cap',
  fluorescentBlank: 'Clear straight glass tube',
  fluorescentWet: 'Tube with a wet phosphor coating',
  fluorescentCoated: 'Phosphor-coated glass tube',
  fluorescentPhosphor: 'White phosphor suspension',
  fluorescentCathodes: 'Pair of coated tungsten cathodes',
  fluorescentMounts: 'Pair of electrode mounts',
  fluorescentCaps: 'Pair of bi-pin end caps',
  halogenSupports: 'Coil support wires',
  halogenMounts: 'Refractory lead-ins and coil supports',
  halogenQuartz: 'Compact T-3 fused-quartz tube',
  halogenCaps: 'Recessed single-contact end caps',
  hidTube: 'Discharge tube',
  hidSeals: 'Electrode seals',
  hidBurner: 'Sealed arc tube',
  hidJacket: 'Glass jacket',
  hidCap: 'Screw base',
  cflTube: 'Folded discharge tube',
  cflPhosphorTube: 'Phosphor-coated folded tube',
  cflGear: 'Magnetic choke, starter & capacitor',
  cflHousing: 'Diffuser bulb & housing',
  cflCap: 'E27 screw cap',
  cflSubassembly: 'Tube & control-gear core',
  incWireSpool: 'Pacz non-sag tungsten wire',
  incWoundCoil: 'Double coil on molybdenum mandrels',
  incAnnealedCoil: 'Hydrogen heat-set coiled-coil',
  incEtchedCoil: 'Acid-etched double-helical filament',
  incClearBlank: 'Ribbon-blown clear A-19 blank',
  incFrostedBulb: 'Pipkin inside-frosted A-19 bulb',
  incFlareStock: 'Glass flare, exhaust tube & Dumet leads',
  incFlareStem: 'Tipless pinch stem with Dumet leads',
  incMount: 'Automount stem with coiled-coil & getter',
  incSealedBulb: 'Sealex argon-filled tipless bulb',
  incBrassBase: 'Edison brass screw cap & cement collar',
  platinumSpiral: 'Platinum spiral',
  platinumIridium: 'Platinum-iridium spiral',
  platinumWire: 'Platinum wire',
  platinumIridiumWire: 'Platinum-iridium wire',
  copperWire: 'Copper wire',
  shuntParts: 'Shunt lever, contact and expansion wire',
  regulator: 'Thermal shunt arm',
  oxideStock: 'Magnesia and finely divided iridium',
  oxidePaste: 'Magnesium and zirconium oxide charge',
  cottonSpool: 'Spool of Coats six-cord cotton thread',
  cottonThread: 'Straight Coats six-cord cotton thread',
  carbonizedThread: 'Carbonized thread with platinum wires',
  carbonStock: 'Carbon stock and two mounting wires',
  tarLampblackStock: 'Tarred lampblack stock',
  tarLampblack: 'Tar and lampblack spiral',
  straightCarbon: 'Straight carbon test specimen',
  prototype: 'Prototype burner',
} as const

export type PartId = keyof typeof PARTS
export type Portable = PartId | 'tongs'
export type Inventory = Partial<Record<PartId, SlotId>>
type Phase = string
export type Effect = 'heat' | 'cut' | 'bake' | 'blow' | 'pump' | 'seal' | 'light' | 'fit' | 'solder' | 'mix' | 'press' | 'sinter' | 'wind' | 'rewind' | 'mount' | 'dry' | 'fill' | 'coat' | 'preheat' | 'mercury' | 'dose' | 'etch'
export type PrototypeEffect = 'melt' | 'shunt-melt' | 'chatter' | 'regulator' | 'flake' | 'soot' | 'steady' | 'cotton' | 'carbon'
type Move = { kind: 'move'; phase: Phase; part: PartId; destination: SlotId; placement: string; after?: number[] }
type Work = {
  kind: 'work'; phase: Phase; slot: SlotId; label: string; description: string; effect: Effect
  remove?: PartId[]; output?: Inventory; after?: number[]; source?: string
}
export type Order = Move | Work

// December demonstration lamp: free-blown glass, Bristol-board carbon, and platinum screw clamps.
// Smithsonian NMAH, https://www.americanhistory.si.edu/lighting/c_choice/choice1a.htm
export const ORDERS: Order[] = [
  { kind: 'move', phase: 'Lead-in wires', part: 'platinumA', destination: 'stemA', placement: 'Set the left lead in the stem jig' },
  { kind: 'move', phase: 'Lead-in wires', part: 'platinumB', destination: 'stemB', placement: 'Set the right lead in the stem jig' },
  { kind: 'move', phase: 'Lead-in wires', part: 'tube', destination: 'stemTube', placement: 'Set the glass tube beside the leads' },
  { kind: 'work', phase: 'Lead-in wires', slot: 'stemJig', label: 'Fuse the glass stem', description: 'Soften the glass around the platinum leads to form an airtight joint.', effect: 'heat', remove: ['platinumA', 'platinumB', 'tube'], output: { stem: 'stemJig' } },
  { kind: 'move', phase: 'Glass globe', part: 'gather', destination: 'blower', placement: 'Rest the blowpipe in the glassblower’s cradle' },
  { kind: 'work', phase: 'Glass globe', slot: 'blower', label: 'Blow the glass globe', description: 'Free-blow the softened glass without a mold. The small exhaust tube stays open for pumping.', effect: 'blow', remove: ['gather'], output: { globe: 'blower' } },
  { kind: 'move', phase: 'Carbon filament', part: 'paper', destination: 'paperJig', placement: 'Lay the Bristol board on the cutting jig' },
  { kind: 'work', phase: 'Carbon filament', slot: 'paperJig', label: 'Cut the horseshoe', description: 'A November 24 order documents a paper-cutting clamp for electric-light work. This fixture’s exact design is interpretive.', effect: 'cut', remove: ['paper'], output: { paperLoop: 'paperJig' } },
  { kind: 'move', phase: 'Carbon filament', part: 'paperLoop', destination: 'carbonOven', placement: 'Load the paper into the carbonizing oven' },
  { kind: 'work', phase: 'Carbon filament', slot: 'carbonOven', label: 'Carbonize the filament', description: 'Carbonize the paper horseshoe in the chamber/muffle context. The support method for the December 31 specimen is not established.', effect: 'bake', remove: ['paperLoop'], output: { carbon: 'carbonOven' } },
  { kind: 'move', phase: 'Assembly', part: 'stem', destination: 'assemblyMount', placement: 'Seat the glass stem in the assembly jig' },
  { kind: 'move', phase: 'Assembly', part: 'clampA', destination: 'assemblyClampA', placement: 'Fit the left clamp to its lead' },
  { kind: 'move', phase: 'Assembly', part: 'clampB', destination: 'assemblyClampB', placement: 'Fit the right clamp to its lead' },
  { kind: 'move', phase: 'Assembly', part: 'carbon', destination: 'assemblyFilament', placement: 'Mount the carbon filament between the clamps' },
  { kind: 'move', phase: 'Assembly', part: 'globe', destination: 'assemblyGlobe', placement: 'Lower the glass globe over the mount' },
  { kind: 'work', phase: 'Assembly', slot: 'assemblyGlobe', label: 'Join the globe and stem', description: 'Fuse the neck to the mount, leaving the exhaust tube open for pumping.', effect: 'heat', remove: ['stem', 'clampA', 'clampB', 'carbon', 'globe'], output: { lamp: 'assemblyGlobe' } },
  { kind: 'move', phase: 'Vacuum & seal', part: 'lamp', destination: 'pumpCradle', placement: 'Connect the exhaust tube to the pump' },
  { kind: 'work', phase: 'Vacuum & seal', slot: 'pumpCradle', label: 'Draw the vacuum', description: 'Draw air through the exhaust tube with the reconstructed period pump. The exact pump used for this lamp is not established.', effect: 'pump' },
  { kind: 'work', phase: 'Vacuum & seal', slot: 'pumpCradle', label: 'Seal the glass tip', description: 'Heat the exhaust tube until it closes and traps the vacuum.', effect: 'seal' },
  { kind: 'move', phase: 'First light', part: 'lamp', destination: 'contactRest', placement: 'Set the sealed lamp in the contact jig' },
  { kind: 'move', phase: 'First light', part: 'plateA', destination: 'testPlateA', placement: 'Lay the left contact strip along the neck' },
  { kind: 'move', phase: 'First light', part: 'plateB', destination: 'testPlateB', placement: 'Lay the right contact strip along the neck' },
  { kind: 'work', phase: 'First light', slot: 'contactRest', label: 'Solder the leads to the contact strips', description: 'Join each external lead to its strip so the separate holder can supply current.', effect: 'solder' },
  { kind: 'move', phase: 'First light', part: 'cord', destination: 'testCord', placement: 'Bind the contact strips with thread' },
  { kind: 'move', phase: 'First light', part: 'lamp', destination: 'testHolder', placement: 'Fit the lamp into its separate wooden holder' },
  { kind: 'move', phase: 'First light', part: 'copperA', destination: 'terminalA', placement: 'Connect the first test lead' },
  { kind: 'move', phase: 'First light', part: 'copperB', destination: 'terminalB', placement: 'Connect the second test lead' },
  { kind: 'work', phase: 'First light', slot: 'testSwitch', label: 'Throw the test switch', description: 'Close the circuit and watch your carbon filament reach incandescence.', effect: 'light' },
]

export type Shift = { index: number; held: PartId | null; inventory: Inventory; completed?: number[] }

export const NEW_SHIFT: Shift = {
  index: 0, held: null,
  inventory: {
    platinumA: 'platinumA', platinumB: 'platinumB', tube: 'tube', paper: 'paper', gather: 'gather',
    clampA: 'clampA', clampB: 'clampB', copperA: 'copperA', copperB: 'copperB',
    plateA: 'plateA', plateB: 'plateB', cord: 'cord',
  },
}

export type Action = { index: number; verb: 'take' | 'place' | 'work'; slot: SlotId; label: string; part?: Portable; effect?: Effect }

export function nextAction(shift: Shift, orders = ORDERS, partNames: Record<PartId, string> = PARTS): Action | undefined {
  return actionAt(shift, orders, shift.index, partNames)
}

function actionAt(shift: Shift, orders: Order[], index: number, partNames: Record<PartId, string>): Action | undefined {
  const order = orders[index]
  if (!order) return
  if (order.kind === 'work') return { index, verb: 'work', slot: order.slot, label: order.label, effect: order.effect }
  if (shift.held === order.part) return { index, verb: 'place', slot: order.destination, label: order.placement, part: order.part }
  const source = shift.inventory[order.part]
  if (source) return { index, verb: 'take', slot: source, label: `Pick up ${partNames[order.part].toLowerCase()}`, part: order.part }
}

export function openActions(shift: Shift, orders: Order[], partNames: Record<PartId, string> = PARTS): Action[] {
  const completed = new Set(shift.completed)
  const seen = new Set<PartId>()
  return orders.flatMap((order, index) => {
    if (completed.has(index)) return []
    if (order.kind === 'move') {
      if (seen.has(order.part)) return []
      seen.add(order.part)
    }
    if (order.after?.some((prerequisite) => !completed.has(prerequisite))) return []
    if (shift.held && (order.kind !== 'move' || order.part !== shift.held)) return []
    const action = actionAt(shift, orders, index, partNames)
    return action ? [action] : []
  })
}

export function matchesAction(expected: Action | undefined, actual: Action) {
  return expected?.index === actual.index && expected.verb === actual.verb && expected.slot === actual.slot && expected.part === actual.part && expected.effect === actual.effect
}

export function finishAction(shift: Shift, action: Action, orders = ORDERS, open = false): Shift {
  const allowed = open ? openActions(shift, orders).some((candidate) => matchesAction(candidate, action)) : matchesAction(nextAction(shift, orders), action)
  if (!allowed) return shift
  const inventory = { ...shift.inventory }
  const part = action.part === 'tongs' ? undefined : action.part
  if (action.verb === 'take' && part) {
    delete inventory[part]
    return { ...shift, held: part, inventory }
  }
  if (action.verb === 'place' && part) inventory[part] = action.slot
  const order = orders[action.index]
  if (order.kind === 'work') {
    for (const part of order.remove ?? []) delete inventory[part]
    Object.assign(inventory, order.output)
  }
  return { index: shift.index + 1, held: null, inventory, ...(open ? { completed: [...(shift.completed ?? []), action.index] } : {}) }
}

