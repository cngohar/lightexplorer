import type { EraId } from '@/lib/store/types'
import { getSources } from '@/data/sources'
import { FLUORESCENT_SOURCES } from '@/data/fluorescent-era'
import { HALOGEN_SOURCES } from '@/data/halogen-era'
import { LANGMUIR_RECORDS } from '@/data/langmuir-era'
import { ARCHIVE_CORNER, MAZDA_C_DEMO, SCHENECTADY_CHRONOLOGY, SCHENECTADY_EVIDENCE, type ArchiveCard, type ChronologyEntry, type SiteClaim } from '@/data/schenectady-site'
import { BUILDINGS, type CampusBuildings } from './campus-layout'
import { PRACTICES, TONGS_TRIAL, type CampusStations, type Practice } from './campus-work'
import { NEW_SHIFT, ORDERS, PARTS, STATIONS, type Effect, type Inventory, type Order, type PartId, type Shift, type SlotId } from './factory-work'

export type CampusScenario = {
  era: EraId
  year: number
  place: string
  date: string
  yard: string
  finish: string
  result: string
  upstairs: boolean
  buildings: CampusBuildings
  mapLabels: Record<keyof CampusBuildings, string>
  stations: CampusStations
  names: Record<PartId, string>
  toolName: string
  toolTrial: Practice
  practices: Practice[]
  orders: Order[]
  initial: Shift
  notebook: string
  notes: string[]
  sources: [label: string, href: string][]
  artifact: string
  /** Optional claim-by-claim evidence ledger (1913 Schenectady: photo-proportioned reconstruction). */
  evidence?: SiteClaim[]
  /** Optional site chronology shown in the records notebook. */
  chronology?: ChronologyEntry[]
  /** Optional walk-up archive exhibit cards (1913: the 1900–1950 Archive Corner). */
  archive?: ArchiveCard[]
}

const move = (phase: string, part: PartId, destination: SlotId, placement: string): Order =>
  ({ kind: 'move', phase, part, destination, placement })
const work = (phase: string, slot: SlotId, effect: Effect, label: string, description: string,
  remove?: PartId[], output?: Inventory): Order => ({ kind: 'work', phase, slot, effect, label, description, remove, output })

function buildLamp(gas: boolean, doubleCoil: boolean): Order[] {
  const filament = doubleCoil ? 'doubleCoil' : 'coil'
  const fill = doubleCoil ? 'the argon-rich mixture' : 'nitrogen'
  return [
    move('Stem', 'tube', 'stemTube', 'Lay the glass tube in the stem jig'),
    move('Stem', 'leads', 'stemA', 'Set the lead and support set in the jig'),
    work('Stem', 'stemJig', 'heat', 'Make the glass stem press', 'Soften and press the glass around the lead-ins to keep the joint airtight.', ['tube', 'leads'], { stem: 'stemJig' }),
    move('Mount', 'stem', 'mount', 'Set the pressed stem in the mounting fixture'),
    ...(gas ? [move('Mount', filament, 'mountFilament', 'Lower the helix between its supports')] : [
      move('Mount', 'archA', 'archMountA', 'Seat arch A across the front supports'),
      move('Mount', 'archB', 'archMountB', 'Seat arch B beside the first'),
      move('Mount', 'archC', 'archMountC', 'Seat arch C at the back of the press'),
      move('Mount', 'archD', 'archMountD', 'Seat arch D to complete the series'),
    ]),
    work('Mount', 'mountFilament', 'mount', gas ? 'Fasten the helix to its leads' : 'Join the tungsten arches in series',
      doubleCoil ? 'Connect both ends of the double helix to the lead wires and support the span.' : gas ? 'Shape the helix into a V and join it to the two long tungsten supports shown in Langmuir’s spherical design.' : 'Seat the arches between alternating supports and join the sections electrically. The finished tungsten is hard and brittle.', gas ? ['stem', filament] : ['stem', 'archA', 'archB', 'archC', 'archD'], { mount: 'mount' }),
    move('Enclosure', 'globe', 'neck', 'Bring the glass envelope to the mount'),
    work('Enclosure', 'mount', 'heat', 'Seal the neck around the stem', 'Fuse the envelope to the mount while keeping the exhaust tubulation open.', ['mount', 'globe'], { lamp: 'mount' }),
    move('Exhaust', 'lamp', 'pumpCradle', 'Connect the lamp to the exhaust line'),
    ...(gas ? [
      work('Exhaust', 'pumpCradle', 'dry', 'Heat the lamp while exhausting it', 'Pump while warming the glass to drive off adsorbed gases and water vapor.'),
      work('Gas filling', 'pumpCradle', 'fill', doubleCoil ? 'Admit the argon-rich fill' : 'Admit purified, dry nitrogen', `Let the exhausted lamp cool, then admit ${fill}. Watch the pressure recover toward atmospheric.`),
      work('Gas filling', 'pumpCradle', 'seal', 'Tip off the filled lamp', `Soften and close the exhaust tubulation with ${fill} inside.`),
    ] : [
      work('Exhaust', 'pumpCradle', 'pump', 'Evacuate the lamp', 'Remove air through the glass exhaust tube. The early paste-filament lamp ran in vacuum.'),
      work('Exhaust', 'pumpCradle', 'seal', 'Tip off the evacuated lamp', 'Close the glass exhaust tube while the lamp is under vacuum.'),
    ]),
    move('Basing', 'lamp', 'baseJig', 'Set the sealed envelope in the basing fixture'),
    move('Basing', 'base', 'baseRest', 'Bring the screw cap to the fixture'),
    work('Basing', 'baseJig', 'solder', 'Fit and connect the screw cap', 'Seat the cap and connect the lead-ins to its shell and insulated center contact.', ['base', 'lamp'], { lamp: 'baseJig' }),
    move('First light', 'lamp', gas ? 'testHanging' : 'testHolder', gas ? 'Screw the globe into the hanging test socket' : 'Screw the finished lamp into the test socket'),
    work('First light', 'testSwitch', 'light', 'Close the test circuit', doubleCoil
      ? 'Check that the double helix lights evenly across its full span.' : gas
      ? 'Watch the single tungsten helix brighten in the nitrogen-filled globe.'
      : 'Look for light along the connected filament sections without moving the brittle mount.'),
  ]
}

