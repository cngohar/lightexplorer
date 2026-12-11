import { CONCEPTUAL_LINEAGE, DELARUE_REFS, DELARUE_SUMMARY } from './delarue-era'
import { SWAN_REFS, SWAN_SUMMARY } from './swan-era'
import { GEISSLER_REFS, GEISSLER_SUMMARY } from './geissler-era'
import { DEMOLEYNS_REFS, DEMOLEYNS_SUMMARY } from './demoleyns-era'
import { LINDSAY_SOURCES, LINDSAY_SUMMARY } from './lindsay-era'
import { ARC_SOURCES, ARC_SUMMARY } from './davy-arc-era'
import type { EraId } from '@/lib/store/types'
import type { LabMilestoneId } from '@/lib/lab-milestones'

export type TechBranchId = 'precursor' | 'incandescent' | 'discharge' | 'solid-state'

export type TechBuildState = 'built-era' | 'built-substep' | 'not-built'

export type TechNodeId =
  | 'davy-1802'
  | 'arc-1809'
  | 'lindsay-1835'
  | 'delarue-1840'
  | 'demoleyns-1841'
  | 'geissler-1850s'
  | 'swan-1878'
  | 'copper-leads-1879'
  | 'cotton-thread-1879'
  | 'edison-1879'
  | 'bamboo-1880'
  | 'screw-base-1881'
  | 'pearl-street-1882'
  | 'nernst-1897'
  | 'osmium-1898'
  | 'mercury-1901'
  | 'tantalum-1902'
  | 'gem-1904'
  | 'tungsten-1904'
  | 'round-1907'
  | 'drawn-wire-1910'
  | 'neon-1910'
  | 'steinmetz-1912'
  | 'dumet-1912'
  | 'langmuir-1913'
  | 'pacz-1917'
  | 'miura-1921'
  | 'tipless-1922'
  | 'inside-frost-1925'
  | 'ribbon-germer-1926'
  | 'lps-1932'
  | 'incandescent-1936'
  | 'fluorescent-1938'
  | 'alumina-1958'
  | 'halogen-1959'
  | 'hid-1962'
  | 'led-1962'
  | 'led-1969'
  | 're-phosphor-1974'
  | 'cfl-paths-1976'
  | 'cfl-1980'
  | 'econ-nova-1981'
  | 'led-1989'
  | 'led-1993'
  | 'spiral-cfl-1995'
  | 'led-1996'
  | 'hp-led-1998'
  | 'led-2000'

export type TechSchematicKey =
  | 'lindsay-wire'
  | 'carbon-arc'
  | 'vacuum-coil'
  | 'demoleyns-powder'
  | 'geissler'
  | 'swan-bulb'
  | 'copper-leads'
  | 'cotton-filament'
  | 'bamboo-filament'
  | 'screw-base'
  | 'power-grid'
  | 'nernst-glower'
  | 'osmium-filament'
  | 'tantalum-filament'
  | 'gem-filament'
  | 'mercury-tube'
  | 'sic-crystal'
  | 'drawn-die'
  | 'neon-tube'
  | 'halide-arc'
  | 'dumet-wire'
  | 'nonsag-coil'
  | 'miura-coil'
  | 'tipless-stem'
  | 'inside-frost'
  | 'ribbon-vapor'
  | 'lps-tube'
  | 'alumina-tube'
  | 'phosphor-powder'
  | 'cfl-paths'
  | 'cfl-electronic'
  | 'cfl-spiral'
  | 'diode-red'
  | 'diode-gan-early'
  | 'diode-sic'
  | 'diode-blue'
  | 'diode-white'
  | 'diode-hp'

export type TechIconKind =
  | { kind: 'era'; visual: EraId }
  | { kind: 'schematic'; schematic: TechSchematicKey }

export interface TechBranchMeta {
  id: TechBranchId
  label: string
  subtitle: string
  accentHex: string
}

export interface TechNode {
  id: TechNodeId
  eraId: EraId | null
  ledChapter?: number
  buildState: TechBuildState
  yearLabel: string
  shortLabel: string
  title: string
  branch: TechBranchId
  col: number
  row: number
  /** A side experiment can be researched without becoming a gate for later eras. */
  optionalResearch?: boolean
  prerequisites: TechNodeId[]
  prerequisiteLabels?: Partial<Record<TechNodeId, string>>
  researchAchievements?: string[]
  researchLabMilestones?: LabMilestoneId[]
  researchLedChapters?: number[]
  researchHint: string
  researchPreview?: { title: string; text: string }
  bottleneckSolved: string
  summary: string
  parallelNote?: string
  sourceRefs: string[]
  icon: TechIconKind
}

export interface TechGapMarker {
  id: string
  span: string
  afterCol: number
  note: string
}

export const TECH_BRANCHES: Record<TechBranchId, TechBranchMeta> = {
  precursor: {
    id: 'precursor',
    label: '1802–1878 Precursors',
    subtitle: 'Platinum Glow → Carbon Arc → Vacuum Trials → Swan',
    accentHex: '#7d623b',
  },
  incandescent: {
    id: 'incandescent',
    label: 'Thermal Incandescence',
    subtitle: 'Menlo Park → Tungsten → Gas-Fill → Coiled-Coil → Halogen',
    accentHex: '#b0761c',
  },
  discharge: {
    id: 'discharge',
    label: 'Gas & Arc Discharge',
    subtitle: 'Mercury Vapor → Fluorescent → HID → Compact Fluorescent',
    accentHex: '#3f6e8c',
  },
  'solid-state': {
    id: 'solid-state',
    label: 'Solid-State LED',
    subtitle: '1907 SiC → 1962 Red → 1993 Blue GaN → 1996 White → General Lighting',
    accentHex: '#1f7a9c',
  },
}

export const TECH_GAP_MARKERS: TechGapMarker[] = [
  { id: 'gap-1811-1834', span: '1811–1834', afterCol: 0.5, note: 'No major lamp invention recorded' },
  { id: 'gap-1836-1839', span: '1836–1839', afterCol: 1.32, note: 'No major lamp invention recorded' },
  { id: 'gap-1842-1849', span: '1842–1849', afterCol: 1.68, note: 'No major lamp invention recorded' },
  { id: 'gap-1870-1877', span: '1870–1877', afterCol: 2.35, note: 'Sprengel vacuum pump ramp-up; no new lamp' },
  { id: 'gap-1883-1896', span: '1883–1896', afterCol: 3.52, note: 'No major lamp-type invention recorded' },
  { id: 'gap-1908-1909', span: '1908–1909', afterCol: 5.45, note: 'Újpest paste scaling; no new principle' },
  { id: 'gap-1914-1916', span: '1914–1916', afterCol: 6.52, note: 'Mazda C scaling; no new lamp category' },
  { id: 'gap-1918-1920', span: '1918–1920', afterCol: 7.45, note: 'Post-war standardization; no new lamp type' },
  { id: 'gap-1923-1924', span: '1923–1924', afterCol: 8.32, note: 'Lab coiled-coil trials; no launch' },
  { id: 'gap-1933', span: '1933', afterCol: 8.68, note: 'Ribbon-machine factory rollout; no new chemistry' },
  { id: 'gap-1939-1953', span: '1939–1953', afterCol: 9.48, note: 'No new electric lamp category recorded' },
  { id: 'gap-1978-1979', span: '1978–1979', afterCol: 11.45, note: 'Pre-launch CFL trials; no market rollout' },
  { id: 'gap-1990-1992', span: '1990–1992', afterCol: 12.5, note: 'GaN MOCVD R&D; no consumer lamp launch' },
  { id: 'gap-2001-2007', span: '2001–2007', afterCol: 14.52, note: 'CFL promotion & incremental LED gains' },
]

