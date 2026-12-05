/**
 * 1904 Tungsten Era — historical data model for the Just–Hanaman
 * non-ductile tungsten filament lamp laboratory.
 *
 * Historical anchor: Alexander Just & Franjo Hanaman developed and
 * patented an early tungsten-filament incandescent lamp process in
 * 1904 (Budapest / Austro-Hungarian context). Hungarian patent
 * documentation associated with them was published on 13 December 1904.
 *
 * ACCURACY GUARDRAILS (era plan §17–§18, §22 — enforced in copy):
 *  · never "invented the modern light bulb" — an early tungsten-filament
 *    PROCESS was developed and patented;
 *  · no immediate mass production implied — manufacturing took years;
 *  · Coolidge's ductile drawn tungsten is a LATER milestone, never 1904;
 *  · no inert-gas filling, no coiled-coil geometry, no drawn wire;
 *  · several European inventors worked on tungsten around 1904 — no
 *    single-inventor narrative;
 *  · exact filament geometry / electrical ratings / room details are NOT
 *    invented — reconstructions are labeled.
 *
 * Every element carries an evidence class (§16):
 *  DOCUMENTED            — patent / museum / archive support
 *  STRONGLY INFERRED     — implied by the documented process
 *  VISUAL RECONSTRUCTION — appearance rebuilt, evidence unavailable
 */

import type { FilamentSpec } from '@/lib/explorer-physics'
import { NOMINAL_VOLTAGE } from '@/lib/explorer-physics'
import { CARBON_THREAD_SPEC, equilibriumHeat, brightnessAt, kelvinAt, powerAt, currentAt, resistanceAt, setActiveFilament } from '@/lib/explorer-physics'

// ── Physics spec (educational model) ────────────────────────

/**
 * SIMULATED — the 1904 non-ductile tungsten filament as an educational
 * model. No historical voltage/wattage specification is claimed (era plan
 * §11): the bench supply is a period-plausible ≈110 V DC source, and the
 * parameters are calibrated so the VISUAL physics story is right —
 * tungsten's low cold resistance (dramatic cold-start current surge),
 * strong positive temperature coefficient, hotter/whiter operation than
 * carbon at LESS power, and overload tolerance carbon never had.
 * Anchors follow the tungsten preview fitted in the 1879 Materials Lab
 * for cross-era consistency.
 */
export const TUNGSTEN_1904_SPEC: FilamentSpec = {
  rCold: 14,
  rHot: 195,
  operatingPower: 60.5,
  stressThreshold: 1.22,
  stressCap: 1.4,
  stressSeconds: 5.5,
  stressScale: 0.9,
  glowBias: 0.2,
  brightnessScale: 1.12,
  coldColor: [0.58, 0.6, 0.64],
  kelvinNominal: 2800,
  kelvinHot: 7400,
}

// ── Evidence system (§16) ───────────────────────────────────

export type EvidenceKind = 'documented' | 'strongly-inferred' | 'visual-reconstruction'

export const EVIDENCE_META: Record<EvidenceKind, { label: string; short: string; className: string; title: string }> = {
  documented: {
    label: 'Documented',
    short: 'DOC',
    className: 'border-[#7a8a4a] bg-[#eef0da] text-[#4a5a20]',
    title: 'Directly supported by a patent, museum, archive or institutional source.',
  },
  'strongly-inferred': {
    label: 'Strongly inferred',
    short: 'INFER',
    className: 'border-[#b08d57] bg-[#f7ecd4] text-[#7a5a20]',
    title: 'Equipment/structure inferred from the documented process.',
  },
  'visual-reconstruction': {
    label: 'Visual reconstruction',
    short: 'RECON',
    className: 'border-[#a89a8a] bg-[#efe9e0] text-[#6a5a48]',
    title: 'Appearance reconstructed because detailed surviving visual evidence is unavailable.',
  },
}

// ── Lamp components (§7, §8, §9) ────────────────────────────

export type TungstenComponentId =
  | 'tw-glass-envelope'
  | 'tw-glass-tip'
  | 'tw-glass-stem'
  | 'tw-tungsten-filament'
  | 'tw-filament-supports'
  | 'tw-lead-in-wires'
  | 'tw-contacts'
  | 'tw-base'