function practice(order: Order, note: string, input?: PartId, output?: PartId): Practice {
  if (order.kind !== 'work') throw new Error('Practice requires a work order')
  return { action: { index: -1, verb: 'work', slot: order.slot, label: order.label, effect: order.effect }, input, output, note }
}

function modern(era: 'tungsten' | 'langmuir' | 'incandescent-era'): CampusScenario {
  const gas = era !== 'tungsten'
  const doubleCoil = era === 'incandescent-era'
  const workshop = gas ? 'Wire & Tool Shop' : 'Filament Shop'
  const annex = gas ? 'Glass & Exhaust Wing' : 'Glass & Vacuum Wing'
  const research = gas ? 'GE Research Laboratory' : 'Assembly & Test Hall'
  const place = gas ? 'Schenectady' : 'Újpest'
  const preparation = gas ? 'Drawn wire' : 'Paste-forming'
  const orders: Order[] = gas ? [
    move(preparation, 'wire', 'die', 'Load the drawn wire on the winding bench'),
    work(preparation, 'die', 'wind', doubleCoil ? 'Wind the primary helix' : 'Wind a single tungsten helix',
      doubleCoil ? 'Wind the drawn wire around a narrow mandrel and retain the mandrel for the second pass.' : 'Turn the mandrel and keep the turns close and evenly spaced. Slide the finished helix off the mandrel.', ['wire'], { coil: 'die' }),
  ] : [
    move(preparation, 'powder', 'mixPowder', 'Bring the powder tin to the mixing tray'),
    move(preparation, 'binder', 'mixBinder', 'Set the organic binder at the mixing tray'),
    work(preparation, 'mixture', 'mix', 'Work the powder and binder into paste', 'Mix tungsten powder with an organic binder so it can pass through a fine die.', ['powder', 'binder'], { paste: 'mixture' }),
    move(preparation, 'paste', 'die', 'Load the paste into the extrusion press'),
    work(preparation, 'die', 'press', 'Press out filament sections', 'Extrude a fine thread and set the soft sections in arch form before firing.', ['paste'], { greenArches: 'die' }),
    move('Firing', 'greenArches', 'kiln', 'Slide the green sections into the furnace'),
    work('Firing', 'kiln', 'bake', 'Bake the filament sections', 'Heat the sections to drive off the organic binder before high-temperature treatment.', ['greenArches'], { bakedArches: 'kiln' }),
    work('Firing', 'kiln', 'sinter', 'Sinter the tungsten', 'Heat the sections in a controlled atmosphere so the particles bond into solid, non-ductile tungsten.', ['bakedArches'], { archA: 'archTrayA', archB: 'archTrayB', archC: 'archTrayC', archD: 'archTrayD' }),
  ]
  if (doubleCoil) {
    orders.push(work(preparation, 'die', 'rewind', 'Wind the coil into a second helix', 'Wind the supported primary helix around a wider mandrel. The wire now follows a small spiral around a larger one.', ['coil'], { doubleCoil: 'die' }))
  }
  orders.push(...buildLamp(gas, doubleCoil))
  const inventory: Inventory = { tube: 'stemStock', leads: 'leadStock', globe: 'envelopeStock', base: 'base' }
  if (gas) inventory.wire = 'wire'
  else { inventory.powder = 'powder'; inventory.binder = 'binder' }
  const samples = new Map<Effect, [note: string, input?: PartId, output?: PartId]>([
    ['mix', ['The binder makes the powder formable.', undefined, 'paste']],
    ['press', ['The soft thread takes its shape before it becomes brittle.', 'paste', 'greenArches']],
    ['bake', ['The organic binder is removed before the final firing.', 'greenArches', 'bakedArches']],
    ['sinter', ['The particles bond together without pulling the tungsten into wire.', 'bakedArches', 'arches']],
    ['wind', ['Drawn wire bends around the mandrel. The earlier sintered sections would break.', 'wire', 'coil']],
    ['rewind', ['The second winding fits a longer wire path into a shorter span.', 'coil', 'doubleCoil']],
    ['heat', ['The glass closes around the leads.', 'tube', 'stem']],
    ['mount', [doubleCoil ? 'The supports hold the compact double helix between the leads.' : gas ? 'The tight helix sits on long tungsten supports.' : 'Alternating support points connect the arches in series.', doubleCoil ? 'doubleCoil' : gas ? 'coil' : 'arches', 'mount']],
    ['pump', ['The lamp ends this step under vacuum.', 'lamp', 'lamp']],
    ['dry', ['Heating under exhaust drives moisture from the glass.', 'lamp', 'lamp']],
    ['fill', [doubleCoil ? 'The pressure rises as the argon-rich mixture enters the evacuated lamp.' : 'The pressure rises as invisible nitrogen enters the cool, evacuated lamp.', 'lamp', 'lamp']],
    ['seal', ['The softened glass closes the exhaust tip.', 'lamp', 'lamp']],
    ['solder', ['The insulated button and screw shell are separate electrical contacts.', 'lamp', 'lamp']],
    ['light', ['The switch feeds current through the prepared tungsten filament.', 'lamp', 'lamp']],
  ])
  const practices = orders.flatMap((order) => {
    if (order.kind !== 'work') return []
    if (order.slot === 'mount') return [practice(order, 'Soften only the neck to close the joint. The exhaust remains open.', 'mount', 'lamp')]
    const sample = samples.get(order.effect)
    return sample ? [practice(order, ...sample)] : []
  })
  return {
    era, year: gas ? 1913 : 1904, place, date: gas ? '1913' : '1904–1906', yard: place + ' works yard',
    finish: gas ? 'First light in Schenectady' : 'First light in Újpest',
    result: gas ? 'The single tungsten helix glows inside its nitrogen-filled globe.' : 'The brittle tungsten arches glow in series inside the evacuated bulb.',
    upstairs: false,
    buildings: {
      lab: { ...BUILDINGS.lab, name: research, wall: gas ? '#856a56' : '#a68065', trim: '#574e42' },
      glass: { ...BUILDINGS.glass, name: annex, wall: '#987a64', trim: gas ? '#43554e' : '#635445' },
      shop: { ...BUILDINGS.shop, name: workshop, wall: '#986652', trim: gas ? '#4d5d58' : '#664438' },
    },
    mapLabels: { lab: gas ? 'LAB' : 'TEST', glass: 'GLASS', shop: gas ? 'WIRE' : 'PASTE' },
    stations: {
      ...STATIONS,
      stores: { ...STATIONS.stores, name: 'Materials & tools' },
      filament: { ...STATIONS.filament, building: 'shop', name: gas ? 'Mandrel winding bench' : 'Paste press & furnace' },
      stem: { ...STATIONS.stem, name: 'Stem press' },
      glass: { ...STATIONS.glass, name: 'Envelope rack' },
      vacuum: { ...STATIONS.vacuum, building: 'glass', name: gas ? 'Exhaust oven & nitrogen manifold' : 'Vacuum manifold' },
      assembly: { ...STATIONS.assembly, name: 'Mounting & neck seal' },
      test: { ...STATIONS.test, name: gas ? 'Photometry bench' : 'Basing & test bench' },
    },
    names: { ...PARTS, tube: 'Glass stem tube', globe: gas ? 'Spherical glass globe' : 'Elongated glass envelope', lamp: gas ? 'Langmuir lamp' : 'Just–Hanaman lamp' },
    toolName: 'glassworking tongs',
    toolTrial: {
      action: { ...TONGS_TRIAL.action, label: 'Use tongs at the envelope rack' },
      input: 'globe', output: 'globe', note: 'Grip the neck of the glass envelope with the tool you carried over.',
    },
    practices, orders, initial: { index: 0, held: null, inventory },
    artifact: gas ? 'https://americanhistory.si.edu/collections/object/nmah_995747?form=FUNPYRYGFFP' : 'https://www.americanhistory.si.edu/lighting/IMAGES/just2.jpg',
    notebook: gas ? '1913 · Schenectady, New York · General Electric Research Laboratory' : '1904–1906 · Újpest, Austria-Hungary · Just & Hanaman',
    notes: gas ? [
      `Langmuir filed U.S. patent ${LANGMUIR_RECORDS.patent.number} in ${LANGMUIR_RECORDS.patent.filed} (granted ${LANGMUIR_RECORDS.patent.granted}): a coiled tungsten filament in carefully purified, dry nitrogen or argon, exhausted while the bulb was heated and tipped off after filling. The first commercial Mazda "C" lamps of late 1913 were ${MAZDA_C_DEMO.watts.join(' W and ')} W nitrogen-filled units in large spherical long-neck globes with a mica baffle above the stem. Langmuir and Orange reported ${LANGMUIR_RECORDS.benchmark} that October.`,
      'The filament is Coolidge’s drawn ductile tungsten (U.S. patent 1,082,933, granted December 30, 1913) wound into a single helix and mounted low in the globe. Argon–nitrogen mixtures and 100–500 W sizes followed in 1914–1915; the coiled-coil came in the 1930s and is not part of this lamp.',
      'Site: the laboratory worked inside the Schenectady Works from 1901. The 1900 Sanborn key map and the 1907 panorama fix the street, fence and rail geography but no interior footprints, so the research block’s facade is a PHOTO-PROPORTIONED RECONSTRUCTION from the NRHP #75001227 elevation photograph of Building 5 (1914) — six pilaster bays, paired windows, stone cornices, flat parapet — with the story count reduced to fit the yard. Every linear dimension here is a reconstruction, never a surveyed measurement. Building 37 (1925), its 1926 rooftop monogram, the 1930s coiled-coil and Niskayuna (1950) appear only inside the Archive Corner.',
      'The three rooms, basing fixture, and test setup are reconstructions for play. The exact bench locations and working times are adapted.',
    ] : [
      'Hungarian patent 34,541 was published in 1904. It described replacing a carbon filament with tungsten. The guided job follows the later paste-formed, sintered route used to make early commercial lamps around 1906.',
      'The paste was extruded, baked, and sintered. The resulting tungsten was brittle and had to be mounted in sections. A surviving Just lamp has four single arches in series. Its exhaust tube was sealed under vacuum.',
      'The elongated glass outline follows the Smithsonian’s photograph of a 1906 lamp. The three work areas and their equipment placement are reconstructed for play. The lamp job compresses firing, cooling, exhaust, and test times.',
    ],
    sources: gas ? [
      ...getSources(['patent-us1180159a', 'patent-us1082933a', 'langmuir-orange-1913', 'lamptech-gasfilled', 'nrhp-ge-research-lab', 'loc-schenectady-panorama-1907', 'loc-sanborn-schenectady-1900', 'misci-ge-research-lab'])
        .map(({ title, url }): [string, string] => [title, url]),
      ['Smithsonian · Nitrogen-filled Standard Tungsten Lamp', 'https://americanhistory.si.edu/collections/object/nmah_995747?form=FUNPYRYGFFP'],
      ['Smithsonian · 1913 lamp photograph', 'https://repository.si.edu/server/api/core/bitstreams/e978b3b5-b4b9-4e4f-9fc5-7a37334a9189/content'],
    ] : [
      ['Hungarian Patent Office · Original 1904 patent scan in Tungsram 140', 'https://mek.oszk.hu/08800/08856/08856.pdf'],
      ['Just & Hanaman · Filament patent filed 1905', 'https://patents.google.com/patent/US1018502A/en'],
      ['Smithsonian · Just sintered tungsten filament lamp', 'https://americanhistory.si.edu/collections/object/nmah_751122'],
      ['Smithsonian · 1906 Just–Hanaman lamp photograph', 'https://www.americanhistory.si.edu/lighting/IMAGES/just2.jpg'],
      ['Smithsonian · Non-ductile Tungsten Lamp and paste process', 'https://americanhistory.si.edu/collections/object/nmah_1248859'],
      ['Újpest local history archive · The Váci Road works', 'https://ujpest.hu/galeria/intezmenyek/helytorteneti_ertesito/uhe-199605.pdf'],
    ],
    // 1913 only — the Schenectady evidence ledger, chronology and the
    // 1900–1950 Archive Corner cards (LANGMUIR-1913-RESEARCH.md §8/§9).
    ...(era === 'langmuir'
      ? { evidence: SCHENECTADY_EVIDENCE, chronology: SCHENECTADY_CHRONOLOGY, archive: ARCHIVE_CORNER }
      : {}),
  }
}

