import type { DataFlag } from './types'

export const LED_SOURCES = [
  'nobel-round-1907',
  'holonyak-bevacqua-1962',
  'doe-history',
  'national-academies-ssl-ch3',
  'sarnoff-gan-1972',
  'nobel-akasaki-rmp-2015',
  'jst-akasaki-2016',
  'nobel-nakamura-bio',
  'cree-history-1989',
  'doe-bto-commercialization-2017',
  'nichia-history',
  'nichia-info',
  'fraunhofer-iaf-1997',
  'doe-ssl-overview-2013',
  'doe-led-basics',
  'doe-led-lamps',
  'doe-lighting-facts-2010',
  'doe-ssl-roadmap-2013',
  'doe-lighting-facts-web',
  'doe-lprize-jan2012-entry',
  'doe-lprize-jan2012-prod',
  'doe-lprize-may2012-update',
  'doe-lprize-jan2012-faq',
  'doe-lprize-july2013-update',
  'doe-pnnl-lprize-2016',
  'doe-lprize-impact-2017',
  'pnnl-cfl-america',
]

export type LedClaim = {
  title: string
  text: string
  flag: DataFlag
  approximate?: true
  sourceRefs: string[]
}

export const LED_MILESTONES: LedClaim[] = [
  {
    title: '1907 · Electroluminescence precursor (H. J. Round)',
    text: 'H. J. Round reported electrically generated light from a silicon-carbide crystal. Shown as precursor context only; it was not a commercially useful general-lighting lamp or the era marker.',
    flag: 'historical',
    sourceRefs: ['nobel-round-1907'],
  },
  {
    title: '1962 · Visible red GaAsP LED (Holonyak & Bevacqua)',
    text: 'Nick Holonyak Jr. and S. F. Bevacqua reported visible red emission from gallium-arsenide-phosphide junctions at GE. Early visible LEDs served as colored indicator lights while HID and fluorescent lighting continued expanding.',
    flag: 'historical',
    sourceRefs: ['holonyak-bevacqua-1962', 'doe-history'],
  },
  {
    title: '1969–1973 · Early GaN blue/violet research (Maruska & Pankove)',
    text: 'RCA and Stanford researchers including Herbert Maruska and Jacques Pankove reported GaN blue electroluminescence in 1971 and the first Mg-doped blue/violet GaN MIS LED in 1973. These low-efficiency research devices remained far from practical room lighting.',
    flag: 'historical',
    sourceRefs: ['national-academies-ssl-ch3', 'nobel-akasaki-rmp-2015', 'sarnoff-gan-1972'],
  },
  {
    title: '1985–1989 · Nitride crystal quality & MOCVD work',
    text: 'Isamu Akasaki and Hiroshi Amano developed high-quality GaN using a low-temperature AlN buffer and p-type GaN breakthroughs. Nichia installed MOCVD equipment and began GaN LED research in 1989.',
    flag: 'historical',
    sourceRefs: ['jst-akasaki-2016', 'nobel-nakamura-bio', 'nichia-history'],
  },
  {
    title: '1989 · Commercial low-output SiC blue indicator (Cree)',
    text: 'Cree commercialized a silicon-carbide blue indicator LED in 1989. Blue emission existed before Nichia’s bright nitride LED, but SiC was a different material path with low output suited to indicators.',
    flag: 'historical',
    sourceRefs: ['cree-history-1989', 'doe-bto-commercialization-2017'],
  },
  {
    title: '29 November 1993 · Bright, high-luminance nitride blue LED',
    text: 'Nichia announced a bright, high-luminance nitride blue LED. The Nobel-recognized breakthrough built on earlier GaN work by Akasaki and Amano and separate device and process advances by Shuji Nakamura.',
    flag: 'historical',
    sourceRefs: ['nichia-history', 'nobel-nakamura-bio', 'nobel-akasaki-rmp-2015'],
  },
  {
    title: '1994–1995 · High-luminance blue-green and pure-green LEDs',
    text: 'Nichia expanded nitride emission into high-luminance blue-green and pure-green LEDs for traffic signals and full-color displays alongside ongoing research toward white general lighting.',
    flag: 'historical',
    sourceRefs: ['nichia-history'],
  },
  {
    title: '1995–1997 · Phosphor-converted white LEDs (Nichia & Fraunhofer IAF)',
    text: 'Nichia developed and commercialized a blue InGaN chip with yellow YAG phosphor in 1996. Fraunhofer IAF developed a single-chip phosphor-converted white LED in parallel, earning the 1997 Fraunhofer Prize; RGB color mixing remained a separate path.',
    flag: 'historical',
    sourceRefs: ['nichia-history', 'nobel-akasaki-rmp-2015', 'fraunhofer-iaf-1997', 'doe-led-basics'],
  },
  {
    title: '2000 · Packaged white-LED general-lighting push',
    text: 'DOE and private industry launched a concerted program in 2000 to advance packaged white LEDs toward general illumination, marking a system-engineering transition overlapping with CFL and HID adoption.',
    flag: 'historical',
    sourceRefs: ['doe-ssl-overview-2013', 'pnnl-cfl-america'],
  },
  {
    title: 'Late 2008–2009 · Quality Advocates / LED Lighting Facts',
    text: 'Contemporaneous DOE documents (2010 LED Watch, 2013 Roadmap) date the Quality Advocates / Lighting Facts verification launch to December 2008, while the current DOE Lighting Facts page states 2009—preserving both milestone dates.',
    flag: 'historical',
    sourceRefs: ['doe-lighting-facts-2010', 'doe-ssl-roadmap-2013', 'doe-lighting-facts-web'],
  },
  {
    title: '2008–2012 · U.S. DOE L Prize & 60 W replacement retail lamp',
    text: 'Launched in 2008, the U.S. DOE L Prize received Philips’ entry in late 2009 and awarded it in August 2011; the retail production lamp launched in 2012. This was a U.S. public-private competition exhibited separately from Nichia’s Anan research story.',
    flag: 'historical',
    sourceRefs: ['doe-bto-commercialization-2017', 'doe-lprize-jan2012-entry', 'doe-lprize-jan2012-prod'],
  },
  {
    title: '2011–2013 · L Prize lumen-maintenance test follow-up',
    text: 'After 7,000 h at the August 2011 award (97.1% prediction) and >12,000 h in January 2012 (99.3% projection), the 200 pre-production entry lamps passed 25,000 operating hours on 29 April 2013 averaging 100% lumen maintenance.',
    flag: 'historical',
    sourceRefs: ['doe-lprize-july2013-update', 'doe-lprize-jan2012-entry', 'doe-pnnl-lprize-2016'],
  },
]

