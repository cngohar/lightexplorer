import type { DataFlag } from './types'

export const CFL_SOURCES = [
  'doe-history',
  'si-cfl-timeline',
  'si-vrenken',
  'philips-tech-review-1977',
  'patent-gb1517883a',
  'lamptech-sl1000',
  'lamptech-hammer',
  'elpais-sl-1980',
  'si-cfl-tech',
  'si-nmah-751322',
  'si-nmah-751318',
  'si-nmah-751188',
  'philips-sl18-1980-uk',
  'philips-1985-us',
  'philips-1989-uk',
  'zelandeth-sl18',
  'philips-flicker-guide',
  'lamptech-dulux-el',
  'philips-tech-review-1985',
  'pnnl-cfl-america',
  'zeeland-philips-terneuzen',
  'streetlightonline-sl18d',
  'tue-reinders-1986',
  'sob-terneuzen-cart-1978',
  'propertynl-terneuzen',
]

export type CflClaim = {
  title: string
  text: string
  flag: DataFlag
  approximate?: true
  sourceRefs: string[]
}

export const CFL_MILESTONES: CflClaim[] = [
  {
    title: '1973 · Oil crisis & the home-socket challenge',
    text: 'The 1973 oil crisis sharpened pressure to bring fluorescent efficiency into ordinary household lamp sockets.',
    flag: 'historical',
    sourceRefs: ['doe-history'],
  },
  {
    title: '1974 · Sylvania miniaturization attempt',
    text: 'Sylvania researchers explored miniaturizing the ballast inside the lamp, though their design could not be manufactured feasibly.',
    flag: 'historical',
    sourceRefs: ['doe-history'],
  },
  {
    title: '1974–1978 · Rare-earth aluminate phosphors (Eindhoven)',
    text: 'Philips Lighting developed rare-earth/aluminate phosphors documented in a 1975-priority patent and 1977 Philips Technical Review citing 1974 work; the Smithsonian profile dates Vrenken’s team’s discovery to 1978, and PNNL Appendix B lists 1982 for phosphor use. These records document different R&D and adoption milestones in Eindhoven rather than Terneuzen.',
    flag: 'historical',
    sourceRefs: ['philips-tech-review-1977', 'patent-gb1517883a', 'si-vrenken', 'pnnl-cfl-america'],
  },
  {
    title: '1976–1977 · Experimental compact prototypes',
    text: 'Jan Hasker worked on Eindhoven’s SL1000 compact-lamp prototype in 1976. Separately, GE’s Edward Hammer built a spiral-tube prototype around 1976–1977, which GE shelved because the bent glass was fragile and required costly new machinery.',
    flag: 'historical',
    approximate: true,
    sourceRefs: ['lamptech-sl1000', 'si-cfl-timeline', 'si-nmah-751188', 'doe-history'],
  },
  {
    title: '1979 · PNNL electronic-ballast unveiling note',
    text: 'PNNL Appendix B lists Philips as unveiling the “first electronic ballast CFL” in 1979 without specifying prototype versus market release; other records document magnetic launch models and later electronic products.',
    flag: 'historical',
    sourceRefs: ['pnnl-cfl-america'],
  },
  {
    title: '28 March 1980 · SL press launch & limited deliveries',
    text: 'Secondary history dates Philips’ Amsterdam and New York press introduction to 28 March 1980. An April 1 EFE report in El País corroborates end-of-March presentations and notes limited initial European retailer deliveries. A local Terneuzen history, citing De Stem of 29 March 1980, states the first energy-saving lamp was developed there that March.',
    flag: 'historical',
    sourceRefs: ['lamptech-hammer', 'elpais-sl-1980', 'zeeland-philips-terneuzen'],
  },
  {
    title: '1980–1981 · Early commercial integral & modular lamps',
    text: 'Philips’ folded magnetic-ballast SL-18 reached commercial sale around 1980–81. Westinghouse introduced the modular Econ-Nova in 1981, separating a replaceable folded tube (“hook”) from its ballast capsule.',
    flag: 'historical',
    sourceRefs: ['philips-sl18-1980-uk', 'si-cfl-timeline', 'si-nmah-751318'],
  },
  {
    title: '1982–1985 · Electronic SL, PL-9, and Dulux EL',
    text: 'A Philips-Westinghouse SL Electronic appeared in 1982, Philips introduced the pin-based modular PL-9 in 1983, a 1985 North American catalog listed an electronic 7,500-hour SL*18, and Osram introduced the mass-produced electronic Dulux EL in 1985.',
    flag: 'historical',
    sourceRefs: ['lamptech-dulux-el', 'si-cfl-timeline', 'philips-1985-us', 'si-nmah-751322'],
  },
  {
    title: 'Late 1980s · Terneuzen production & market shift',
    text: 'Electronic ballasts broadly replaced magnetic gear across the late 1980s, cutting weight, hum, and flicker. At Terneuzen, an energy-saving-lamp warehouse opened in 1985, and a 1989 archive photo plus a March 1989 SL*18D specimen document worker-based SL production.',
    flag: 'historical',
    sourceRefs: ['pnnl-cfl-america', 'zeeland-philips-terneuzen', 'streetlightonline-sl18d', 'philips-1989-uk'],
  },
  {
    title: '1990s–2001+ · Slow adoption, spirals, and LED overlap',
    text: 'Despite compact electronic designs, price, bulk, and early performance slowed uptake: PNNL Appendix B records 1% of U.S. bulb sales volume in 1991, and spirals reached market around 1995. National promotion expanded from 2001 onward, overlapping with the LED era.',
    flag: 'historical',
    sourceRefs: ['pnnl-cfl-america'],
  },
]

