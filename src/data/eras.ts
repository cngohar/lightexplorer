import type { LightEra } from './types'
import { FLUORESCENT_SOURCES } from './fluorescent-era'
import { HALOGEN_SOURCES } from './halogen-era'

/**
 * Timeline gateway eras (plan §49.10).
 * The timeline separates playable workshops from roadmap entries.
 */
export const LIGHT_ERAS: LightEra[] = [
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
      'Just & Hanaman patented an early tungsten process in 1904. Around 1906, paste-formed, sintered filaments brought their brittle tungsten lamp into commercial production.',
    visual: 'tungsten',
    route: null,
    sceneId: 'tungsten-1904-laboratory',
    sourceRefs: ['si-nmah-1248859', 'tungsram-heritage', 'lamptech-tungsram-history'],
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
      'At GE’s Schenectady research laboratory, Irving Langmuir filed U.S. patent 1,180,159 in April 1913 for a coiled tungsten filament in purified nitrogen or argon — the first Mazda "C" lamps (750 W and 1,000 W, nitrogen-filled) followed that winter.',
    visual: 'langmuir',
    route: null,
    sceneId: 'langmuir-1913-laboratory',
    sourceRefs: ['patent-us1180159a', 'patent-us1082933a', 'langmuir-orange-1913', 'lamptech-gasfilled', 'aip-langmuir', 'nobel-langmuir', 'nrhp-ge-research-lab'],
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
    sourceRefs: ['patent-us2034540a', 'patent-us2049338a', 'patent-us2145105a', 'philips-1941-efficacy'],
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
    id: 'led-era',
    year: 2000,
    period: '2000s+',
    title: 'LED',
    shortLabel: 'LED',
    bulbType: 'Solid-state lighting',
    status: 'roadmap',
    historicalSummary:
      'Light-emitting diodes redefined efficiency and lifetime, ending the era of the hot filament.',
    visual: 'led',
    route: null,
    sceneId: null,
    sourceRefs: ['doe-history'],
  },
]

export const EDISON_ERA = LIGHT_ERAS[0]
