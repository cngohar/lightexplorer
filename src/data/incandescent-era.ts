import { LANGMUIR_COILED_SPEC } from './langmuir-era'
import type { LangmuirTourStop } from './langmuir-tour'
import type { DataFlag } from './types'

export const INCANDESCENT_COIL_SPEC = {
  ...LANGMUIR_COILED_SPEC,
  // Gives roughly 13% higher initial efficacy at the bench setting, within the range analyzed by W. Geiss in 1941.
  gasLossFactor: 0.36,
}

export const INCANDESCENT_SOURCES = [
  'patent-us1140136a',
  'patent-us1410499a',
  'patent-us1423956a',
  'patent-us1687510a',
  'patent-us2034540a',
  'patent-us2067746a',
  'asme-ribbon-machine',
  'cmog-pitney-glass',
  'lamptech-coiled-coil',
  'philips-1936-integrating-sphere',
  'philips-1941-efficacy',
  'nela-park-nrhp',
]

export type IncandescentClaim = {
  title: string
  text: string
  flag: DataFlag
  approximate?: true
  sourceRefs: string[]
}

export const INCANDESCENT_MILESTONES: IncandescentClaim[] = [
  {
    title: '1915 · Dumet hermetic seal wires',
    text: 'Byron E. Eldred patented copper-clad nickel–iron wire matching soda-lime glass thermal expansion, replacing costly platinum through the lamp stem.',
    flag: 'historical',
    sourceRefs: ['patent-us1140136a'],
  },
  {
    title: '1922 · Non-sag tungsten & tipless bulbs',
    text: 'Aladar Pacz patented K–Si–Al doped tungsten (Mar. 1922) to prevent coil sag, while Nela Park foremen Mitchell & White patented tipless stem exhaustion (July 1922).',
    flag: 'historical',
    sourceRefs: ['patent-us1410499a', 'patent-us1423956a'],
  },
  {
    title: '1925 (patent 1928) · Pipkin inside frosting',
    text: 'Marvin Pipkin invented and filed inside frosting on June 29, 1925 (granted US 1,687,510 Oct. 16, 1928) using a two-stage acid etch and smoothing wash that preserved bulb strength.',
    flag: 'historical',
    sourceRefs: ['patent-us1687510a'],
  },
  {
    title: '1926 / 1933 · Ribbon glass blowing',
    text: 'Corning perfected the ribbon machine in 1926 (Henry Ford’s 1928 machine did 10 blanks/sec; later machines reached up to 2,000/min). GE’s New Pitney Glass Works opened in 1932 and installed its first ribbon machine in 1933.',
    flag: 'historical',
    approximate: true,
    sourceRefs: ['asme-ribbon-machine', 'cmog-pitney-glass'],
  },
  {
    title: '1924 / 1934 · Experimental & European launch',
    text: 'An experimental coiled-coil GLS was built at Osram-GEC’s Hirst lab in 1924, and Osram launched commercial coiled-coil GLS lamps in Europe in 1934.',
    flag: 'historical',
    approximate: true,
    sourceRefs: ['lamptech-coiled-coil'],
  },
  {
    title: '1934–1937 · Sylvania & Smithells coiled-coil patents',
    text: 'Rolland M. Zabel (Hygrade Sylvania) filed two-mandrel US 2,067,746 in Nov. 1934. Colin J. Smithells (British GEC, Wembley) filed UK priority in July 1934 and was granted US 2,034,540 in Mar. 1936 (assigned to GE NY), describing continuous ~1,500–1,600 °C H2 heat-setting.',
    flag: 'historical',
    approximate: true,
    sourceRefs: ['patent-us2034540a', 'patent-us2067746a'],
  },
  {
    title: '1936–1937 · U.S. 50 / 60 / 100 W rollout & 1941 analysis',
    text: 'General Electric introduced coiled-coil household lamps in 50 W, 60 W, and 100 W ratings; W. Geiss (Philips Technical Review, 1941) quantified how double coiling reduced gas conduction losses.',
    flag: 'historical',
    approximate: true,
    sourceRefs: ['lamptech-coiled-coil', 'philips-1941-efficacy'],
  },
]

export const INCANDESCENT_PART_IDS = [
  'inc-coiled-coil',
  'inc-frost-envelope',
  'inc-tipless-stem',
  'inc-dumet-leads',
  'inc-supports',
  'inc-gas-fill',
  'inc-base',
] as const

export type IncandescentPart = (typeof INCANDESCENT_PART_IDS)[number]