export const CFL_DESIGN_PATHS = [
  {
    id: 'sl18',
    name: 'Philips SL-18',
    date: '1980 launch',
    architecture: 'Folded discharge tube + integral magnetic ballast + outer diffuser',
    status: 'Commercialized (E27 / B22 socket)',
    note: 'Folded a thin phosphor-coated tube inside a 160 × 72 mm protective envelope with integral choke and starter.',
    sourceRefs: ['philips-sl18-1980-uk', 'si-cfl-tech'],
  },
  {
    id: 'econ-nova',
    name: 'Westinghouse Econ-Nova',
    date: '1981',
    architecture: 'Replaceable folded tube (“hook”) + separate ballast capsule',
    status: 'Commercialized modular design',
    note: 'Folded an ~18-inch arc path under 8 inches tall so the tube could be replaced separately from the ballast.',
    sourceRefs: ['si-nmah-751318', 'si-cfl-tech'],
  },
  {
    id: 'hammer-spiral',
    name: 'GE Hammer Spiral',
    date: 'c. 1976–1977',
    architecture: 'Continuous helical glass spiral',
    status: 'Shelved prototype (unsold)',
    note: 'Demonstrated a compact spiral arc, but fragile glass forming and costly new manufacturing machinery kept it off the market until the 1990s.',
    sourceRefs: ['si-nmah-751188', 'si-cfl-timeline', 'doe-history'],
  },
] as const

export type CflDesignPathId = (typeof CFL_DESIGN_PATHS)[number]['id']

export const CFL_SL18_VARIANTS = {
  'uk-1980-prismatic': {
    label: '1980 UK SL-18 Prismatic',
    market: '1980 UK launch sheet · magnetic gear',
    watts: 18,
    comparatorWatts: 75,
    lumens: 900,
    comparatorLumens: 940,
    lifeHours: 5000,
    cri: 'Ra 80',
    ignition: 'Within 2 s on 240 V supply',
    dimensions: '160 mm × 72 mm · 520 g',
    ballast: 'Magnetic choke + glow starter',
    sourceRefs: ['philips-sl18-1980-uk'],
  },
  'uk-1980-opal': {
    label: '1980 UK SL-18 Opal',
    market: '1980 UK launch sheet · magnetic gear',
    watts: 18,
    comparatorWatts: 75,
    lumens: 750,
    comparatorLumens: 940,
    lifeHours: 5000,
    cri: 'Ra 80',
    ignition: 'Within 2 s on 240 V supply',
    dimensions: '160 mm × 72 mm · 520 g',
    ballast: 'Magnetic choke + glow starter',
    sourceRefs: ['philips-sl18-1980-uk'],
  },
  'us-1985-electronic': {
    label: '1985 NA Electronic SL*18',
    market: '1985 North American catalog',
    watts: 18,
    comparatorWatts: 75,
    lumens: null,
    comparatorLumens: null,
    lifeHours: 7500,
    cri: 'Listed in NA catalog',
    ignition: 'Built-in electronic ballast',
    dimensions: 'North American market variant',
    ballast: 'Electronic ballast',
    sourceRefs: ['philips-1985-us'],
  },
  'uk-1989-sld': {
    label: '1989 SL*18D / SL Family',
    market: '1989 UK catalog & March 1989 Terneuzen specimen',
    watts: 18,
    comparatorWatts: 75,
    lumens: null,
    comparatorLumens: null,
    lifeHours: 8000,
    cri: 'SL family catalog rating',
    ignition: 'SL*D decorative (distinct from 20 W electronic SL*DE)',
    dimensions: 'SL*18D specimen date-coded Terneuzen, March 1989',
    ballast: '18 W SL*D magnetic / 20 W SL*DE electronic',
    sourceRefs: ['philips-1989-uk', 'streetlightonline-sl18d'],
  },
} as const