const lateIncandescent = modern('incandescent-era')
const incandescent: CampusScenario = {
  ...lateIncandescent,
  year: 1936, place: 'Lamp Engineering Works', date: '1936', yard: 'Lamp works yard',
  finish: 'The coiled-coil lamp is ready',
  result: 'The double-wound tungsten filament is glowing in its sealed envelope with an argon-rich fill.',
  buildings: {
    lab: { ...lateIncandescent.buildings.lab, name: 'Assembly & Photometry Hall', wall: '#a28465', trim: '#405b5b' },
    shop: { ...lateIncandescent.buildings.shop, name: 'Coil Production Shop', wall: '#ab825e', trim: '#405b5b' },
    glass: { ...lateIncandescent.buildings.glass, name: 'Glass & Gas Works', wall: '#a48a77', trim: '#4e6361' },
  },
  mapLabels: { lab: 'TEST', shop: 'COILS', glass: 'GLASS' },
  stations: {
    ...lateIncandescent.stations,
    filament: { ...lateIncandescent.stations.filament, name: 'Two-pass winding bench' },
    vacuum: { ...lateIncandescent.stations.vacuum, name: 'Exhaust oven & argon manifold' },
  },
  names: { ...lateIncandescent.names, globe: 'Pear-shaped glass envelope', lamp: 'Coiled-coil incandescent lamp' },
  notebook: '1936 · Industrial double-coil incandescent lamps',
  notes: [
    'A 1936 patent describes winding tungsten wire around one mandrel, then winding the wire and mandrel together around a second. The resulting double helix packs the incandescent wire into a short span, reducing heat loss to the fill gas.',
    'Period patents describe argon-rich gas and coiled-coil filaments in the same lamp. A later drawing shows a glass stem, lead wires and supports holding a double coil inside the bulb.',
    'The lamp works is an interpretive setting. The sequence compresses time and simplifies mandrel removal, heat treatment, and factory equipment for play.',
  ],
  sources: getSources(['patent-us2034540a', 'patent-us2049338a', 'patent-us2145105a', 'philips-1941-efficacy']).map(({ title, url }) => [title, url]),
  artifact: 'https://patents.google.com/patent/US2145105A/en',
}