export const TECH_NODES: TechNode[] = [
  // ── Era 0 · Pre-1879 Precursors ──────────────────────────────────────────────
  {
    id: 'davy-1802',
    eraId: 'davy-1802',
    buildState: 'built-era',
    yearLabel: '1802',
    shortLabel: 'Davy Platinum',
    title: 'Davy Platinum-Strip Incandescence',
    branch: 'precursor',
    col: 0,
    row: 0.9,
    prerequisites: [],
    researchAchievements: ['davy-platinum-fusion'],
    researchLabMilestones: ['davy-platinum-fusion'],
    researchHint: 'Enter No. 21, fill and link the four troughs, then place a platinum slip between the posts. Fasten both clamps and close the contact until the slip fuses.',
    bottleneckSolved: 'Galvanic current heats a thin metal strip to visible incandescence.',
    summary: 'Davy reported white heat and fusion in thin platinum slips, and a white contact spark from charcoal. The Royal Institution theatre report describes four wooden boxes with 200 plate pairs.',
    sourceRefs: ['davy-battery-1802', 'davy-specimens-1802', 'rumford-theatre', 'davy-petrov-arcs'],
    icon: { kind: 'era', visual: 'davy-1802' },
  },
  {
    id: 'arc-1809',
    eraId: 'davy-1808',
    buildState: 'built-era',
    yearLabel: '1808–10',
    shortLabel: 'Carbon Arc',
    title: 'Davy Carbon-Arc Demonstration',
    branch: 'precursor',
    col: 0,
    row: 2.1,
    prerequisites: ['davy-1802'],
    optionalResearch: true,
    researchAchievements: ['davy-carbon-arc-1808'],
    researchLabMilestones: ['davy-carbon-arc'],
    researchHint: 'Charge and link the four basement banks. At the lecture bench, touch the charcoal points and sustain a four-inch arc in open air.',
    bottleneckSolved: 'Intense continuous electric arc across two charcoal rods.',
    summary: ARC_SUMMARY,
    sourceRefs: ARC_SOURCES,
    icon: { kind: 'era', visual: 'davy-1808' },
  },
  {
    id: 'lindsay-1835',
    eraId: 'lindsay-1835',
    buildState: 'built-era',
    yearLabel: '1835',
    shortLabel: 'Lindsay Demo',
    title: 'Lindsay Constant Electric Light',
    branch: 'precursor',
    col: 1,
    row: 0.45,
    prerequisites: ['davy-1802'],
    optionalResearch: true,
    researchAchievements: ['lindsay-reading-1835'],
    researchLabMilestones: ['lindsay-reading-test'],
    researchHint: 'Enter Thistle Hall from Union Street. Link the model battery, fit a burner and sustain a readable page at 18 inches on the rail.',
    bottleneckSolved: 'Documented · A small electric model lit a book at reading distance.',
    summary: LINDSAY_SUMMARY,
    sourceRefs: LINDSAY_SOURCES,
    icon: { kind: 'era', visual: 'lindsay-1835' },
  },
  {
    id: 'delarue-1840',
    eraId: 'delarue-1840',
    buildState: 'built-era',
    yearLabel: '1840',
    shortLabel: 'De la Rue Coil',
    title: 'The De la Rue Platinum-Coil Legend',
    branch: 'precursor',
    col: 1,
    row: 1.25,
    prerequisites: ['lindsay-1835'],
    optionalResearch: true,
    researchAchievements: ['delarue-steady-glow'],
    researchLabMilestones: ['delarue-steady-glow'],
    researchPreview: { title: 'From Dundee to Bunhill Row', text: DELARUE_SUMMARY },
    researchHint: 'At the Bunhill Row benches, hold a simulated platinum glow at or above 1800 K for ten seconds.',
    bottleneckSolved: 'Simulated · Compare heat loss from straight and coiled platinum.',
    summary: DELARUE_SUMMARY,
    sourceRefs: DELARUE_REFS,
    icon: { kind: 'era', visual: 'delarue-1840' },
  },
  {
    id: 'demoleyns-1841',
    eraId: 'demoleyns-1841',
    buildState: 'built-era',
    yearLabel: '1841',
    shortLabel: '1st Lamp Patent',
    title: 'De Moleyns Incandescent Patent',
    branch: 'precursor',
    col: 1,
    row: 2.05,
    prerequisites: ['delarue-1840'],
    prerequisiteLabels: { 'delarue-1840': 'Conceptual lineage' },
    parallelNote: CONCEPTUAL_LINEAGE,
    optionalResearch: true,
    researchAchievements: ['demoleyns-patent-glow'],
    researchLabMilestones: ['demoleyns-patent-glow'],
    researchHint: 'In Cheltenham, sustain the charcoal bridge at 1800 K for ten seconds.',
    bottleneckSolved: 'Documented (secondary) · An exhausted globe sheltered an incandescent carbon bridge.',
    summary: DEMOLEYNS_SUMMARY,
    sourceRefs: DEMOLEYNS_REFS,
    icon: { kind: 'schematic', schematic: 'demoleyns-powder' },
  },
  {
    id: 'geissler-1850s',
    eraId: 'geissler-1850s',
    buildState: 'built-era',
    optionalResearch: true,
    researchAchievements: ['geissler-discharge-1858'],
    researchLabMilestones: ['geissler-discharge-1858'],
    yearLabel: '1850s–60s',
    shortLabel: 'Geissler Tube',
    title: 'Geissler Low-Pressure Discharge Tubes',
    branch: 'discharge',
    col: 1,
    row: 2.95,
    prerequisites: ['arc-1809'],
    researchHint: 'In Bonn, sustain a striated glow below one Torr, record two capillary spectra and log a magnetic deflection.',
    bottleneckSolved: 'Documented (primary) · A sealed rarefied gas could sustain a glow under induction-coil excitation.',
    summary: GEISSLER_SUMMARY,
    sourceRefs: GEISSLER_REFS,
    icon: { kind: 'schematic', schematic: 'geissler' },
  },
  {
    id: 'swan-1878',
    eraId: 'swan-1878',
    buildState: 'built-era',
    optionalResearch: true,
    researchAchievements: ['swan-carbon-1878'],
    researchLabMilestones: ['swan-carbon-1878'],
    yearLabel: '1878–79',
    shortLabel: 'Swan Carbon',
    title: 'Joseph Swan Carbon-Filament Lamp',
    branch: 'precursor',
    col: 2,
    row: 0.7,
    prerequisites: ['demoleyns-1841'],
    researchHint: 'Post burners from Underhill to Rock Ferry. Sustain the carbon rod at the Lit & Phil, then light the hall with parchmentised thread.',
    bottleneckSolved: 'Documented (secondary) · Heating the carbon during evacuation drove occluded gas out before the globe was sealed.',
    summary: SWAN_SUMMARY,
    sourceRefs: SWAN_REFS,
    icon: { kind: 'schematic', schematic: 'swan-bulb' },
  },

  // ── Era 1 · Menlo Park & Early System ────────────────────────────────────────
  {
    id: 'copper-leads-1879',
    eraId: 'edison-1879',
    buildState: 'built-substep',
    yearLabel: '1879',
    shortLabel: 'Copper Leads',
    title: 'Copper Test Leads & Thermal Regulator',
    branch: 'incandescent',
    col: 2,
    row: 1.65,
    prerequisites: ['swan-1878'],
    researchLabMilestones: ['copper-leads-1879'],
    researchAchievements: ['shift-1879'],
    researchHint: 'In Menlo Park, cut and loop the copper test leads at the Parts & Tools bench.',
    bottleneckSolved: 'Reliable test circuit binding posts & thermal shunt trials (US 214,636).',
    summary:
      'Early Menlo Park work paired looped copper binding-post leads with platinum-iridium spiral and thermal shunt regulators (US 214,636, 22 Apr 1879).',
    sourceRefs: ['pope-1872-binding-posts', 'us-214636', 'rutgers-platinum-spiral-paper'],
    icon: { kind: 'schematic', schematic: 'copper-leads' },
  },
  {
    id: 'cotton-thread-1879',
    eraId: 'edison-1879',
    buildState: 'built-substep',
    yearLabel: 'Oct 1879',
    shortLabel: 'Cotton Thread',
    title: 'Carbonized Cotton-Thread Lamp',
    branch: 'incandescent',
    col: 2,
    row: 2.55,
    prerequisites: ['copper-leads-1879'],
    researchLabMilestones: ['cotton-thread-1879'],
    researchAchievements: ['shift-1879'],
    researchHint: 'Complete Chapter 5 (22 Oct 1879 straight carbonized thread) in Menlo Park.',
    bottleneckSolved: 'High-resistance carbon filament tested at 113 Ω on 18 cells (~13.5 h).',
    summary:
      'On 22 Oct 1879, Charles Batchelor recorded a straight carbonized cotton thread in vacuum glowing for ~13.5 hours before overheating—proving high-resistance carbon.',
    sourceRefs: ['rutgers-carbon-filament', 'rutgers-batchelor-1831'],
    icon: { kind: 'schematic', schematic: 'cotton-filament' },
  },
  {
    id: 'edison-1879',
    eraId: 'edison-1879',
    buildState: 'built-era',
    yearLabel: 'Dec 1879',
    shortLabel: 'Menlo Park',
    title: 'Edison Carbon-Filament Lamp',
    branch: 'incandescent',
    col: 3,
    row: 1.25,
    prerequisites: ['swan-1878', 'cotton-thread-1879'],
    researchAchievements: ['shift-1879'],
    researchHint: 'Complete the December Menlo Park demonstration lamp build and test.',
    bottleneckSolved: 'Bristol-board horseshoe carbon filament + Sprengel vacuum seal.',
    summary:
      'Edison’s 31 Dec 1879 Menlo Park demonstration lit ~70 carbon-horseshoe lamps; US 223,898 (filed 4 Nov 1879, granted 27 Jan 1880) covered carbonized cotton, linen, wood, and paper filaments.',
    sourceRefs: ['si-nmah-995925', 'rutgers-demo', 'nps-handbook'],
    icon: { kind: 'era', visual: 'edison-1879' },
  },
  {
    id: 'bamboo-1880',
    eraId: 'edison-1879',
    buildState: 'built-substep',
    yearLabel: '1880',
    shortLabel: 'Bamboo Carbon',
    title: 'Carbonized Bamboo Filament',
    branch: 'incandescent',
    col: 3,
    row: 2.15,
    prerequisites: ['edison-1879'],
    researchLabMilestones: ['bamboo-1880'],
    researchHint: 'Run a Bamboo candidate trial in Menlo Park’s Filament Trials bench.',
    bottleneckSolved: 'Fibrous bamboo gave far longer operating life (US 251,540).',
    summary:
      'First tried in July 1880 and patented separately under US 251,540 (filed 6 Aug 1880, granted 27 Dec 1881), carbonized bamboo became Edison’s workhorse commercial filament.',
    sourceRefs: ['patent-us251540a', 'rutgers-carbon-filament'],
    icon: { kind: 'schematic', schematic: 'bamboo-filament' },
  },
  {
    id: 'screw-base-1881',
    eraId: 'edison-1879',
    buildState: 'not-built',
    yearLabel: '1880–81',
    shortLabel: 'Screw Base',
    title: 'Edison Threaded Screw Base',
    branch: 'incandescent',
    col: 3,
    row: 2.98,
    prerequisites: ['edison-1879'],
    researchHint: 'Displayed for inspection in Lamp Base Comparison; standalone assembly not yet built.',
    bottleneckSolved: 'Standardized mechanical & electrical socket interface.',
    summary:
      'Introduced in 1880 and refined in 1881, the threaded screw base replaced early flat neck contact plates and became the enduring global lamp socket standard.',
    sourceRefs: ['si-screw-1881', 'si-nmah-995925'],
    icon: { kind: 'schematic', schematic: 'screw-base' },
  },

  // ── Era 2 · Grid, Refractory Metals & Early Discharge (1882–1921) ───────────
  {
    id: 'pearl-street-1882',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1882',
    shortLabel: 'Pearl St. Grid',
    title: 'Pearl Street Central Power System',
    branch: 'incandescent',
    col: 4,
    row: 1.0,
    prerequisites: ['edison-1879', 'screw-base-1881'],
    researchHint: 'Future system-grid simulation — not yet built in a 3D lab.',
    bottleneckSolved: 'Central generation, distribution feeders, wiring, and customer metering.',
    summary:
      'Opened in New York in 1882, Pearl Street turned individual bulbs into a reliable urban electrical lighting utility.',
    sourceRefs: ['doe-history'],
    icon: { kind: 'schematic', schematic: 'power-grid' },
  },
  {
    id: 'nernst-1897',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1897',
    shortLabel: 'Nernst Lamp',
    title: 'Nernst Ceramic Oxide Glower',
    branch: 'incandescent',
    col: 4,
    row: 0.2,
    prerequisites: ['pearl-street-1882'],
    researchHint: 'Future ceramic-glower lab — not yet built.',
    bottleneckSolved: 'Rare-earth oxide rod burned brightly in open air without a vacuum bulb.',
    summary:
      'Walther Nernst patented a ceramic rare-earth oxide rod in 1897 that emitted crisp white light in open air once warmed by a small external preheater.',
    sourceRefs: ['hist-nernst-1897'],
    icon: { kind: 'schematic', schematic: 'nernst-glower' },
  },
  {
    id: 'osmium-1898',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1898–1902',
    shortLabel: 'Osmium Lamp',
    title: 'Welsbach Osmium Metal Filament',
    branch: 'incandescent',
    col: 4,
    row: 1.8,
    prerequisites: ['bamboo-1880'],
    researchHint: 'Future refractory-metal exhibit — not yet built in 3D.',
    bottleneckSolved: 'First commercial metal filament beating carbon’s operating temperature.',
    summary:
      'Carl Auer von Welsbach patented osmium filaments in 1898–99 and sold the Auer-Oslicht commercially in 1902, proving metals could outperform carbon despite osmium’s rarity.',
    sourceRefs: ['hist-welsbach-osmium-1898', 'ujpest-works-1900'],
    icon: { kind: 'schematic', schematic: 'osmium-filament' },
  },
  {
    id: 'mercury-1901',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1901',
    shortLabel: 'Mercury Vapor',
    title: 'Cooper Hewitt Mercury-Vapor Lamp',
    branch: 'discharge',
    col: 4,
    row: 2.6,
    prerequisites: ['geissler-1850s', 'pearl-street-1882'],
    researchHint: 'Future early-discharge lab — not yet built.',
    bottleneckSolved: 'Early commercial mercury-arc lamp for factories & studios (US 682,692).',
    summary:
      'Patented in 1901 (US 682,692), Peter Cooper Hewitt’s mercury-vapor lamp delivered high-efficiency blue-green industrial light alongside Daniel McFarlan Moore’s contemporary Moore tubes.',
    sourceRefs: ['patent-us682692a', 'doe-history'],
    icon: { kind: 'schematic', schematic: 'mercury-tube' },
  },
  {
    id: 'round-1907',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1907',
    shortLabel: 'SiC Glow (1907)',
    title: 'H. J. Round Electroluminescence',
    branch: 'solid-state',
    col: 4,
    row: 3.4,
    prerequisites: ['pearl-street-1882'],
    researchHint: 'Precursor context in LED Records — no standalone 1907 3D lab.',
    bottleneckSolved: 'First observed cold solid-state light emission from a crystal.',
    summary:
      'H. J. Round reported faint yellow/blue light from a silicon-carbide crystal in 1907—a pure scientific precursor decades before practical LEDs.',
    sourceRefs: ['nobel-round-1907'],
    icon: { kind: 'schematic', schematic: 'sic-crystal' },
  },
  {
    id: 'gem-1904',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1904–07',
    shortLabel: 'GE GEM Lamp',
    title: 'GE Metallized Carbon (GEM) Filament',
    branch: 'incandescent',
    col: 5,
    row: 0.65,
    prerequisites: ['bamboo-1880'],
    researchHint: 'Future carbon-metallization exhibit — not yet built.',
    bottleneckSolved: 'Furnace-graphitized carbon gave ~25% higher efficiency than plain carbon.',
    summary:
      'Willis R. Whitney developed GE’s GEM filament in 1904 (~1905–07 commercial rollout), bridging carbon lamps and the metal-filament wave.',
    sourceRefs: ['hist-gem-1904'],
    icon: { kind: 'schematic', schematic: 'gem-filament' },
  },
  {
    id: 'tantalum-1902',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1902–05',
    shortLabel: 'Tantalum Lamp',
    title: 'Bolton Drawn Tantalum Filament',
    branch: 'incandescent',
    col: 5,
    row: 1.48,
    prerequisites: ['osmium-1898'],
    researchHint: 'Future Siemens tantalum exhibit — not yet built.',
    bottleneckSolved: 'Ductile drawn tantalum doubled carbon efficiency (~5–6 lm/W).',
    summary:
      'Invented by Werner von Bolton in 1902 and commercialized in 1905, rugged drawn tantalum wire dominated until tungsten took over.',
    sourceRefs: ['hist-tantalum-1902'],
    icon: { kind: 'schematic', schematic: 'tantalum-filament' },
  },
  {
    id: 'tungsten-1904',
    eraId: 'tungsten',
    buildState: 'built-era',
    yearLabel: '1904–05',
    shortLabel: 'Tungsten',
    title: 'Just & Hanaman Tungsten Lamp',
    branch: 'incandescent',
    col: 5,
    row: 2.28,
    prerequisites: ['edison-1879', 'osmium-1898'],
    researchAchievements: ['sinter-won', 'drawn-wire', 'tour-1904'],
    researchHint: 'Fire a pastille rod or inspect drawn-wire progress in the 1904 Budapest lab.',
    bottleneckSolved: 'Extruded & sintered tungsten paste pushed filament temperature higher.',
    summary:
      'Just and Hanaman deposited tungsten on carbon (1904) and extruded sintered tungsten paste (1905), establishing tungsten despite early brittleness.',
    sourceRefs: ['patent-us1018502a', 'lamptech-tungsram-history', 'si-nmah-751122'],
    icon: { kind: 'era', visual: 'tungsten' },
  },
  {
    id: 'drawn-wire-1910',
    eraId: 'tungsten',
    buildState: 'built-substep',
    yearLabel: '1910',
    shortLabel: 'Drawn Wire',
    title: 'Coolidge Ductile Drawn Tungsten',
    branch: 'incandescent',
    col: 6,
    row: 0.9,
    prerequisites: ['tungsten-1904'],
    researchLabMilestones: ['drawn-wire-1910'],
    researchAchievements: ['drawn-wire', 'gas-recipe-win'],
    researchHint: 'Complete the 1910 Ductile Drawn-Wire station in the 1904 workshop.',
    bottleneckSolved: 'Swaged & diamond-die hot drawing turned brittle tungsten into tough wire.',
    summary:
      'William Coolidge’s GE process (~1910) made tungsten ductile enough to wind into rugged, shock-resistant helical filaments.',
    sourceRefs: ['si-coolidge-bio', 'si-nmah-704238'],
    icon: { kind: 'schematic', schematic: 'drawn-die' },
  },
  {
    id: 'langmuir-1913',
    eraId: 'langmuir',
    buildState: 'built-era',
    yearLabel: '1913',
    shortLabel: 'Gas-Filled',
    title: 'Langmuir Gas-Filled Lamp (Mazda C)',
    branch: 'incandescent',
    col: 6,
    row: 1.75,
    prerequisites: ['tungsten-1904', 'drawn-wire-1910'],
    researchAchievements: ['gas-recipe-win', 'coil-wound', 'tour-1913'],
    researchHint: 'Run the 100-hour nitrogen burn or wind a coil in the 1913 Schenectady lab.',
    bottleneckSolved: 'Inert nitrogen fill curbed evaporation; coiling cut convective heat loss.',
    summary:
      'Irving Langmuir filled bulbs with inert nitrogen and coiled drawn tungsten wire, enabling hotter, whiter, longer-lived Mazda C lamps.',
    sourceRefs: ['patent-us1180159a', 'patent-us1082933a', 'nobel-langmuir'],
    icon: { kind: 'era', visual: 'langmuir' },
  },
  {
    id: 'neon-1910',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1910',
    shortLabel: 'Claude Neon',
    title: 'Georges Claude Neon Discharge Tube',
    branch: 'discharge',
    col: 6,
    row: 2.6,
    prerequisites: ['mercury-1901'],
    researchHint: 'Future neon-tube workshop — not yet built.',
    bottleneckSolved: 'Purified noble gas + long-life electrodes for bright signage.',
    summary:
      'Demonstrated at the 1910 Paris Motor Show, Claude’s sealed neon/argon discharge tubes launched architectural and commercial signage lighting.',
    sourceRefs: ['hist-claude-neon-1910'],
    icon: { kind: 'schematic', schematic: 'neon-tube' },
  },
  {
    id: 'steinmetz-1912',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1912',
    shortLabel: 'Halide Arc',
    title: 'Steinmetz Halide-Mercury Experiment',
    branch: 'discharge',
    col: 6,
    row: 3.4,
    prerequisites: ['mercury-1901'],
    researchHint: 'Historical milestone in HID Records — not yet built as a standalone lab.',
    bottleneckSolved: 'Added metal-halide salts to broaden mercury arc color.',
    summary:
      'Charles Proteus Steinmetz patented a mercury lamp with halide salts in 1912; arc instability held back commercial use until the 1960s.',
    sourceRefs: ['si-steinmetz'],
    icon: { kind: 'schematic', schematic: 'halide-arc' },
  },
  {
    id: 'dumet-1912',
    eraId: 'incandescent-era',
    buildState: 'built-substep',
    yearLabel: '1912–15',
    shortLabel: 'Dumet Seal',
    title: 'Dumet Composite Lead-In Wire',
    branch: 'incandescent',
    col: 7,
    row: 0.45,
    prerequisites: ['drawn-wire-1910'],
    researchLabMilestones: ['dumet-1912'],
    researchAchievements: ['shift-1936'],
    researchHint: 'Pinch-press Dumet lead wires at the stem bench in the 1936 Incandescent lab.',
    bottleneckSolved: 'Copper-clad Ni–Fe wire matched glass expansion, replacing costly platinum.',
    summary:
      'Developed by Colin G. Fink around 1912 (US 1,498,908, filed 1915, granted 1924) alongside Byron Eldred’s low-expansion wire (US 1,140,136, 1915).',
    sourceRefs: ['patent-us1498908a', 'patent-us1140136a'],
    icon: { kind: 'schematic', schematic: 'dumet-wire' },
  },
  {
    id: 'pacz-1917',
    eraId: 'incandescent-era',
    buildState: 'built-substep',
    yearLabel: '1917',
    shortLabel: 'Non-Sag Wire',
    title: 'Pacz Non-Sag Doped Tungsten',
    branch: 'incandescent',
    col: 7,
    row: 1.25,
    prerequisites: ['langmuir-1913'],
    researchLabMilestones: ['pacz-1917'],
    researchAchievements: ['shift-1936'],
    researchHint: 'Wind Pacz doped non-sag tungsten at the mandrel bench in the 1936 lab.',
    bottleneckSolved: 'K–Si–Al doping prevented coiled tungsten filaments from sagging.',
    summary:
      'Aladár Pacz filed US 1,410,499 on 20 Feb 1917 (granted 21 Mar 1922) for refractory-doped tungsten that held tight helical geometry at incandescent heat.',
    sourceRefs: ['patent-us1410499a'],
    icon: { kind: 'schematic', schematic: 'nonsag-coil' },
  },
  {
    id: 'tipless-1922',
    eraId: 'incandescent-era',
    buildState: 'built-substep',
    yearLabel: '1922',
    shortLabel: 'Tipless Stem',
    title: 'Mitchell & White Tipless Bulb',
    branch: 'incandescent',
    col: 7,
    row: 2.05,
    prerequisites: ['langmuir-1913'],
    researchLabMilestones: ['tipless-1922'],
    researchAchievements: ['shift-1936'],
    researchHint: 'Pinch-press the tipless stem in the 1936 Incandescent lab.',
    bottleneckSolved: 'Internal stem exhaust tube eliminated fragile top-tip glass seals.',
    summary:
      'Loris E. Mitchell and Arthur J. White patented internal stem exhaustion (US 1,423,956, granted 25 Jul 1922) at Nela Park.',
    sourceRefs: ['patent-us1423956a'],
    icon: { kind: 'schematic', schematic: 'tipless-stem' },
  },
  {
    id: 'inside-frost-1925',
    eraId: 'incandescent-era',
    buildState: 'built-substep',
    yearLabel: '1925',
    shortLabel: 'Inside Frost',
    title: 'Pipkin Inside-Frosted Bulb',
    branch: 'incandescent',
    col: 7,
    row: 2.85,
    prerequisites: ['tipless-1922'],
    researchLabMilestones: ['inside-frost-1925'],
    researchAchievements: ['shift-1936'],
    researchHint: 'Apply the Pipkin two-stage inside frost in the 1936 Incandescent lab.',
    bottleneckSolved: 'Two-step internal acid wash diffused glare while preserving bulb strength.',
    summary:
      'Marvin Pipkin invented and filed inside frosting on 29 Jun 1925 (US 1,687,510, granted 1928) to soften harsh filament glare.',
    sourceRefs: ['patent-us1687510a'],
    icon: { kind: 'schematic', schematic: 'inside-frost' },
  },

  // ── Era 3 · Mature Incandescent & Fluorescent (1921–1961) ────────────────────
  {
    id: 'miura-1921',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1921',
    shortLabel: 'Miura Coiled-Coil',
    title: 'Miura Early Coiled-Coil Filament',
    branch: 'incandescent',
    col: 8,
    row: 0.45,
    prerequisites: ['pacz-1917'],
    researchHint: 'Future Japanese coiled-coil prototype exhibit — not yet built.',
    bottleneckSolved: 'First demonstration of winding a primary helix into a secondary helix.',
    summary:
      'Junichi Miura created the first coiled-coil tungsten filament at Hakunetsusha (Toshiba predecessor) in 1921 before commercial coiled-coil lines scaled in the 1930s.',
    sourceRefs: ['hist-miura-1921'],
    icon: { kind: 'schematic', schematic: 'miura-coil' },
  },
  {
    id: 'incandescent-1936',
    eraId: 'incandescent-era',
    buildState: 'built-era',
    yearLabel: '1934–37',
    shortLabel: 'Coiled-Coil',
    title: 'Commercial Coiled-Coil Incandescent',
    branch: 'incandescent',
    col: 8,
    row: 1.35,
    prerequisites: ['langmuir-1913', 'pacz-1917', 'inside-frost-1925'],
    researchAchievements: ['shift-1936', 'photometry-1936'],
    researchHint: 'Complete the coiled-coil build or coil comparison in the 1936 Works.',
    bottleneckSolved: 'Double helix + argon-rich fill cut gas conduction loss.',
    summary:
      'Launched in Europe (1934) and rolled out in 50/60/100 W U.S. lamps (1936–37), double-coiled tungsten with inside frosting set the classic household bulb form.',
    sourceRefs: ['patent-us2034540a', 'patent-us2067746a', 'philips-1941-efficacy'],
    icon: { kind: 'era', visual: 'incandescent-era' },
  },
  {
    id: 'ribbon-germer-1926',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1926',
    shortLabel: 'Ribbon & Germer',
    title: 'Corning Ribbon Machine & Germer Discharge',
    branch: 'discharge',
    col: 8,
    row: 2.35,
    prerequisites: ['neon-1910', 'inside-frost-1925'],
    researchHint: 'Future mass-glassblowing & UV-discharge exhibit — not yet built.',
    bottleneckSolved: 'High-speed bulb blowing (Corning) & early UV-to-phosphor discharge patent (Germer).',
    summary:
      'In 1926, Corning perfected high-speed ribbon bulb blowing while Edmund Germer filed foundational high-pressure UV discharge work pointing toward fluorescent tubes.',
    sourceRefs: ['asme-ribbon-machine', 'cmog-pitney-glass'],
    icon: { kind: 'schematic', schematic: 'ribbon-vapor' },
  },
  {
    id: 'lps-1932',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1932',
    shortLabel: 'Low-Press. Na',
    title: 'Philips Low-Pressure Sodium (LPS)',
    branch: 'discharge',
    col: 8,
    row: 3.25,
    prerequisites: ['mercury-1901', 'ribbon-germer-1926'],
    researchHint: 'Future roadway sodium-discharge workshop — not yet built.',
    bottleneckSolved: 'Sodium-resistant glass for ultra-efficient monochromatic yellow streetlamps.',
    summary:
      'Commercialized by Philips in 1932, low-pressure sodium vapor achieved remarkable luminous efficacy at 589 nm monochromatic yellow for highways.',
    sourceRefs: ['hist-lps-1932'],
    icon: { kind: 'schematic', schematic: 'lps-tube' },
  },
  {
    id: 'halogen-1959',
    eraId: 'halogen',
    buildState: 'built-era',
    yearLabel: '1959',
    shortLabel: 'Halogen',
    title: 'GE Quartzline Tungsten-Halogen',
    branch: 'incandescent',
    col: 9,
    row: 0.8,
    prerequisites: ['incandescent-1936'],
    researchAchievements: ['shift-1959', 'comparison-1959'],
    researchHint: 'Build the 500T3Q/CL lamp or compare argon vs. iodine in the 1959 lab.',
    bottleneckSolved: 'Regenerative iodine cycle kept hot fused-quartz walls clear of tungsten.',
    summary:
      'Introduced in 1959, GE’s Quartzline trapped trace iodine inside compact quartz tubing so evaporated tungsten redeposited on the filament instead of blackening glass.',
    sourceRefs: ['si-halogen-timeline', 'patent-us2883571a', 'ge-1960-quartzline'],
    icon: { kind: 'era', visual: 'halogen' },
  },
  {
    id: 'fluorescent-1938',
    eraId: 'fluorescent',
    buildState: 'built-era',
    yearLabel: '1938',
    shortLabel: 'Fluorescent',
    title: 'Commercial Fluorescent Tube',
    branch: 'discharge',
    col: 9,
    row: 1.85,
    prerequisites: ['langmuir-1913', 'ribbon-germer-1926'],
    researchAchievements: ['shift-1938', 'photometry-1938'],
    researchHint: 'Coat, assemble, and strike a fluorescent tube in the 1938 Nela Park lab.',
    bottleneckSolved: 'Inner phosphor converted mercury UV arc emission into cool visible light.',
    summary:
      'Launched commercially by GE in 1938, low-pressure mercury discharge + internal phosphors bypassed incandescent heat waste for offices and factories.',
    sourceRefs: ['inman-1938-fluorescent', 'aiee-1938-fluorescent', 'patent-us2259040a'],
    icon: { kind: 'era', visual: 'fluorescent' },
  },
  {
    id: 'alumina-1958',
    eraId: 'hid',
    buildState: 'built-substep',
    yearLabel: '1954–58',
    shortLabel: 'Lucalox Alumina',
    title: 'Translucent Polycrystalline Alumina',
    branch: 'discharge',
    col: 9,
    row: 2.85,
    prerequisites: ['fluorescent-1938'],
    researchLabMilestones: ['alumina-1958'],
    researchAchievements: ['shift-1962'],
    researchHint: 'Fire a translucent alumina ceramic sample in the 1962 HID research annex.',
    bottleneckSolved: 'Sintered alumina withstood ~1,280 °C corrosive sodium vapor (US 3,026,210).',
    summary:
      'Joseph Burke and Robert Coble developed magnesia-doped sintered translucent alumina (1954–58), making high-pressure sodium arc tubes physically possible.',
    sourceRefs: ['ge-burke-memorial', 'patent-us3026210a'],
    icon: { kind: 'schematic', schematic: 'alumina-tube' },
  },

  // ── Era 4 · HID, CFL & Solid-State Birth (1962–1992) ─────────────────────────
  {
    id: 'hid-1962',
    eraId: 'hid',
    buildState: 'built-era',
    yearLabel: '1962–66',
    shortLabel: 'HID Arc',
    title: 'High-Intensity Discharge (HID)',
    branch: 'discharge',
    col: 10,
    row: 1.25,
    prerequisites: ['fluorescent-1938', 'alumina-1958', 'steinmetz-1912'],
    researchAchievements: ['shift-1962', 'tour-1962'],
    researchHint: 'Assemble and test a Multi-Vapor or Lucalox arc lamp in the 1962 Nela Park lab.',
    bottleneckSolved: 'Quartz metal-halide & ceramic HPS achieved >100 lm/W class high-bay/street light.',
    summary:
      'GE announced Multi-Vapor metal halide (1962; 1964 World’s Fair) and Lucalox HPS (1962 announcement; 1963 Schmidt patent; 1965 catalog / 1966 commercial release).',
    parallelNote:
      'Parallel in 1962: In the same year GE announced HID arc lamps, Nick Holonyak Jr. demonstrated the first visible red GaAsP LED—a tiny indicator, not room lighting.',
    sourceRefs: ['si-hid-timeline', 'ies-hps-1965', 'patent-us3234421a', 'patent-us3248590a'],
    icon: { kind: 'era', visual: 'hid' },
  },
  {
    id: 're-phosphor-1974',
    eraId: 'cfl',
    buildState: 'not-built',
    yearLabel: '1974–78',
    shortLabel: 'Tri-Phosphor',
    title: 'Rare-Earth Aluminate Phosphors',
    branch: 'discharge',
    col: 10,
    row: 2.25,
    prerequisites: ['fluorescent-1938'],
    researchHint: 'Documented in CFL Eindhoven records — standalone phosphor chemistry bench not yet built.',
    bottleneckSolved: 'Narrow-band phosphors survived intense UV flux in skinny folded tubes.',
    summary:
      'Philips Eindhoven researchers developed rare-earth aluminate phosphors (1974–78) capable of high CRI and maintenance inside narrow compact fluorescent tubes.',
    sourceRefs: ['philips-tech-review-1977', 'patent-gb1517883a', 'si-vrenken'],
    icon: { kind: 'schematic', schematic: 'phosphor-powder' },
  },
  {
    id: 'led-1962',
    eraId: 'led',
    ledChapter: 1,
    buildState: 'built-era',
    yearLabel: '1962',
    shortLabel: 'Red Indicator',
    title: 'GaAsP Visible Red LED',
    branch: 'solid-state',
    col: 10,
    row: 3.25,
    prerequisites: ['round-1907', 'fluorescent-1938'],
    researchLedChapters: [1],
    researchAchievements: ['campaign-2000'],
    researchHint: 'Inspect the 1962–1989 emitter exhibits in LED Campus Chapter 1.',
    bottleneckSolved: 'First practical visible semiconductor p-n junction emitter (indicators).',
    summary:
      'Nick Holonyak Jr. and S. F. Bevacqua reported visible red GaAsP light emission at GE in 1962—sparking digital displays and indicators alongside HID room lighting.',
    parallelNote:
      'Forked alongside 1962 HID: Solid-state lighting began as colored indicator diodes while HID and fluorescent lamps lit buildings.',
    sourceRefs: ['holonyak-bevacqua-1962', 'doe-history'],
    icon: { kind: 'schematic', schematic: 'diode-red' },
  },
  {
    id: 'cfl-paths-1976',
    eraId: 'cfl',
    buildState: 'built-substep',
    yearLabel: '1976–77',
    shortLabel: 'Spiral Prototype',
    title: 'SL1000 & Hammer Spiral Prototype',
    branch: 'discharge',
    col: 11,
    row: 1.25,
    prerequisites: ['re-phosphor-1974'],
    researchLabMilestones: ['cfl-paths-1976'],
    researchAchievements: ['shift-1980'],
    researchHint: 'Inspect the Compact Lamp Design Paths bench in the 1980 Terneuzen lab.',
    bottleneckSolved: 'Tested shrinking a fluorescent tube into an incandescent-sized envelope.',
    summary:
      'Jan Hasker built Eindhoven’s 1976 SL1000 while GE’s Edward Hammer built a spiral prototype (shelved then due to fragile glass-forming cost).',
    sourceRefs: ['lamptech-sl1000', 'si-nmah-751188'],
    icon: { kind: 'schematic', schematic: 'cfl-paths' },
  },
  {
    id: 'cfl-1980',
    eraId: 'cfl',
    buildState: 'built-era',
    yearLabel: '1980',
    shortLabel: 'CFL SL-18',
    title: 'Philips SL-18 Compact Fluorescent',
    branch: 'discharge',
    col: 11,
    row: 2.15,
    prerequisites: ['re-phosphor-1974', 'cfl-paths-1976'],
    researchAchievements: ['shift-1980', 'tour-1980'],
    researchHint: 'Assemble and fit-test the SL-18 at the 1980 Terneuzen works.',
    bottleneckSolved: 'Folded double-U tube + integral ballast fit ordinary household sockets.',
    summary:
      'Philips launched the 18 W SL-18 in March 1980 (900 lm prismatic, ~75% power savings vs 75 W incandescent) with an integral magnetic choke.',
    parallelNote:
      'Parallel in 1980: While CFLs entered home sockets, LEDs remained colored indicators and GaN blue diodes were still low-efficiency lab devices.',
    sourceRefs: ['philips-sl18-1980-uk', 'zeeland-philips-terneuzen'],
    icon: { kind: 'era', visual: 'cfl' },
  },
  {
    id: 'led-1969',
    eraId: 'led',
    ledChapter: 1,
    buildState: 'built-substep',
    yearLabel: '1969–73',
    shortLabel: 'Early GaN',
    title: 'Early GaN Blue/Violet Devices',
    branch: 'solid-state',
    col: 11,
    row: 3.25,
    prerequisites: ['led-1962'],
    researchLabMilestones: ['led-1969'],
    researchLedChapters: [1],
    researchHint: 'Inspect the 1971–73 GaN exhibit in LED Campus Chapter 1.',
    bottleneckSolved: 'Demonstrated blue/violet electroluminescence in GaN despite high defects.',
    summary:
      'RCA and Stanford researchers (Maruska, Pankove) produced blue GaN electroluminescence (1971) and Mg-doped blue/violet GaN MIS LEDs (produced 1972, published 1973).',
    sourceRefs: ['national-academies-ssl-ch3', 'sarnoff-gan-1972'],
    icon: { kind: 'schematic', schematic: 'diode-gan-early' },
  },
  {
    id: 'econ-nova-1981',
    eraId: 'cfl',
    buildState: 'not-built',
    yearLabel: '1981–85',
    shortLabel: 'Electronic CFL',
    title: 'Modular Econ-Nova & Electronic Ballasts',
    branch: 'discharge',
    col: 12,
    row: 1.75,
    prerequisites: ['cfl-1980'],
    researchHint: 'Compared in CFL records/tour — separate electronic-ballast assembly not yet built.',
    bottleneckSolved: 'High-frequency electronic ballasts eliminated magnetic hum, bulk & flicker.',
    summary:
      'Westinghouse’s modular Econ-Nova (1981 Smithsonian / 1983 Lamptech) and 1982–85 electronic CFLs (SL Electronic, Osram Dulux EL) cut weight and 100 Hz modulation.',
    sourceRefs: ['si-nmah-751318', 'lamptech-dulux-el'],
    icon: { kind: 'schematic', schematic: 'cfl-electronic' },
  },
  {
    id: 'led-1989',
    eraId: 'led',
    ledChapter: 1,
    buildState: 'built-substep',
    yearLabel: '1985–89',
    shortLabel: 'SiC Blue & MOCVD',
    title: 'Cree SiC Blue & Nitride Buffer Work',
    branch: 'solid-state',
    col: 12,
    row: 3.15,
    prerequisites: ['led-1969'],
    researchLabMilestones: ['led-1989'],
    researchLedChapters: [1],
    researchHint: 'Inspect the 1989 Cree SiC blue exhibit in LED Campus Chapter 1.',
    bottleneckSolved: 'Low-output commercial SiC blue indicator + Akasaki/Amano AlN buffer advances.',
    summary:
      'Cree sold a dim indirect-bandgap SiC blue indicator in 1989 while Akasaki & Amano solved GaN crystal quality (AlN buffer) and p-type GaN activation (1985–89).',
    sourceRefs: ['cree-history-1989', 'jst-akasaki-2016', 'nobel-akasaki-rmp-2015'],
    icon: { kind: 'schematic', schematic: 'diode-sic' },
  },

  // ── Era 5 · Blue/White Solid-State & General Lighting (1993–2013) ────────────
  {
    id: 'spiral-cfl-1995',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1994–95',
    shortLabel: 'Spiral CFL',
    title: 'Mass-Market Spiral CFL & Green Nitride',
    branch: 'discharge',
    col: 13,
    row: 1.75,
    prerequisites: ['econ-nova-1981'],
    researchHint: 'Mentioned in CFL/LED overlap records — separate 1995 spiral factory not yet built.',
    bottleneckSolved: 'Automated helical glass bending brought spiral CFLs to mass retail (~1995).',
    summary:
      'By 1994–95, Nichia added pure-green nitride LEDs for signals while glass-forming advances finally commercialized compact spiral CFLs.',
    sourceRefs: ['pnnl-cfl-america', 'nichia-history'],
    icon: { kind: 'schematic', schematic: 'cfl-spiral' },
  },
  {
    id: 'led-1993',
    eraId: 'led',
    ledChapter: 2,
    buildState: 'built-era',
    yearLabel: 'Nov 1993',
    shortLabel: 'Nitride Blue',
    title: 'Bright InGaN / GaN Blue LED',
    branch: 'solid-state',
    col: 13,
    row: 3.0,
    prerequisites: ['led-1989'],
    researchLedChapters: [2],
    researchAchievements: ['campaign-2000'],
    researchHint: 'Verify the 5 GaN layers and ignite the 1993 emitter in LED Chapter 2.',
    bottleneckSolved: 'High-luminance ~450 nm blue emission completed the primary RGB palette.',
    summary:
      'Announced by Nichia in November 1993 (building on Akasaki, Amano, and Nakamura’s Nobel-recognized GaN breakthroughs), bright blue LEDs unlocked solid-state white light.',
    sourceRefs: ['nichia-history', 'nobel-nakamura-bio', 'nobel-akasaki-rmp-2015'],
    icon: { kind: 'schematic', schematic: 'diode-blue' },
  },
  {
    id: 'led-1996',
    eraId: 'led',
    ledChapter: 3,
    buildState: 'built-era',
    yearLabel: '1996–97',
    shortLabel: 'White YAG',
    title: 'Phosphor-Converted White LED',
    branch: 'solid-state',
    col: 14,
    row: 2.65,
    prerequisites: ['led-1993'],
    researchLedChapters: [3],
    researchAchievements: ['campaign-2000'],
    researchHint: 'Compare blue-only, blue + YAG phosphor, and RGB mixing in LED Chapter 3.',
    bottleneckSolved: 'Yellow YAG phosphor down-converted blue light into single-chip white.',
    summary:
      'Nichia commercialized blue InGaN + yellow YAG phosphor in 1996 (paralleled by Fraunhofer IAF’s 1997 single-chip white LED), making solid-state white lamps practical.',
    sourceRefs: ['nichia-history', 'fraunhofer-iaf-1997', 'doe-led-basics'],
    icon: { kind: 'schematic', schematic: 'diode-white' },
  },
  {
    id: 'hp-led-1998',
    eraId: null,
    buildState: 'not-built',
    yearLabel: '1998–2002',
    shortLabel: 'Power LED',
    title: 'HP / Lumileds High-Power LED Architecture',
    branch: 'solid-state',
    col: 14,
    row: 3.45,
    prerequisites: ['led-1996'],
    researchHint: 'Future high-flux thermal-slug packaging station — not yet built.',
    bottleneckSolved: 'Thermal slug & high-flux packaging scaled LEDs from mcd indicators to lumens.',
    summary:
      'HP’s late-1990s high-flux optics work (Barracuda) spun into the 1999 Philips/Agilent Lumileds venture, introducing 1 W Luxeon power LEDs.',
    sourceRefs: ['hist-hp-lumileds-1998'],
    icon: { kind: 'schematic', schematic: 'diode-hp' },
  },
  {
    id: 'led-2000',
    eraId: 'led',
    ledChapter: 4,
    buildState: 'built-era',
    yearLabel: '2000–13',
    shortLabel: 'LED Lighting',
    title: 'LED General Lighting & L Prize',
    branch: 'solid-state',
    col: 15,
    row: 2.85,
    prerequisites: ['led-1996', 'hp-led-1998'],
    researchLedChapters: [4, 5, 6],
    researchAchievements: ['campaign-2000'],
    researchHint: 'Complete Packaging, L Prize Photometry, and Yard Testing (LED Chapters 4–6).',
    bottleneckSolved: 'Driver, thermal heat sink, optics & verified 25,000 h 60 W replacement.',
    summary:
      'From DOE’s 2000 SSL push to the 2011 L Prize award (910 lm, 9.7 W, CRI 93) and 2012 Philips retail lamp (940 lm, 10 W, 94 lm/W, CRI 92; 25,000 h test passed Apr 2013).',
    sourceRefs: ['doe-ssl-overview-2013', 'doe-lprize-jan2012-entry', 'doe-lprize-jan2012-prod', 'doe-lprize-july2013-update'],
    icon: { kind: 'era', visual: 'led' },
  },
]

export const TECH_NODE_MAP: Record<TechNodeId, TechNode> = Object.fromEntries(
  TECH_NODES.map((node) => [node.id, node]),
) as Record<TechNodeId, TechNode>

export const TECH_EDGES = TECH_NODES.flatMap((node) =>
  node.prerequisites.map((from) => ({ from, to: node.id, label: node.prerequisiteLabels?.[from] })),
)