export const INCANDESCENT_PART_LABELS: Record<IncandescentPart, string> = {
  'inc-coiled-coil': 'Coiled-coil tungsten filament',
  'inc-frost-envelope': 'Inside-frosted A-19 glass bulb',
  'inc-tipless-stem': 'Tipless flare & pinch stem',
  'inc-dumet-leads': 'Dumet hermetic lead-in wires',
  'inc-supports': 'Molybdenum supports & arbor button',
  'inc-gas-fill': 'Argon-rich fill & phosphorus getter',
  'inc-base': 'Brass Edison screw cap & phenolic cement',
}

type PartClaim = [text: string, ...sourceRefs: string[]]
export const INCANDESCENT_PARTS: Record<IncandescentPart, PartClaim> = {
  'inc-coiled-coil': [
    'Pacz non-sag doped tungsten wound on a primary molybdenum mandrel, re-wound on a secondary molybdenum mandrel, heat-set in hydrogen, and etched free of both mandrels.',
    'patent-us1410499a',
    'patent-us2034540a',
    'patent-us2067746a',
  ],
  'inc-frost-envelope': [
    'Ribbon-machine soda-lime A-19 envelope with no top exhaust tip, treated by Pipkin’s two-stage hydrofluoric inside-frost etch for diffused glare without brittle pitting.',
    'patent-us1687510a',
    'asme-ribbon-machine',
  ],
  'inc-tipless-stem': [
    'Mitchell & White’s tipless construction seals and evacuates the bulb through a central exhaust tube fused inside the glass stem flare, keeping the outer dome smooth.',
    'patent-us1423956a',
  ],
  'inc-dumet-leads': [
    'Copper-clad 42% nickel–iron Dumet seal wires match soda-lime glass expansion inside the pinch press, replacing expensive platinum leads.',
    'patent-us1140136a',
  ],
  'inc-supports': [
    'Glass arbor cane and fine molybdenum support hooks brace the compact double-helix span against mechanical shock.',
    'patent-us2034540a',
  ],
  'inc-gas-fill': [
    'Purified argon-rich fill (commonly argon with nitrogen to suppress internal arcing) plus a red-phosphorus getter flashed during aging to trap residual oxygen and water vapor. Cutaway markers are schematic heat-flow tracers; the fill gas is invisible.',
    'philips-1941-efficacy',
    'lamptech-coiled-coil',
  ],
  'inc-base': [
    'Standard medium Edison brass screw base bonded to the neck with phenolic basing cement and soldered to the protruding lead wires.',
    'patent-us1423956a',
  ],
}

/** Verified nominal U.S. coiled-coil comparison ratings (50 / 60 / 100 W per Lamptech; 40 W omitted for U.S.). */
export const INCANDESCENT_BENCH_RATINGS = [
  { watts: 50, singleGain: 1.0, doubleGain: 1.15, note: 'Smaller ratings suffer steeper gas conduction loss in single coils, so double-coiling gives a strong gain.' },
  { watts: 60, singleGain: 1.0, doubleGain: 1.13, note: 'Representative 1936–1937 U.S. 60 W coiled-coil benchmark (~12–15% gain vs. single coil at equal voltage).' },
  { watts: 100, singleGain: 1.0, doubleGain: 1.10, note: 'Higher-wattage 100 W coils already have lower surface-to-volume gas loss (~10% coiled-coil gain).' },
] as const

export const INCANDESCENT_TOUR: LangmuirTourStop[] = [
  {
    tag: 'Lamp engineering works',
    title: 'A smaller source of light',
    text: 'By the mid-1930s, the problem was how to improve an already successful gas-filled lamp. A tighter filament could give more light for the power it used by giving up less heat to the gas.',
    pose: [1.05, 1.95, 3.0, 0, 1.5, 0.35],
  },
  {
    tag: 'Winding',
    title: 'The second mandrel',
    text: 'First wind drawn tungsten wire into a small helix. Then wind that assembly around a wider mandrel, heat-set it, and dissolve the molybdenum mandrels in acid.',
    pose: [-1.75, 1.75, 2.55, -2.6, 1.28, 1.4],
  },
  {
    tag: 'Gas cabinet',
    title: 'An argon-rich atmosphere',
    text: 'Period designs used mixtures such as argon and nitrogen. The gas slowed tungsten evaporation, and the compact filament reduced the heat it lost to the surrounding gas.',
    pose: [-1.5, 1.72, 0.4, -2.8, 1.05, -1.5],
  },
  {
    tag: 'Photometry bench',
    title: 'Compare the coils',
    text: 'Hold voltage and gas fill steady and change only the filament geometry. The double coil keeps more heat in the wire. The bench models the comparison on a relative scale.',
    pose: [0.37, 1.49, 1.3, 0, 1.42, 0.39],
  },
]