const fluorescentOrders = [
  move('Coating', 'fluorescentBlank', 'blower', 'Set the straight tube in the coating cradle'),
  move('Coating', 'fluorescentPhosphor', 'gather', 'Bring the white phosphor suspension'),
  work('Coating', 'blower', 'coat', 'Coat the inside of the tube',
    'Flow the phosphor suspension down the inner wall and let the excess drain. Keep the ends clear for sealing.', ['fluorescentBlank', 'fluorescentPhosphor'], { fluorescentWet: 'blower' }),
  move('Coating', 'fluorescentWet', 'kiln', 'Set the coated tube in the oven'),
  work('Coating', 'kiln', 'bake', 'Bake the phosphor coating',
    'Remove the temporary binder by heating, leaving the dry phosphor layer on the inner wall.', ['fluorescentWet'], { fluorescentCoated: 'kiln' }),
  move('Electrodes', 'leads', 'stemA', 'Set both glass stems and lead pairs in the jig'),
  move('Electrodes', 'fluorescentCathodes', 'stemTube', 'Bring the two coated tungsten cathodes'),
  work('Electrodes', 'stemJig', 'mount', 'Make the two electrode mounts',
    'Attach one coated tungsten coil across each pair of lead-in wires. Each cathode has two connections so it can be heated during starting.', ['leads', 'fluorescentCathodes'], { fluorescentMounts: 'stemJig' }),
  move('Sealing', 'fluorescentCoated', 'neck', 'Place the coated tube in the sealing fixture'),
  move('Sealing', 'fluorescentMounts', 'mountFilament', 'Set the two mounts at opposite ends'),
  work('Sealing', 'mount', 'heat', 'Seal the electrode mounts into both ends',
    'Fuse the end mounts to the open tube and leave the exhaust tubulation open.', ['fluorescentCoated', 'fluorescentMounts'], { lamp: 'mount' }),
  move('Exhaust', 'lamp', 'pumpCradle', 'Connect the tube to the exhaust manifold'),
  work('Exhaust', 'pumpCradle', 'dry', 'Exhaust and condition the tube',
    'Pump out the air while heating the tube and conditioning the electrodes to drive off residual gas.'),
  work('Filling', 'pumpCradle', 'mercury', 'Introduce the mercury charge',
    'Leave a small drop inside the tube. In operation, mercury vapor supplies the ultraviolet radiation that excites the phosphor.'),
  work('Filling', 'pumpCradle', 'fill', 'Admit low-pressure argon',
    'Admit a few millimeters of mercury pressure of argon to help the discharge start.'),
  work('Filling', 'pumpCradle', 'seal', 'Tip off the exhaust tube',
    'Fuse the exhaust tubulation shut while the mercury and low-pressure argon are inside.'),
  move('Basing', 'lamp', 'baseJig', 'Set the sealed tube in the basing fixture'),
  move('Basing', 'fluorescentCaps', 'baseRest', 'Bring the pair of bi-pin end caps'),
  work('Basing', 'baseJig', 'solder', 'Fit and connect the bi-pin end caps',
    'Cement a cap at each end and connect its two pins to that cathode’s lead wires.', ['lamp', 'fluorescentCaps'], { lamp: 'baseJig' }),
  move('First light', 'lamp', 'testHolder', 'Seat the tube in the two-socket test fixture'),
  work('First light', 'testSwitch', 'preheat', 'Preheat both cathodes',
    'Close the starting circuit so current heats the two coated tungsten coils.'),
  work('First light', 'testSwitch', 'light', 'Watch the thermal starter open',
    'The choke helps strike the mercury discharge. Check that the phosphor lights across the tube and the ballast limits current.'),
]