export const LED_ORIGIN_EXHIBITS = [
  {
    id: 'red-1962',
    year: '1962',
    title: 'GaAsP Visible Red Indicator',
    material: 'GaAsP p-n junction',
    role: 'Indicator light (Holonyak & Bevacqua, GE)',
    relativeLevel: 0.08,
    colorHex: '#ef3322',
    note: 'First practical visible-spectrum LED; colored indicator emission rather than room illumination.',
    sourceRefs: ['holonyak-bevacqua-1962', 'doe-history'],
  },
  {
    id: 'gan-1971-73',
    year: '1971–1973',
    title: 'Early GaN Blue/Violet Devices',
    material: 'GaN MIS / Zn-doped',
    role: 'Research emitters (Maruska, Pankove & colleagues)',
    relativeLevel: 0.05,
    colorHex: '#4f6bff',
    note: '1971 blue electroluminescence and 1973 Mg-doped blue/violet GaN MIS LED; very low efficiency.',
    sourceRefs: ['national-academies-ssl-ch3', 'nobel-akasaki-rmp-2015', 'sarnoff-gan-1972'],
  },
  {
    id: 'sic-1989',
    year: '1989',
    title: 'Commercial SiC Blue Indicator',
    material: 'Silicon carbide (SiC)',
    role: 'Low-output commercial indicator (Cree)',
    relativeLevel: 0.14,
    colorHex: '#2f72ff',
    note: 'Separate indirect-bandgap material path; dim blue indicator predating bright nitride LEDs.',
    sourceRefs: ['cree-history-1989', 'doe-bto-commercialization-2017'],
  },
  {
    id: 'gan-1993',
    year: 'Nov 1993',
    title: 'Bright Nitride Blue LED',
    material: 'InGaN / GaN (AlN buffer, p-GaN)',
    role: 'High-luminance blue milestone (Nichia; Akasaki, Amano, Nakamura)',
    relativeLevel: 0.85,
    colorHex: '#1d82ff',
    note: 'High-luminance nitride blue emission made blue-green, green, and phosphor-converted white LEDs practical.',
    sourceRefs: ['nichia-history', 'jst-akasaki-2016', 'nobel-nakamura-bio', 'nobel-akasaki-rmp-2015'],
  },
] as const