export interface TungstenComponentDef {
  id: TungstenComponentId
  name: string
  evidence: EvidenceKind
  /** One-line historical role (§9). */
  role: string
  /** Why this material/structure (§9 "Why tungsten?"). */
  why?: string
  /** The 1904-specific difficulty (§9 "1904 problem"). */
  problem?: string
  /** Later development — ALWAYS kept outside 1904 (§9, guardrail 3). */
  later?: string
  material: string
  description: string
  /** Extra fact surfaced in the inspector. */
  fact: string
  sources: string[]
  /** Vertical exploded offset (Disassemble). */
  explodeOffset: number
  /** How-made stage the part appears at. */
  presenceFromStep: number
  /** Local center within the lamp (origin = bottom of the neck). */
  localCenter: [number, number, number]
}

export const TUNGSTEN_COMPONENTS: TungstenComponentDef[] = [
  {
    id: 'tw-glass-envelope',
    name: 'Glass Envelope',
    evidence: 'documented',
    role: 'Isolates the hot filament from atmospheric oxygen and holds the evacuated environment.',
    why: 'Any filament that glows white-hot burns away in air within seconds — the envelope is what makes incandescence survivable.',
    problem:
      'The envelope had to stay sealed through the exhaust process: air was pumped out through a tip that was then fused shut, as with earlier carbon lamps.',
    material: 'Hand-blown lead glass (reconstruction)',
    description:
      'The c. 1908 Just specimen has straight sides, a tapered neck, and an exhaust tip. The model interprets that profile.',
    fact: 'The early non-ductile lamp in this display operates under vacuum.',
    sources: ['si-nmah-751122'],
    explodeOffset: 0.6,
    presenceFromStep: 6,
    localCenter: [0, 0.34, 0],
  },
  {
    id: 'tw-glass-tip',
    name: 'Exhaust Tip',
    evidence: 'documented',
    role: 'The glass channel through which the bulb was connected to the vacuum pump.',
    problem: 'After exhausting, the tip was heated and fused shut to seal the vacuum in permanently.',
    material: 'Glass',
    description:
      'The c. 1908 specimen has a tipped envelope. The tip marks where the last opening was fused shut.',
    fact: 'Finding and fusing this tip was the final glassblowing act of every lamp — a skilled, slow, hand operation.',
    sources: ['si-nmah-751122'],
    explodeOffset: 0.86,
    presenceFromStep: 7,
    localCenter: [0, 0.665, 0],
  },
  {
    id: 'tw-glass-stem',
    name: 'Glass Stem & Mount',
    evidence: 'strongly-inferred',
    role: 'Carries the lead-in wires into the bulb and anchors the filament support structure.',
    why: 'A rigid glass stem is what allows the fragile filament assembly to be held absolutely still inside the envelope.',
    problem:
      'Early tungsten could not flex, so the stem had to carry a genuinely elaborate support arrangement — not the forgiving single loop of a carbon lamp.',
    material: 'Glass (flare foot + column + anchor plate)',
    description:
      'A glass flare foot blown around the lead wires, a supporting column and a small anchor plate — the chassis the whole interior hangs from.',
    fact: 'Reconstructed appearance: surviving documentation describes the arrangement, not the exact shape drawn here.',
    sources: ['si-nmah-751122'],
    explodeOffset: 0.2,
    presenceFromStep: 5,
    localCenter: [0, 0.16, 0],
  },
  {
    id: 'tw-tungsten-filament',
    name: 'Tungsten Filament — Multiple Sections',
    evidence: 'documented',
    role: 'Produces light through incandescent heating: current → Joule heat → glow.',
    why: "Tungsten's extremely high melting point (~3,400 °C) let the filament run hotter than carbon — more visible light for the same power.",
    problem:
      'Early tungsten was brittle. Several short arches connected in series provided the required electrical resistance.',
    later:
      "Coolidge’s hot-working and drawing process produced flexible tungsten wire. GE sold Mazda lamps from 1910.",
    material: 'Sintered non-ductile tungsten (paste-formed)',
    description:
      'Four arches in series follow the c. 1908 Just specimen, Smithsonian 1997.0388.55.',
    fact: 'The company illustration shows three arches. A separate c. 1908 GE licensed lamp has five.',
    sources: ['si-nmah-751122'],
    explodeOffset: 0.42,
    presenceFromStep: 5,
    localCenter: [0, 0.36, 0],
  },
  {
    id: 'tw-filament-supports',
    name: 'Filament Supports',
    evidence: 'strongly-inferred',
    role: 'Mechanically hold the fragile filament sections in position.',
    why: 'Non-ductile sections cannot carry their own weight tolerantly — each needs a firm anchor against shock and thermal movement.',
    problem:
      'The brittle arches and their series connections needed multiple anchor points.',
    material: 'Fine refractory metal arms with clamping beads (reconstruction)',
    description:
      'An arrangement of slim support arms reaching from the stem to every filament joint — the "elaborate mounting arrangements" the documentary sources describe.',
    fact: 'The four-arch Just specimen has four upper and six lower supports. The five-arch GE specimen has five upper and eight lower hooks.',
    sources: ['si-nmah-751122'],
    explodeOffset: 0.3,
    presenceFromStep: 5,
    localCenter: [0, 0.33, 0],
  },
  {
    id: 'tw-lead-in-wires',
    name: 'Lead-in Wires',
    evidence: 'documented',
    role: 'Carry current from the external contacts to the filament, through the glass stem.',
    why: 'They must conduct well, seal into glass, and survive the filament\'s heat without cracking the seal.',
    material: 'Metal wires sealed through the stem (reconstruction of arrangement)',
    description: 'Two wires sealed through the glass stem, connecting the external contacts to the two ends of the filament chain.',
    fact: 'The glass-to-metal seal is quietly heroic: a leak there and the vacuum is gone in an instant.',
    sources: ['si-nmah-751122'],
    explodeOffset: 0.12,
    presenceFromStep: 5,
    localCenter: [0, 0.22, 0],
  },
  {
    id: 'tw-contacts',
    name: 'Electrical Contacts',
    evidence: 'strongly-inferred',
    role: 'Connect the lamp to the external circuit.',
    material: 'Brass contact parts (reconstruction)',
    description: 'A contact ring and a bottom contact tip completing the circuit from holder to lead-in wires.',
    fact: 'Standardized screw bases existed by this period, but the exact contact arrangement of early tungsten lamps varied between makers.',
    sources: ['si-nmah-751122'],
    explodeOffset: -0.68,
    presenceFromStep: 0,
    localCenter: [0, -0.1, 0],
  },
  {
    id: 'tw-base',
    name: 'Base & Mounting',
    evidence: 'visual-reconstruction',
    role: 'Holds the lamp in its holder on the test bench.',
    material: 'Brass screw shell on a mounting collar (reconstruction)',
    description:
      'A brass screw shell with collar and porcelain-dome insulator, based on the c. 1908 Just specimen.',
    fact: 'The five-arch licensed GE specimen instead has a glass insulator.',
    sources: ['si-nmah-751122'],
    explodeOffset: -0.42,
    presenceFromStep: 0,
    localCenter: [0, -0.155, 0],
  },
]