const fluorescent: CampusScenario = {
  ...incandescent,
  era: 'fluorescent', year: 1938, place: 'Nela Park', date: '1938', yard: 'Nela Park lamp works',
  finish: 'The fluorescent tube passes its first-light test',
  result: 'The preheated cathodes started the mercury discharge, and the white phosphor is glowing along the tube.',
  buildings: {
    lab: { ...BUILDINGS.lab, name: 'Assembly & Lamp Testing', wall: '#a28779', trim: '#365a61' },
    glass: { ...BUILDINGS.glass, name: 'Glass & Exhaust Wing', wall: '#9d7c68', trim: '#4a6059' },
    shop: { ...BUILDINGS.shop, name: 'Phosphor & Materials Shop', wall: '#a68272', trim: '#425960' },
  },
  mapLabels: { lab: 'TEST', glass: 'GLASS', shop: 'COAT' },
  stations: {
    ...incandescent.stations,
    filament: { ...STATIONS.filament, building: 'shop', name: 'Coating bake oven' },
    stem: { ...STATIONS.stem, name: 'Electrode mount jig' },
    glass: { ...STATIONS.glass, name: 'Tube coating bench' },
    vacuum: { ...STATIONS.vacuum, building: 'glass', name: 'Exhaust & filling manifold' },
    assembly: { ...STATIONS.assembly, name: 'End sealing fixture' },
    test: { ...STATIONS.test, name: 'Basing and ballast bench' },
  },
  names: { ...PARTS, leads: 'Pair of glass stems and lead wires', lamp: '18-inch fluorescent tube' },
  toolTrial: {
    action: { ...TONGS_TRIAL.action, label: 'Grip a sample tube with the tongs' },
    input: 'fluorescentBlank', output: 'fluorescentBlank', note: 'Use the tongs to steady the sample tube at the cradle.',
  },
  orders: fluorescentOrders,
  practices: fluorescentOrders.flatMap((order) => {
    if (order.kind !== 'work') return []
    const input = order.remove?.[0] ?? 'lamp'
    const output = (Object.keys(order.output ?? {})[0] as PartId | undefined) ?? input
    return [practice(order, order.description, input, output)]
  }),
  initial: { index: 0, held: null, inventory: {
    fluorescentBlank: 'envelopeStock', fluorescentPhosphor: 'powder', leads: 'leadStock',
    fluorescentCathodes: 'stemStock', fluorescentCaps: 'base',
  } },
  notebook: '1938 · Nela Park, East Cleveland · Commercial fluorescent lighting',
  notes: [
    'Meyer, Spanner and Germer’s patent family dates to 1926. The Smithsonian’s GE demonstration tube was made at Nela Park in 1936. Inman dates GE’s commercial announcement to April 21, 1938. He and Richard Thayer presented their low-voltage lamp paper that June. GE and Westinghouse displayed fluorescent lamps at the 1939 world’s fairs.',
    'The job follows the 18-inch by 1-inch, 15-watt commercial format documented by Inman in 1938. Coated tungsten cathodes at both ends, low-pressure argon, mercury, and phosphor on the inner wall are documented in his paper and patent.',
    'Nela Park is the documented development site. The playable shop layout, grouped operations, and timing are reconstructed. Inman’s retrospective confirms that GE coated tubes using a phosphor suspension in the 1930s. The baking, sealing, and exhaust sequence also draws on a later GE manufacturing patent filed in 1946.',
  ],
  sources: getSources(FLUORESCENT_SOURCES).map(({ title, url }) => [title, url]),
  artifact: 'https://americanhistory.si.edu/collections/object/nmah_751099',
}