export type LedOriginId = (typeof LED_ORIGIN_EXHIBITS)[number]['id']

export const LED_EPITAXY_LAYERS = [
  {
    id: 'sapphire',
    name: 'Sapphire substrate',
    summary: 'Crystalline wafer base with lattice mismatch that originally caused high defect density in GaN films.',
    sourceRefs: ['jst-akasaki-2016', 'nobel-akasaki-rmp-2015'],
  },
  {
    id: 'buffer',
    name: 'Low-temperature AlN / GaN buffer',
    summary: 'Akasaki and Amano’s low-temperature AlN buffer (and Nakamura’s two-flow GaN buffer) enabled smooth, high-quality GaN crystal growth.',
    sourceRefs: ['jst-akasaki-2016', 'nobel-nakamura-bio'],
  },
  {
    id: 'n-gan',
    name: 'n-type GaN (Si-doped)',
    summary: 'Supplies electrons to the junction with low series resistance.',
    sourceRefs: ['nobel-akasaki-rmp-2015'],
  },
  {
    id: 'active',
    name: 'InGaN active layer',
    summary: 'Double-heterostructure / quantum-well region where electrons and holes recombine to emit bright ~450 nm blue photons.',
    sourceRefs: ['nobel-nakamura-bio', 'nobel-akasaki-rmp-2015'],
  },
  {
    id: 'p-gan',
    name: 'p-type GaN (Mg-doped & activated)',
    summary: 'Amano and Akasaki’s LEEBI activation and Nakamura’s thermal annealing unlocked conductive p-type GaN to inject holes.',
    sourceRefs: ['jst-akasaki-2016', 'nobel-nakamura-bio', 'nobel-akasaki-rmp-2015'],
  },
] as const

export type LedEpitaxyLayerId = (typeof LED_EPITAXY_LAYERS)[number]['id']

export type LedWhiteMode = 'blue-only' | 'blue-yag' | 'rgb-mix'

export const LED_WHITE_MODES: Record<
  LedWhiteMode,
  {
    id: LedWhiteMode
    label: string
    date: string
    method: string
    description: string
    colorHex: string
    kelvinLabel: string
    sourceRefs: string[]
  }
> = {
  'blue-only': {
    id: 'blue-only',
    label: 'Blue InGaN emitter',
    date: '1993',
    method: 'Single ~450 nm nitride band',
    description: 'High-luminance blue emission (~450 nm peak). Vivid indicator/signal color, not broad-spectrum white illumination.',
    colorHex: '#257cff',
    kelvinLabel: 'Monochromatic blue (~450 nm simulated)',
    sourceRefs: ['nichia-history', 'doe-led-basics'],
  },
  'blue-yag': {
    id: 'blue-yag',
    label: 'Blue + YAG phosphor',
    date: '1996–1997',
    method: 'Phosphor-converted white LED',
    description: 'Blue chip light partially down-converted by yellow YAG phosphor to appear white. Commercialized by Nichia in 1996 and developed in parallel at Fraunhofer IAF (1997 Prize).',
    colorHex: '#eef5ff',
    kelvinLabel: 'Cool-to-neutral white blend (simulated)',
    sourceRefs: ['nichia-history', 'fraunhofer-iaf-1997', 'doe-led-basics'],
  },
  'rgb-mix': {
    id: 'rgb-mix',
    label: 'RGB emitter mix',
    date: 'Separate white method',
    method: 'Color-mixed red + green + blue emitters',
    description: 'Combines narrow red, green, and blue emitters in balanced ratios without a yellow conversion phosphor. Requires separate multi-die control.',
    colorHex: '#fff5e6',
    kelvinLabel: 'Multi-band RGB white blend (simulated)',
    sourceRefs: ['doe-led-basics', 'nichia-history'],
  },
}

