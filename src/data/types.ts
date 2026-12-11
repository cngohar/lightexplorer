/**
 * Light Explorer — shared data contracts.
 * Historical claims live here (data-driven), never buried in JSX.
 * Every historical fact points at the source registry (sources.ts).
 */

export interface Source {
  id: string
  organization: string
  title: string
  url: string
  notes: string
}

export type EraStatus = 'available' | 'coming-soon' | 'roadmap'

const EARLY_WORKSHOPS = [
  'davy-1802', 'davy-1808', 'lindsay-1835', 'delarue-1840', 'demoleyns-1841',
  'geissler-1850s', 'swan-1878', 'copper-leads-1879', 'cotton-thread-1879',
] as const
export type EarlyWorkshopId = typeof EARLY_WORKSHOPS[number]
const earlyWorkshopIds = new Set<string>(EARLY_WORKSHOPS)
export function isEarlyWorkshop(id: string): id is EarlyWorkshopId { return earlyWorkshopIds.has(id) }

export interface LightEra {
  id: string
  year: number
  period: string
  title: string
  shortLabel: string
  bulbType: string
  status: EraStatus
  /** Short one-line summary shown under the era marker. */
  historicalSummary: string
  /** Silhouette key used by the gateway to draw the bulb visual. */
  visual:
    | EarlyWorkshopId
    | 'edison-1879'
    | 'tungsten'
    | 'langmuir'
    | 'incandescent-era'
    | 'fluorescent'
    | 'halogen'
    | 'hid'
    | 'cfl'
    | 'led'
  route: string | null
  sceneId: string | null
  sourceRefs: string[]
}

export type LampComponentId =
  | 'glass-envelope'
  | 'glass-tip'
  | 'glass-stem'
  | 'carbon-filament'
  | 'platinum-clamps'
  | 'platinum-wires'
  | 'copper-wires'
  | 'contact-plate-a'
  | 'contact-plate-b'
  | 'holder-interface'

export interface LampComponent {
  id: LampComponentId
  name: string
  historicalRole: string
  material: string
  description: string
  /** Extra fact surfaced in the inspector. */
  fact: string
  sources: string[]
  /** Vertical offset used by the exploded / disassemble view. */
  explodeOffset: number
}

export type DataFlag = 'historical' | 'simulated' | 'interpretation'

export interface HistoricalEvent {
  id: string
  date: string
  year: number
  title: string
  shortDescription: string
  /** Longer, crawlable-friendly text (also shown in the accessible layer). */
  detail: string
  flag: DataFlag
  sourceRefs: string[]
  /** Era ids referenced by this event for highlighting. */
  relatedComponents: LampComponentId[]
  /** Show the 31 Dec 1879 night demonstration scene state. */
  demonstration?: boolean
}

export interface BuildStep {
  index: number
  code: string
  title: string
  description: string
  flag: DataFlag
  sourceRefs: string[]
}

export interface SimulationNote {
  kind: 'historical' | 'simulated'
  text: string
}

export interface LampSimulationConfig {
  nominalVoltage: number
  coldResistance: number
  hotResistance: number
  heatingModel: string
  brightnessModel: string
  failureModel: string
  notes: SimulationNote[]
  sourceRefs: string[]
}

export interface ExperimentSEO {
  slug: string
  title: string
  description: string
  canonical: string
  h1: string
  ogImage: string
  ogImageAlt: string
  siteName: string
  keywords: string[]
  breadcrumb: { name: string; url: string }[]
  schemaTypes: string[]
  indexable: boolean
  publishedAt: string
  modifiedAt: string
}