const halogenOrders: Order[] = [
  move('Filament coil', 'wire', 'die', 'Load the pure tungsten wire on the winding bench'),
  work('Filament coil', 'die', 'wind', 'Wind the axial C-8 tungsten coil',
    'Wind high-purity tungsten wire into a compact axial coil so it fits inside the narrow quartz tube.', ['wire'], { coil: 'die' }),
  move('Lead-ins & supports', 'leads', 'stemA', 'Set the refractory lead-in wires in the jig'),
  move('Lead-ins & supports', 'halogenSupports', 'stemTube', 'Bring the coiled tungsten wire supports'),
  work('Lead-ins & supports', 'stemJig', 'mount', 'Prepare the end leads and support assembly',
    'Join the molybdenum lead-ins and filament supports to center the axial coil inside the narrow envelope.', ['leads', 'halogenSupports'], { halogenMounts: 'stemJig' }),
  move('Quartz seal', 'halogenQuartz', 'neck', 'Place the T-3 fused-quartz tube in the sealing fixture'),
  move('Quartz seal', 'coil', 'mountFilament', 'Thread the axial coil inside the quartz tube'),
  move('Quartz seal', 'halogenMounts', 'assemblyClampA', 'Fit the end leads and supports at both ends'),
  work('Quartz seal', 'mount', 'heat', 'Seal the quartz tube around both end leads',
    'Press-seal the fused quartz around the refractory leads while leaving the exhaust tubulation open.', ['halogenQuartz', 'coil', 'halogenMounts'], { lamp: 'mount' }),
  move('Dosing', 'lamp', 'pumpCradle', 'Connect the sealed quartz tube to the dosing manifold'),
  work('Dosing', 'pumpCradle', 'dry', 'Evacuate and degas the quartz tube',
    'Pump and bake out water vapor and trace impurities; Zubler and Mosby found impurities disrupted the cycle.'),
  work('Dosing', 'pumpCradle', 'dose', 'Introduce a controlled iodine dose',
    'Simplified reconstruction of the patent dosing step: admit trace iodine to establish the regenerative return cycle.'),
  work('Dosing', 'pumpCradle', 'fill', 'Admit the argon fill gas',
    'Higher inert-gas pressure slows tungsten evaporation while the iodine carries evaporated atoms back to the coil.'),
  work('Dosing', 'pumpCradle', 'seal', 'Tip off the quartz tubulation',
    'Seal the tubulation while the argon and iodine fill remain inside the compact T-3 envelope.'),
  move('Contacts', 'lamp', 'baseJig', 'Set the sealed Quartzline lamp in the basing jig'),
  move('Contacts', 'halogenCaps', 'baseRest', 'Bring the recessed single-contact end caps'),
  work('Contacts', 'baseJig', 'solder', 'Fit the recessed end contacts',
    'Attach the ceramic and brass end caps to the opposite lead-ins for the 500T3Q/CL linear fixture.', ['lamp', 'halogenCaps'], { lamp: 'baseJig' }),
  move('First light', 'lamp', 'testHolder', 'Seat the 500T3Q/CL lamp in the linear test fixture'),
  work('First light', 'testSwitch', 'light', 'Energize the Quartzline lamp',
    'Current heats the tungsten coil to incandescence; the warm quartz wall stays clear as the iodine cycle runs.'),
]