export const TUNGSTEN_COMPONENT_MAP: Record<TungstenComponentId, TungstenComponentDef> =
  Object.fromEntries(TUNGSTEN_COMPONENTS.map((c) => [c.id, c])) as Record<TungstenComponentId, TungstenComponentDef>

// ── Manufacturing sequence (§14) ────────────────────────────

export interface TungstenBuildStep {
  index: number
  code: string
  title: string
  description: string
  sourceRefs: string[]
}

/**
 * The documented Just–Hanaman route (Smithsonian): tungsten material +
 * organic binder formed through a die, organic baked out, tungsten
 * sintered — then mounted, enclosed, exhausted, tested.
 * Generalized steps are labeled in the UI as a "simplified reconstruction
 * of the documented process" (§14 accuracy rule).
 */
export const TUNGSTEN_BUILD_STEPS: TungstenBuildStep[] = [
  {
    index: 0,
    code: 'MATERIAL',
    title: 'Finely divided tungsten',
    description:
      'The story starts with a powder, not wire: finely divided tungsten metal prepared for forming. There was no such thing as flexible tungsten wire to unspool.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 1,
    code: 'BINDER',
    title: 'Mixing the organic binder',
    description:
      'The tungsten material was combined with an organic binding medium into a workable paste — something that could finally be pushed through a die.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 2,
    code: 'FORM',
    title: 'Forming through a die',
    description:
      'The paste was squeezed through a fine die to shape a thin filament — an organic-protected tungsten thread, delicate as wet spaghetti.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 3,
    code: 'HEAT',
    title: 'Thermal treatment — baking out the binder',
    description:
      'Controlled heating drove the organic material out of the fragile green filament. What remained was nearly-pure tungsten — and still brittle.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 4,
    code: 'SINTER',
    title: 'Sintering into coherent tungsten',
    description:
      'Higher heat fused the tungsten particles into one coherent metal filament without melting it — dense enough to carry current, but never ductile.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 5,
    code: 'MOUNT',
    title: 'Mounting the fragile filament',
    description:
      'The brittle sections were set into their elaborate support structure and joined in series. Every joint and anchor exists because the material cannot bend.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 6,
    code: 'ENCLOSE',
    title: 'Sealing into the glass envelope',
    description:
      'The stem assembly with its filament was sealed inside a hand-blown envelope — the controlled environment that keeps white-hot metal from burning.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 7,
    code: 'EXHAUST',
    title: 'Exhausting the air',
    description:
      'The bulb was pumped to a strong vacuum through the glass tip, then the tip was fused shut — permanently sealing the vacuum.',
    sourceRefs: ['si-nmah-1248859'],
  },
  {
    index: 8,
    code: 'TEST',
    title: 'The electrical test',
    description:
      'Power applied: current flows, the filament heats, and — for the first time on this bench — the tungsten glows with a whiter, harder light than carbon.',
    sourceRefs: ['si-nmah-1248859'],
  },
]