export const LED_SYSTEM_PARTS = [
  'die',
  'phosphor',
  'board',
  'driver',
  'thermal',
  'optics',
  'base',
] as const

export type LedSystemPart = (typeof LED_SYSTEM_PARTS)[number]

export const LED_PART_LABELS: Record<LedSystemPart, string> = {
  die: 'LED source / array',
  phosphor: 'Phosphor conversion',
  board: 'Circuit board & leads',
  driver: 'AC-to-DC driver',
  thermal: 'Thermal path / heat sink',
  optics: 'Optics & diffuser',
  base: 'Standard screw base',
}

type PartDetail = { text: string; specimen: '1996 package' | '2012 A19 system'; sourceRefs: string[] }

export const LED_PART_DETAILS: Record<LedSystemPart, PartDetail> = {
  die: {
    text: 'Semiconductor junction emitter(s). A chip alone emits directional raw light and needs packaging, current regulation, and heat extraction.',
    specimen: '1996 package',
    sourceRefs: ['doe-led-lamps', 'nichia-history'],
  },
  phosphor: {
    text: 'Converts part of blue/violet emission to longer wavelengths. The 1996 Nichia package placed YAG phosphor over the die; the 2012 Philips A19 placed yellow remote-phosphor optics away from the blue emitters.',
    specimen: '1996 package',
    sourceRefs: ['nichia-history', 'doe-led-basics', 'doe-lprize-jan2012-prod'],
  },
  board: {
    text: 'Electrical interconnect and mechanical mount routing controlled DC current to the emitter array.',
    specimen: '2012 A19 system',
    sourceRefs: ['doe-led-lamps'],
  },
  driver: {
    text: 'Converts mains AC into regulated low-voltage DC. LEDs are inherently controllable, yet dimming compatibility and flicker depend on both driver and external dimmer.',
    specimen: '2012 A19 system',
    sourceRefs: ['doe-led-lamps', 'doe-led-basics'],
  },
  thermal: {
    text: 'LEDs do not radiate heat forward like incandescent filaments, but junction waste heat must still be conducted away through a thermal path and heat sink to protect output and life.',
    specimen: '2012 A19 system',
    sourceRefs: ['doe-led-basics', 'doe-led-lamps', 'nobel-round-1907'],
  },
  optics: {
    text: 'Lenses and diffusers shape directional emitter output into omnidirectional room distribution or focused roadway/spot beams.',
    specimen: '2012 A19 system',
    sourceRefs: ['doe-led-lamps', 'doe-led-basics'],
  },
  base: {
    text: 'Standard E26/E27 screw base and mechanical enclosure allowing a solid-state system to drop into existing residential sockets.',
    specimen: '2012 A19 system',
    sourceRefs: ['doe-led-lamps', 'doe-lprize-jan2012-faq'],
  },
}

export type LedProductRecordId = 'entry-2011' | 'production-2012' | 'incandescent-60w'

export const LED_PRODUCT_RECORDS: Record<
  LedProductRecordId,
  {
    id: LedProductRecordId
    label: string
    date: string
    scope: string
    watts: number
    lumens: number
    efficacyLmPerW: number | null
    cctK: number
    cctNote?: string
    cri: number | null
    lifeNote: string
    sourceRefs: string[]
  }
