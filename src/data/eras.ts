import type { LightEra } from './types'
import { DELARUE_REFS, DELARUE_SUMMARY } from './delarue-era'
import { COTTON_ID, COTTON_REFS, COTTON_SUMMARY } from './cotton-thread-era'
import { REGULATOR_REFS, REGULATOR_SUMMARY } from './regulator-era'
import { SWAN_REFS, SWAN_SUMMARY } from './swan-era'
import { GEISSLER_REFS, GEISSLER_SUMMARY } from './geissler-era'
import { DEMOLEYNS_REFS, DEMOLEYNS_SUMMARY } from './demoleyns-era'
import { LINDSAY_SOURCES, LINDSAY_SUMMARY } from './lindsay-era'
import { ARC_SOURCES, ARC_SUMMARY } from './davy-arc-era'
import { DAVY_SOURCES } from './davy-era'
import { FLUORESCENT_SOURCES } from './fluorescent-era'
import { HALOGEN_SOURCES } from './halogen-era'
import { HID_SOURCES } from './hid-era'
import { CFL_SOURCES } from './cfl-era'
import { LED_SOURCES } from './led-era'

/**
 * Timeline gateway eras (plan §49.10).
 * The timeline separates playable workshops from roadmap entries.
 */
export const LIGHT_ERAS: LightEra[] = [
  {
    id: 'davy-1802', year: 1802, period: '1802', title: 'Davy’s Platinum-Strip Experiment',
    shortLabel: 'Davy 1802', bulbType: 'Open-air incandescence', status: 'available',
    historicalSummary: 'Inside the Royal Institution, four trough batteries drove a thin platinum slip to white heat and fusion.',
    visual: 'davy-1802', route: null, sceneId: 'davy-1802-royal-institution', sourceRefs: DAVY_SOURCES,
  },
  {
    id: 'davy-1808', year: 1808, period: '1808–10', title: 'Davy Carbon-Arc Demonstration',
    shortLabel: 'Davy Carbon Arc', bulbType: 'Continuous carbon arc', status: 'available',
    historicalSummary: ARC_SUMMARY, visual: 'davy-1808', route: null,
    sceneId: 'davy-1808-royal-institution', sourceRefs: ARC_SOURCES,
  },
  {
    id: 'lindsay-1835', year: 1835, period: '1835', title: 'Lindsay Constant Electric Light',
    shortLabel: 'Lindsay 1835', bulbType: 'Constant electric light', status: 'available',
    historicalSummary: LINDSAY_SUMMARY, visual: 'lindsay-1835', route: null,
    sceneId: 'lindsay-1835-thistle-hall', sourceRefs: LINDSAY_SOURCES,
  },
  {
    id: 'delarue-1840', year: 1840, period: '1840', title: 'The De la Rue Platinum-Coil Legend',
    shortLabel: 'De la Rue 1840', bulbType: 'Platinum incandescence', status: 'available',
    historicalSummary: DELARUE_SUMMARY, visual: 'delarue-1840', route: null,
    sceneId: 'delarue-1840-london', sourceRefs: DELARUE_REFS,
  },
  {
    id: 'demoleyns-1841', year: 1841, period: '1841', title: 'De Moleyns Incandescent Patent',
    shortLabel: 'De Moleyns 1841', bulbType: 'Powdered-carbon incandescence', status: 'available',
    historicalSummary: DEMOLEYNS_SUMMARY, visual: 'demoleyns-1841', route: null,
    sceneId: 'demoleyns-1841-cheltenham', sourceRefs: DEMOLEYNS_REFS,
  },
  {
    id: 'geissler-1850s', year: 1858, period: '1855–59', title: 'Geissler Low-Pressure Discharge Tubes',
    shortLabel: 'Geissler & Plücker', bulbType: 'Low-pressure gas discharge', status: 'available',
    historicalSummary: GEISSLER_SUMMARY, visual: 'geissler-1850s', route: null,
    sceneId: 'geissler-1850s-bonn', sourceRefs: GEISSLER_REFS,
  },
  {
    id: 'swan-1878', year: 1878, period: '1878–80', title: 'Joseph Swan Carbon-Filament Lamp',
    shortLabel: 'Swan 1878', bulbType: 'Carbon incandescence', status: 'available',
    historicalSummary: SWAN_SUMMARY, visual: 'swan-1878', route: null,
    sceneId: 'swan-1878-three-venues', sourceRefs: SWAN_REFS,
  },
  {
    id: 'copper-leads-1879', year: 1879, period: 'Oct 1878 – Apr 1879', title: 'Copper Test Leads & Thermal Regulator',
    shortLabel: 'Thermal Regulator', bulbType: 'Regulated metal incandescence', status: 'available',
    historicalSummary: REGULATOR_SUMMARY, visual: 'copper-leads-1879', route: null,
    sceneId: 'menlo-platinum-regulator', sourceRefs: REGULATOR_REFS,
  },
  {
    id: COTTON_ID, year: 1879, period: '7–22 Oct 1879', title: 'Carbonized Cotton-Thread Lamp',
    shortLabel: 'Cotton Thread', bulbType: 'Straight carbonized thread in vacuum', status: 'available',
    historicalSummary: COTTON_SUMMARY, visual: COTTON_ID, route: null,
    sceneId: 'menlo-cotton-thread', sourceRefs: COTTON_REFS,
  },
  {
    id: 'edison-1879',
    year: 1879,
    period: '1879',
    title: 'Edison Carbon-Filament Lamp',
    shortLabel: 'Edison 1879',
    bulbType: 'Carbon-filament incandescent',
    status: 'available',
    historicalSummary:
      'Edison\'s practical incandescent lamp — horseshoe carbon filament in a vacuum, demonstrated at Menlo Park.',
    visual: 'edison-1879',
    route: '/experimental/light-explorer/edison-1879/',
    sceneId: 'edison-1879-laboratory',
    sourceRefs: ['si-nmah-995925', 'rutgers-carbon-filament'],
  },
  {
    id: 'tungsten-era',
    year: 1904,
    period: '1900s',
    title: 'Just & Hanaman Tungsten Lamp',
    shortLabel: 'Tungsten',
    bulbType: 'Non-ductile tungsten filament',
    status: 'available',
    historicalSummary:
      'Just and Hanaman’s 1904 Hungarian patent deposited tungsten onto carbon. Explore the Újpest works, then build a brittle-filament lamp using the later paste process.',
    visual: 'tungsten',
    route: null,
    sceneId: 'tungsten-1904-laboratory',
    sourceRefs: ['lamptech-tungsram-history', 'patent-us1018502a', 'si-nmah-751122', 'ujpest-works-1900'],
  },
  {
    id: 'langmuir-era',
    year: 1913,
    period: '1910s',
    title: 'Langmuir Gas-Filled Lamp',
    shortLabel: 'Langmuir',
    bulbType: 'Nitrogen-filled coiled tungsten',
    status: 'available',
    historicalSummary:
      'At GE\'s research laboratory, Irving Langmuir filled lamps with inert nitrogen instead of a vacuum — pairing the fill with a coiled drawn-tungsten filament for a lamp that burned brighter, whiter and far longer.',
    visual: 'langmuir',
    route: null,
    sceneId: 'langmuir-1913-laboratory',
    sourceRefs: ['patent-us1180159a', 'patent-us1082933a', 'aiee-langmuir-orange', 'bright-lamp-industry', 'aip-langmuir', 'lamptech-gasfilled', 'nobel-langmuir'],
  },
  {
    id: 'incandescent-era',
    year: 1936,
    period: '1930s',
    title: 'Coiled-Coil Incandescent Lamp',
    shortLabel: 'Incandescent',
    bulbType: 'Double-coiled tungsten with an argon-rich fill',
    status: 'available',
    historicalSummary:
      'By the mid-1930s, lamp makers wound a tungsten helix into a second helix. The compact filament lost less heat to the fill gas, and period lamps paired it with argon-rich mixtures.',
    visual: 'incandescent-era',
    route: null,
    sceneId: 'incandescent-1936-lamp-works',
    sourceRefs: ['patent-us2034540a', 'patent-us2067746a', 'patent-us1410499a', 'patent-us1687510a', 'philips-1936-integrating-sphere', 'philips-1941-efficacy', 'nela-park-nrhp'],
  },
  {
    id: 'fluorescent-era',
    year: 1938,
    period: '1938',
    title: 'Commercial Fluorescent Lamp',
    shortLabel: 'Fluorescent',
    bulbType: 'Low-pressure mercury discharge with an inner phosphor coating',
    status: 'available',
    historicalSummary:
      'In 1938 GE offered fluorescent tubes commercially. Low-pressure mercury vapor emitted ultraviolet light, which the tube’s inner phosphor coating converted into visible light.',
    visual: 'fluorescent',
    route: null,
    sceneId: 'fluorescent-1938-nela-park',
    sourceRefs: FLUORESCENT_SOURCES,
  },
  {
    id: 'halogen-era',
    year: 1959,
    period: '1959',
    title: 'GE Quartzline Tungsten-Halogen Lamp',
    shortLabel: 'Halogen',
    bulbType: 'Iodine-cycle tungsten in fused quartz',
    status: 'available',
    historicalSummary:
      'In 1959 GE introduced the 500-watt Quartzline lamp: a compact fused-quartz tube with an inert gas and iodine fill whose regenerative cycle kept the wall clear.',
    visual: 'halogen',
    route: null,
    sceneId: 'halogen-1959-nela-park',
    sourceRefs: HALOGEN_SOURCES,
  },
  {
    id: 'hid-era',
    year: 1962,
    period: '1960s',
    title: 'High-Intensity Discharge Lamps',
    shortLabel: 'HID',
    bulbType: 'Metal halide and high-pressure sodium',
    status: 'available',
    historicalSummary:
      'GE announced Multi-Vapor metal halide and Lucalox high-pressure sodium in 1962. Follow both lamps through development, the 1964 World’s Fair, and the 1965 Lucalox catalog entry.',
    visual: 'hid',
    route: null,
    sceneId: 'hid-1962-nela-park',
    sourceRefs: HID_SOURCES,
  },
  {
    id: 'cfl-era',
    year: 1980,
    period: '1980',
    title: 'Philips SL-18 Compact Fluorescent',
    shortLabel: 'CFL',
    bulbType: 'Folded-tube integral compact fluorescent',
    status: 'available',
    historicalSummary:
      'Philips launched the folded-tube, magnetic-ballast SL-18 in 1980 for household sockets. Explore a reconstructed 1989 Terneuzen hall, assemble the lamp, and test its fit and run-up.',
    visual: 'cfl',
    route: null,
    sceneId: 'cfl-1980-philips-terneuzen',
    sourceRefs: CFL_SOURCES,
  },
  {
    id: 'led-era',
    year: 2000,
    period: '1962–2012',
    title: 'LED General Lighting',
    shortLabel: 'LED',
    bulbType: 'Solid-state lighting',
    status: 'available',
    historicalSummary:
      'From 1962 red indicators and 1993 bright nitride blue LEDs to 1996 white packages and 2000–2012 general lighting.',
    visual: 'led',
    route: null,
    sceneId: 'led-2000-anan-campus',
    sourceRefs: LED_SOURCES,
  },
]

export const EDISON_ERA = LIGHT_ERAS.find((era) => era.id === 'edison-1879')!