// ── Timeline (§3, §25) ──────────────────────────────────────

export interface TungstenTimelineEntry {
  id: string
  label: string
  period: string
  title: string
  body: string
  sourceRefs: string[]
}

export const TUNGSTEN_TIMELINE: TungstenTimelineEntry[] = [
  {
    id: 'works-1900', label: '1900–1902', period: '1900–1902', title: 'The works move to Újpest',
    body: 'Egyesült Villamossági Rt. bought about 4.85 hectares on Váci út in 1900. The factory opened in 1901 and a 380 m tramway spur was completed by 1902. Just and Hanaman were in Vienna by 1903 and Budapest by 1904.',
    sourceRefs: ['ujpest-works-1900', 'ujpest-tramway', 'lamptech-tungsram-history'],
  },
  {
    id: 'breakthrough-1904', label: '1904', period: '1904', title: 'Tungsten deposited on carbon',
    body: 'Hungarian Patent 34,541 describes exposing heated carbon to tungsten oxychloride vapor and hydrogen. The cover is dated 13 December 1904 and gives a priority of 7 October 1904. Sources differ on the application date.',
    sourceRefs: ['lamptech-tungsram-history'],
  },
  {
    id: 'manufacturing-1905', label: '1905', period: '1905', title: 'A separate paste process',
    body: 'Just and Hanaman filed a U.S. application on 6 July 1905 that describes pressure-forming filaments from tungsten material mixed with an organic binder. The U.S. patent was granted in 1912.',
    sourceRefs: ['patent-us1018502a', 'si-nmah-1248859'],
  },
  {
    id: 'commercial-1906', label: '1906', period: '1906', title: 'Trial lines and rival approaches',
    body: 'Four trial lines began at Újpest in November after the company became Egyesült Izzólámpa és Villamossági Rt. Kuzel, also cataloged as Kutzel, worked on a separate tungsten paste. OSRAM, from osmium and wolfram, was filed on 10 March and registered on 17 April in Germany.',
    sourceRefs: ['lamptech-tungsram-history', 'si-nmah-751121', 'si-nmah-1248859', 'osram-dpma'],
  },
  {
    id: 'pinter-1909', label: '1909', period: '1909', title: 'Paste production at Újpest',
    body: 'The company history dates József Pintér’s paste method to 1909 and records Kremenezky advertising Metallum lamps at Váci út 74 that January. The TUNGSRAM trademark dates to 1909, with use from 1912. German lamp production consolidated under the OSRAM brand in 1919.',
    sourceRefs: ['lamptech-tungsram-history', 'tungsram-brand-history', 'ujpest-tramway', 'osram-dpma'],
  },
  {
    id: 'coolidge-later', label: '1910–1912', period: '1910–1912', title: 'Coolidge’s drawn tungsten',
    body: 'Coolidge produced ductile tungsten around 1909. GE sold Mazda lamps from 1910. The early Mazda B in the comparison exhibit dates to about 1911. Újpest licensed the technology in 1912.',
    sourceRefs: ['si-nmah-704238', 'lamptech-tungsram-history'],
  },
]

// ── "Why tungsten?" efficiency comparison (§12) ─────────────

export interface EraSampleReading {
  /** Steady-state normalized heat at this voltage. */
  heat: number
  current: number
  power: number
  resistance: number
  brightness: number
  kelvin: number
  /** Educational efficiency proxy: brightness per watt (arbitrary units). */
  lightPerWatt: number
}