export type CflVariantId = keyof typeof CFL_SL18_VARIANTS

export const CFL_PART_LABELS = {
  outerBulb: 'Outer bulb',
  tube: 'Folded discharge tube',
  phosphor: 'Phosphor coating',
  electrodes: 'Electrodes',
  choke: 'Magnetic choke',
  starter: 'Starter',
  capacitor: 'Capacitor',
  thermalCutout: 'Thermal cut-out',
  housing: 'Housing',
  cap: 'Lamp cap',
} as const

export type CflPart = keyof typeof CFL_PART_LABELS
export const CFL_PART_IDS = Object.keys(CFL_PART_LABELS) as CflPart[]

type PartClaim = [text: string, ...sourceRefs: string[]]
export const CFL_PARTS: Record<CflPart, PartClaim> = {
  outerBulb: [
    'Protective outer diffuser envelope (160 mm overall length, 72 mm max diameter on the 1980 UK sheet). Prismatic models delivered 900 lm at 100 hours versus 750 lm for opal.',
    'philips-sl18-1980-uk',
  ],
  tube: [
    'Low-pressure mercury-vapor discharge tube folded to pack a practical arc length inside a household-sized envelope.',
    'philips-sl18-1980-uk', 'si-cfl-tech', 'philips-tech-review-1985',
  ],
  phosphor: [
    'Three-component rare-earth/aluminate phosphor lining converts mercury ultraviolet emission into visible light (CRI Ra 80 on the 1980 sheet). Research traces to Philips Eindhoven; exact coating formulation is not invented here.',
    'philips-sl18-1980-uk', 'philips-tech-review-1977', 'patent-gb1517883a', 'si-vrenken',
  ],
  electrodes: [
    'Coiled tungsten electrodes at both ends of the folded tube preheat during starting and sustain the mercury discharge.',
    'philips-sl18-1980-uk', 'philips-tech-review-1985',
  ],
  choke: [
    'Integral magnetic ballast choke in the 1980 launch SL-18; limits arc current during operation and accounts for much of the lamp’s 520 g mass.',
    'philips-sl18-1980-uk', 'si-nmah-751322',
  ],
  starter: [
    'Internal starter switch preheats the electrodes and triggers the inductive kick to strike the arc—rated within 2 seconds on the 1980 UK 240 V sheet.',
    'philips-sl18-1980-uk',
  ],
  capacitor: [
    'Integral capacitor mounted alongside the control gear on the internal chassis plate.',
    'philips-sl18-1980-uk',
  ],
  thermalCutout: [
    'Thermal cut-out protection built into the integral base housing to interrupt the circuit if internal temperatures exceed safe limits.',
    'philips-sl18-1980-uk',
  ],
  housing: [
    'Molded mounting plate and vented housing enclosing the choke, starter, capacitor, and thermal cut-out beneath the outer bulb.',
    'philips-sl18-1980-uk',
  ],
  cap: [
    'Conventional household B22 bayonet or E27 Edison screw cap, allowing the fluorescent lamp to fit common filament-lamp sockets.',
    'philips-sl18-1980-uk',
  ],
}

export const CFL_ADOPTION_BARRIERS: CflClaim[] = [
  {
    title: 'Size & 520 g weight',
    text: 'At 160 mm long, 72 mm wide, and 520 g, the 1980 SL-18 exceeded many enclosed shades and light pendants; Philips noted the fitting needed space and sufficient support.',
    flag: 'historical',
    sourceRefs: ['philips-sl18-1980-uk'],
  },
  {
    title: 'Warm-up & 100 Hz modulation',
    text: 'While Philips rated ignition within 2 s on 240 V, collector observations on a 1983 magnetic SL*18 note 3–4 minutes to full light output and twice-mains light modulation (100 Hz on 50 Hz mains).',
    flag: 'historical',
    sourceRefs: ['philips-sl18-1980-uk', 'zelandeth-sl18', 'philips-flicker-guide'],
  },
  {
    title: 'Price, availability & 1990s share',
    text: 'High upfront price, limited early retail rollout, and consumer expectations slowed adoption; PNNL Appendix B reports 1% of U.S. bulb sales volume in 1991 before broader electronic downsizing and post-2001 promotion.',
    flag: 'historical',
    sourceRefs: ['elpais-sl-1980', 'pnnl-cfl-america'],
  },
]