> = {
  'entry-2011': {
    id: 'entry-2011',
    label: '2011 L Prize Entry (200-sample avg)',
    date: 'Aug 2011 · Jan 2012 webinar p. 12',
    scope: 'DOE photometric test average of 200 pre-production entry lamps — kept separate from the 2012 retail lamp.',
    watts: 9.7,
    lumens: 910,
    efficacyLmPerW: 93.4,
    cctK: 2727,
    cri: 93,
    lifeNote: 'Entry test cohort tracked under the >25,000 h L70/C95/B10 requirement (7,000 h at award; 25,000 h passed Apr 2013).',
    sourceRefs: ['doe-lprize-jan2012-entry', 'doe-lprize-july2013-update'],
  },
  'production-2012': {
    id: 'production-2012',
    label: '2012 Philips Retail Production Lamp',
    date: '2012 · May 2012 update & Jan 2012 slides',
    scope: 'Retail production 60 W replacement A19 specification — kept separate from the 2011 pre-production entry averages and later 2017 summaries.',
    watts: 10,
    lumens: 940,
    efficacyLmPerW: 94,
    cctK: 2727,
    cctNote: '2727 K in DOE May 2012 update; rounded to 2700 K in Jan 2012 FAQ.',
    cri: 92,
    lifeNote: '30,000-hour rated average life (manufacturer rating, distinct from the 25,000-hour entry test).',
    sourceRefs: ['doe-lprize-may2012-update', 'doe-lprize-jan2012-prod', 'doe-lprize-jan2012-faq'],
  },
  'incandescent-60w': {
    id: 'incandescent-60w',
    label: '60 W Incandescent Reference Target',
    date: 'L Prize baseline comparison',
    scope: 'Baseline residential A19 lamp target used in the Jan 2012 L Prize FAQ to contextualize 10 W LED input power.',
    watts: 60,
    lumens: 900,
    efficacyLmPerW: 15,
    cctK: 2700,
    cri: 100,
    lifeNote: 'Nominal ~1,000-hour incandescent baseline (~900 lm target for 60 W replacement).',
    sourceRefs: ['doe-lprize-jan2012-faq', 'doe-bto-commercialization-2017'],
  },
}

export const LED_LPRIZE_LIFETIME_RECORDS = [
  {
    date: '2008 competition rule',
    title: 'L Prize lifetime requirement',
    detail: '>25,000 hours at L70/C95/B10 (at least 70% lumen maintenance with statistical confidence and population criteria).',
    sourceRefs: ['doe-pnnl-lprize-2016'],
  },
  {
    date: 'August 2011 award',
    title: '7,000 hours completed + prediction',
    detail: 'At award time, the 200 entry lamps had reached 7,000 hours with an award-stage prediction of 97.1% lumen maintenance at 25,000 hours (95% confidence).',
    sourceRefs: ['doe-lprize-july2013-update'],
  },
  {
    date: 'January 2012 webinar',
    title: 'Updated >12,000-hour projection',
    detail: 'Continued testing past 12,000 hours updated the 25,000-hour projection to 99.3%.',
    sourceRefs: ['doe-lprize-jan2012-entry'],
  },
  {
    date: '29 April 2013',
    title: 'Completed 25,000-hour test',
    detail: 'The 200 entry test lamps passed 25,000 operating hours on April 29, 2013, averaging 100% lumen maintenance. Distinct from the 2012 retail lamp’s 30,000-hour rated average life.',
    sourceRefs: ['doe-lprize-july2013-update'],
  },
] as const

export const LED_SUMMARY_DISCREPANCY_NOTE =
  'Later 2017 DOE summaries pair 940 lm with 97 lm/W (without an explicit paired wattage) or pair 940 lm with CRI 93 and 2727 K. Those combined summaries are excluded from product cards here because contemporaneous 2012 records report 910 lm / 9.7 W / 93.4 lm/W / CRI 93 for the tested entry and 940 lm / 10 W / 94 lm/W / CRI 92 for the production lamp.'