function sampleSpecAt(voltage: number): EraSampleReading {
  const heat = equilibriumHeat(voltage)
  const current = currentAt(voltage, heat)
  const power = powerAt(voltage, heat)
  const brightness = brightnessAt(heat)
  return {
    heat,
    current,
    power,
    resistance: resistanceAt(heat),
    brightness,
    kelvin: kelvinAt(heat),
    lightPerWatt: power > 0 ? brightness / power : 0,
  }
}

/**
 * The §12 experiment: carbon vs tungsten at the same supply voltage.
 * Computed synchronously through the shared physics engine (the active
 * spec is swapped and restored — single-threaded, no awaits).
 */
export function compareFilamentsAt(voltage: number): {
  carbon: EraSampleReading
  tungsten: EraSampleReading
} {
  setActiveFilament(CARBON_THREAD_SPEC)
  const carbon = sampleSpecAt(voltage)
  setActiveFilament(TUNGSTEN_1904_SPEC)
  const tungsten = sampleSpecAt(voltage)
  return { carbon, tungsten }
}

/** The nominal bench-supply voltage of the 1904 era (educational model). */
export const TUNGSTEN_NOMINAL_VOLTAGE = NOMINAL_VOLTAGE

// ── Historical notebook content (§15) ───────────────────────

export const TUNGSTEN_NOTEBOOK = {
  history:
    'By 1900 the carbon filament lamp lit the world but wasted much of its power as heat. Materials engineers wanted a filament that could glow hotter — because hotter means whiter, more efficient light. Tungsten, with the highest melting point of any metal, was the obvious dream and the obvious nightmare: superb in the lamp, almost impossible to work at the bench.',
  inventors: [
    {
      name: 'Alexander Just',
      alternates: 'Sándor Just',
      role: 'Chemist / inventor associated with the development of the early tungsten-filament process.',
    },
    {
      name: 'Franjo Hanaman',
      alternates: 'Franz Hanaman',
      role: 'Engineer / chemist and collaborator in developing the tungsten-filament process.',
    },
  ],
  naming:
    'Sources use alternate name forms for both inventors (Alexander/Sándor Just, Franjo/Franz Hanaman). The main interface uses Alexander Just & Franjo Hanaman; the alternates are recorded here.',
  patents: [
    {
      title: 'Hungarian patent No. 34541',
      detail:
        'The cover is dated 13 December 1904 and states priority from 7 October 1904. The application date is unresolved. The process deposited tungsten on heated carbon in a reaction with tungsten oxychloride vapor and hydrogen.',
      refs: ['lamptech-tungsram-history', 'tungsram-heritage'],
    },
    {
      title: 'U.S. Patent US1018502A (filed 1905, granted 1912)',
      detail:
        'Filed 6 July 1905 and granted in 1912. Tungsten material and an organic binder were shaped under pressure and carbonized.',
      refs: ['patent-us1018502a'],
    },
  ],
  manufacturing:
    'The playable shift follows the later paste route described by the Smithsonian: mix, form through a die, bake, then sinter. The 1904 vapor process has its own exhibit in the lamp works. Újpest’s 1906 trial lines and Pintér’s 1909 local paste method are separate milestones.',
  terminology: [
    { term: 'Non-ductile', meaning: 'Cannot be drawn or bent into wire without breaking — early tungsten in a sentence.' },
    { term: 'Sintering', meaning: 'Fusing powdered metal into a solid body below its melting point — how paste became filament.' },
    { term: 'Binder / paste', meaning: 'The organic medium that made tungsten powder formable, then left it during bake-out.' },
    { term: 'Exhaust', meaning: 'Pumping the air out of the sealed bulb through the glass tip before fusing it shut.' },
    { term: 'Ductile tungsten', meaning: 'Later tungsten that CAN be drawn into wire (Coolidge, ~1910) — always a later milestone here.' },
  ],
  uncertainties: [
    'Historical performance reports differ. The 1990 company history gives 7.85 lm/W and 800 hours. The brand history gives 7.5 lm/W and 600 hours. The records do not explain the difference.',
    'The four-arch c. 1908 Just lamp uses four upper and six lower supports. The separate five-arch GE specimen uses five upper and eight lower hooks, a glass insulator and a Siemens-type press seal. The three-arch study follows the Dr. JUST WOLFRAM company illustration.',
    'Lamp, glass, fitting, sealing, vacuum, and photometry functions are documented. Room placement, press, pump, photometer, and the in-yard route of the spur are reconstructions. Electrical readings in the experiments are simulated.',
  ],
} as const