const halogen: CampusScenario = {
  ...fluorescent,
  era: 'halogen',
  year: 1959,
  place: 'Nela Park',
  date: '1959',
  yard: 'Nela Park Quartzline works',
  finish: 'The 500T3Q/CL Quartzline lamp is ready',
  result: 'The axial tungsten coil glows brightly inside its clear fused-quartz tube while the iodine cycle keeps the wall clean.',
  buildings: {
    lab: { ...BUILDINGS.lab, name: 'Quartzline Assembly & Test', wall: '#a28e79', trim: '#38545a' },
    glass: { ...BUILDINGS.glass, name: 'Quartz & Dosing Wing', wall: '#9a8470', trim: '#485d5a' },
    shop: { ...BUILDINGS.shop, name: 'Tungsten Coil & Lead Shop', wall: '#a47d64', trim: '#46585c' },
  },
  mapLabels: { lab: 'TEST', glass: 'QUARTZ', shop: 'COIL' },
  stations: {
    ...fluorescent.stations,
    stores: { ...STATIONS.stores, name: 'Quartz & tungsten stores' },
    filament: { ...STATIONS.filament, building: 'shop', name: 'Axial C-8 coil bench' },
    stem: { ...STATIONS.stem, name: 'Lead & support jig' },
    glass: { ...STATIONS.glass, name: 'T-3 quartz tube rack' },
    vacuum: { ...STATIONS.vacuum, building: 'glass', name: 'Exhaust & iodine dosing manifold' },
    assembly: { ...STATIONS.assembly, name: 'Quartz press-seal fixture' },
    test: { ...STATIONS.test, name: 'Quartzline 500T3Q/CL test bench' },
  },
  names: { ...PARTS, leads: 'Refractory lead-in wires', lamp: 'GE Quartzline 500T3Q/CL lamp' },
  toolTrial: {
    action: { ...TONGS_TRIAL.action, label: 'Grip a sample quartz tube with the tongs' },
    input: 'halogenQuartz',
    output: 'halogenQuartz',
    note: 'Handle the T-3 fused-quartz tube at the rack; quartz tolerates the high wall temperature needed for the iodine cycle.',
  },
  orders: halogenOrders,
  practices: halogenOrders.flatMap((order) => {
    if (order.kind !== 'work') return []
    const input = order.remove?.[0] ?? 'lamp'
    const output = (Object.keys(order.output ?? {})[0] as PartId | undefined) ?? input
    return [practice(order, order.description, input, output)]
  }),
  initial: {
    index: 0,
    held: null,
    inventory: {
      wire: 'wire',
      leads: 'leadStock',
      halogenSupports: 'stemStock',
      halogenQuartz: 'envelopeStock',
      halogenCaps: 'base',
    },
  },
  notebook: '1959 · Nela Park, East Cleveland · GE Quartzline 500T3Q/CL',
  notes: [
    'GE announced the 500-watt Quartzline lamp for general lighting in 1959, building on Fridrich and Wiley’s 1953 iodine experiments and April 1959 patent, plus Zubler and Mosby’s impurity and process controls.',
    'GE’s 1960 catalog lists the 500T3Q/CL as 500 W, 120 V, T-3 quartz envelope, C-8 axial coil, recessed single-contact ends, 4⅝ inches long, ≈2,000-hour life, and 21 lm/W (vs. 17.5 lm/W for a 500 W PS-40).',
    'The three work areas, dosing manifold, and linear test fixture are simplified reconstructions for play; real iodine-dosing details vary and are covered later in US Patent 3,208,812.',
  ],
  sources: getSources(HALOGEN_SOURCES).map(({ title, url }) => [title, url]),
  artifact: 'https://patents.google.com/patent/US2883571A/en',
}

export const CAMPUS_SCENARIOS: Record<Exclude<EraId, 'edison-1879'>, CampusScenario> = {
  tungsten: modern('tungsten'),
  langmuir: modern('langmuir'),
  'incandescent-era': incandescent,
  fluorescent,
  halogen,
}
