/**
 * 1913 Langmuir Era — historical data model for the gas-filled
 * incandescent lamp laboratory (GE Research Laboratory, Schenectady).
 *
 * Historical anchor: Irving Langmuir, working at GE's new research
 * laboratory (founded 1900, Schenectady NY), discovered in 1913 that
 * filling a tungsten lamp with an INERT gas — nitrogen — instead of
 * leaving it evacuated could dramatically lengthen lamp life. His own
 * heat-loss measurements explained why the naive fill looked like a
 * failure (gas steals heat, the filament runs dimmer) and pointed to
 * the fix his laboratory shipped: a thick filament wound into a tight
 * coil that traps a pocket of hot gas and presents far less surface.
 *
 * ACCURACY GUARDRAILS (era discipline, mirroring the 1904 rules and
 * LANGMUIR-1913-RESEARCH.md §1/§10):
 *  · 1913 COMMERCIAL fills are NITROGEN — the first Mazda "C" lamps of
 *    late 1913 were 750 W / 1,000 W nitrogen-filled units. Argon is NOT
 *    a 1920s story: U.S. patent 1,180,159 (filed April 1913) names both
 *    nitrogen and argon, and argon–nitrogen mixtures entered commercial
 *    100–500 W Mazda C production in 1914–1915 — so argon appears only
 *    in "later" copy dated 1914–1915, never as the 1913 fill.
 *  · the 1913 filament is a SINGLE helix coil; the coiled-coil geometry
 *    is a later (1930s) refinement — mentioned only as "later".
 *  · ductile drawn tungsten (Coolidge 1910; U.S. patent 1,082,933
 *    granted Dec 30, 1913) is the ENABLING material — credited, never
 *    claimed as 1904 or 1913 work.
 *  · no "invented the modern light bulb" claims: Langmuir improved how
 *    lamps were filled and filament geometry, guided by measurement.
 *  · exact bench voltages / lab room dimensions are NOT invented —
 *    reconstructions are labeled (evidence classes, §16 pattern); the
 *    only ratings quoted are the DOCUMENTED 750 W / 1,000 W Mazda C
 *    sizes and Langmuir & Orange's ≈ 0.5 W per mean horizontal candle.
 *
 * Every element carries an evidence class:
 *  DOCUMENTED            — patent / archive / institutional support
 *  STRONGLY INFERRED     — implied by the documented process
 *  VISUAL RECONSTRUCTION — appearance rebuilt, evidence unavailable
 */

import type { FilamentSpec } from '@/lib/explorer-physics'
import { TUNGSTEN_1904_SPEC } from './tungsten-era'
import { EVIDENCE_META, type EvidenceKind } from './tungsten-era'
import {
  gasEquilibriumHeat,
  relativeEfficacy,
  type LangmuirFilamentSpec,
} from '@/lib/langmuir-physics'

export { EVIDENCE_META }
export type { EvidenceKind }

// ── Filament geometries (educational model) ─────────────────

/**
 * SIMULATED — the comparison filament: the 1904-style thin straight
 * rod. Same electrical anchors as the 1904 lamp (it IS that filament,
 * carried forward), default geometry factor 1.
 */
export const LANGMUIR_STRAIGHT_SPEC: LangmuirFilamentSpec = {
  ...TUNGSTEN_1904_SPEC,
  gasLossFactor: 1,
  evapFactor: 1,
}

/**
 * SIMULATED — the 1913 coiled filament: the same tungsten at the same
 * anchors, wound into a tight single helix. The coil traps a pocket of
 * hot gas (much lower heat loss in gas) and the thick short wire
 * presents far less surface (much slower evaporation). Calibrated beats:
 * vacuum ≈ 1.23 (dazzling, self-destructive), full N₂ ≈ 0.97 (the lamp).
 */
export const LANGMUIR_COILED_SPEC: LangmuirFilamentSpec = {
  ...TUNGSTEN_1904_SPEC,
  operatingPower: 43,
  glowBias: 0.24,
  brightnessScale: 1.15,
  kelvinNominal: 2950,
  stressThreshold: 1.34,
  stressCap: 1.52,
  stressSeconds: 7,
  stressScale: 0.8,
  gasLossFactor: 0.42,
  evapFactor: 0.35,
}

export type LangmuirFilamentStyle = 'straight' | 'coiled'

export const LANGMUIR_FILAMENT_DEFS: Record<
  LangmuirFilamentStyle,
  { spec: LangmuirFilamentSpec; label: string; blurb: string }
> = {
  straight: {
    spec: LANGMUIR_STRAIGHT_SPEC,
    label: 'Straight rod (1904 style)',
    blurb:
      'The thin, straight sintered rod the previous generation of lamps used. In vacuum it runs at the classic operating point — and evaporates steadily.',
  },
  coiled: {
    spec: LANGMUIR_COILED_SPEC,
    label: 'Coiled filament (1913)',
    blurb:
      'Drawn tungsten wire wound into a tight helix. The coil traps a hot pocket of gas that loses far less heat, and the thick wire presents far less surface to evaporate.',
  },
}

// ── Gas state (educational model) ───────────────────────────

/** Bulb atmosphere presets the panel and game read. */
export const GAS_INFO = {
  /** Pressure (fraction of atmosphere) the 1913 lamps were filled to —educational band. */
  fullLabel: '≈ 1 atm nitrogen',
  vacuumLabel: 'evacuated (1904 practice)',
  /** Educational note on why nitrogen (not argon) was the 1913 commercial fill. */
  gasNote:
    'Nitrogen — inert, and industrially available in 1913: the first Mazda "C" lamps of late 1913 (750 W and 1,000 W) were nitrogen-filled. Langmuir’s April 1913 patent (U.S. 1,180,159) names argon too, and argon–nitrogen mixtures followed commercially in 1914–1915 as Linde and Claude air separation scaled — a LATER step in this story.',
} as const

/** Documented 1913 milestones the panels and cards quote verbatim. */
export const LANGMUIR_RECORDS = {
  patent: {
    number: 'U.S. 1,180,159',
    title: 'Incandescent Electric Lamp',
    filed: 'April 1913',
    granted: 'April 18, 1916',
  },
  coolidgePatent: {
    number: 'U.S. 1,082,933',
    title: 'Tungsten and method of making the same',
    filed: 'June 19, 1912',
    granted: 'December 30, 1913',
  },
  /** Langmuir & J. A. Orange, AIEE Transactions, October 1913. */
  benchmark: '≈ 0.5 W per mean horizontal candle',
  /** The first commercial gas-filled Mazda "C" sizes, late 1913, nitrogen-filled. */
  mazdaCWatts: [750, 1000] as const,
} as const

// ── Lamp components ─────────────────────────────────────────

export type LangmuirComponentId =
  | 'lm-glass-envelope'
  | 'lm-glass-tip'
  | 'lm-glass-stem'
  | 'lm-mica-baffle'
  | 'lm-coiled-filament'
  | 'lm-filament-supports'
  | 'lm-lead-in-wires'
  | 'lm-contacts'
  | 'lm-base'

export interface LangmuirComponentDef {
  id: LangmuirComponentId
  name: string
  evidence: EvidenceKind
  role: string
  why?: string
  /** The 1913-specific insight this part carries. */
  problem?: string
  /** Later development — ALWAYS kept outside 1913. */
  later?: string
  material: string
  description: string
  fact: string
  sources: string[]
  explodeOffset: number
  presenceFromStep: number
  localCenter: [number, number, number]
}

export const LANGMUIR_COMPONENTS: LangmuirComponentDef[] = [
  {
    id: 'lm-glass-envelope',
    name: 'Glass Envelope',
    evidence: 'documented',
    role: 'Seals the filament inside its controlled atmosphere — here, nitrogen instead of a vacuum.',
    why: 'The envelope no longer just keeps air OUT — it keeps a measured fill of inert gas IN, at a chosen pressure.',
    problem:
      'A gas-filled bulb must be pumped out, flushed with nitrogen and filled through the same exhaust tip the vacuum lamps used — then sealed. Langmuir’s patent adds a step: heat the bulb while it is being exhausted to drive off water vapor.',
    later:
      'The 1914–1915 100–500 W lamps moved from this spherical globe to pear-shaped bulbs as the fill shifted to argon–nitrogen mixtures.',
    material: 'Hand-blown glass — a large spherical globe on a long tubular neck (documented Mazda C type)',
    description:
      'A large sphere on a long neck, not the slim vacuum-lamp bulb: rising hot nitrogen carries evaporated tungsten UP, so any blackening settles harmlessly in the neck instead of on the light-emitting wall.',
    fact: 'Watch the glass, not the filament: the gas-filled bulb stays CLEAR while a vacuum bulb browns. Langmuir read the glass the way his rivals read the filament.',
    sources: ['lamptech-gasfilled', 'aip-langmuir', 'patent-us1180159a'],
    explodeOffset: 0.6,
    presenceFromStep: 5,
    localCenter: [0, 0.4, 0],
  },
  {
    id: 'lm-glass-tip',
    name: 'Exhaust & Fill Tip',
    evidence: 'strongly-inferred',
    role: 'The glass channel through which the bulb was evacuated, flushed and filled with nitrogen.',
    problem:
      'The 1913 process is a CYCLE through this one tip: pump out, let nitrogen in, pump again to flush out leftovers, fill to pressure, fuse shut.',
    material: 'Glass (reconstruction of arrangement)',
    description:
      'A narrow tip like the vacuum lamps carried — now the doorway for the fill cycle as well as the exhaust.',
    fact: 'Flushing matters: a fill that leaves air behind leaves oxygen — and oxygen ruins everything. Langmuir’s patent specifies carefully purified, dry gas and a heated exhaust.',
    sources: ['lamptech-gasfilled', 'patent-us1180159a'],
    explodeOffset: 0.86,
    presenceFromStep: 6,
    localCenter: [0, 0.665, 0],
  },
  {
    id: 'lm-glass-stem',
    name: 'Glass Stem & Mount',
    evidence: 'strongly-inferred',
    role: 'Carries the lead-in wires into the bulb and anchors the filament.',
    material: 'Glass (flare foot + column + anchor plate)',
    description:
      'The same chassis arrangement vacuum lamps used — flare foot, column and anchors — carrying a very different filament.',
    fact: 'Reconstructed appearance: documentation describes the arrangement, not the exact shape drawn here.',
    sources: ['lamptech-gasfilled'],
    explodeOffset: 0.2,
    presenceFromStep: 4,
    localCenter: [0, 0.16, 0],
  },
  {
    id: 'lm-mica-baffle',
    name: 'Mica Heat Baffle',
    evidence: 'documented',
    role: 'A thin mica disc above the stem that deflects the hot convection current rising off the filament away from the stem seal and the base.',
    why: 'In a gas-filled lamp the gas carries heat upward. Without a baffle, the hottest rising stream cooks the press and the lead-in seals.',
    problem:
      'The baffle is why the concentrated filament can sit LOW in the spherical globe: the light-emitting wall stays clear and the stem stays cool at the same time.',
    material: 'Sheet mica on the support wires (shape reconstructed; the baffle itself is documented on the 1913 Mazda C)',
    description:
      'A small amber-brown disc of mica between the stem and the coil — the quiet part that made the high-wattage nitrogen lamp survivable.',
    fact: 'Mica splits into thin, heat-tolerant sheets — the same mineral 1913 laboratory apparatus used for insulated windows and heater plates.',
    sources: ['lamptech-gasfilled', 'patent-us1180159a'],
    explodeOffset: 0.26,
    presenceFromStep: 4,
    localCenter: [0, 0.3, 0],
  },
  {
    id: 'lm-coiled-filament',
    name: 'Coiled Tungsten Filament',
    evidence: 'documented',
    role: 'Produces the light — a drawn tungsten wire wound into a tight single helix.',
    why: 'The coil does two jobs at once: its turns trap a pocket of hot gas that conducts heat away far more slowly, and the thick short wire presents much less surface to evaporate.',
    problem:
      'A straight rod in gas runs dimmer — gas conduction steals the heat. The 1913 answer was geometry: wind the wire so the gas itself becomes insulation.',
    later:
      'Winding the coil INTO a second coil (the coiled-coil) came in the 1930s — a later refinement, not part of the 1913 lamp. Argon–nitrogen fills had already followed nitrogen commercially by 1914–1915.',
    material: 'Ductile drawn tungsten (Coolidge, 1910; U.S. patent 1,082,933) — the enabling material',
    description:
      'A helix of fine drawn tungsten wire — possible only because Coolidge’s ductile process (1910) made tungsten wire that could actually bend and hold its shape.',
    fact: 'This is drawn wire, not paste: the 1910 corner in the Budapest workshop pointed HERE. Ductile tungsten is the material this lamp is made of.',
    sources: ['aip-langmuir', 'lamptech-gasfilled', 'si-coolidge-bio', 'patent-us1082933a', 'patent-us1180159a'],
    explodeOffset: 0.42,
    presenceFromStep: 4,
    localCenter: [0, 0.37, 0],
  },
  {
    id: 'lm-filament-supports',
    name: 'Filament Supports',
    evidence: 'strongly-inferred',
    role: 'Hold the coil exactly centered in the bulb.',
    why: 'Centering is critical in a gas-filled lamp: the filament must sit where convection works FOR it, not against the glass.',
    material: 'Fine wire arms with clamping beads (reconstruction)',
    description: 'Slim support arms from the stem to the coil ends — simpler than the 1904 cage, because one coiled wire replaces a chain of brittle rods.',
    fact: 'Fewer joints, fewer supports: drawn wire quietly deleted most of the elaborate mounting hardware the brittle era required.',
    sources: ['lamptech-gasfilled'],
    explodeOffset: 0.3,
    presenceFromStep: 4,
    localCenter: [0, 0.34, 0],
  },
  {
    id: 'lm-lead-in-wires',
    name: 'Lead-in Wires',
    evidence: 'strongly-inferred',
    role: 'Carry current from the contacts to the coil ends through the glass stem.',
    material: 'Metal wires sealed through the stem (reconstruction of arrangement)',
    description: 'Two wires sealed through the glass stem — the same quiet glass-to-metal heroics as every lamp before it.',
    fact: 'The higher currents of hot coiled filaments made these seals and their contact resistance worth measuring — and Langmuir measured everything.',
    sources: ['lamptech-gasfilled'],
    explodeOffset: 0.12,
    presenceFromStep: 4,
    localCenter: [0, 0.22, 0],
  },
  {
    id: 'lm-contacts',
    name: 'Electrical Contacts',
    evidence: 'visual-reconstruction',
    role: 'Connect the lamp to the external circuit.',
    material: 'Brass contact parts (reconstruction)',
    description: 'A contact ring and bottom tip completing the circuit from holder to lead-in wires.',
    fact: 'By 1913 the Edison screw base was the worldwide standard this laboratory tested against.',
    sources: ['lamptech-gasfilled'],
    explodeOffset: -0.68,
    presenceFromStep: 0,
    localCenter: [0, -0.1, 0],
  },
  {
    id: 'lm-base',
    name: 'Base & Mounting',
    evidence: 'visual-reconstruction',
    role: 'Holds the lamp in its holder on the test bench.',
    material: 'Brass screw shell on a mounting collar (reconstruction)',
    description: 'A standard medium screw base — the commodity form factor the gas-filled lamp would ride into every home.',
    fact: 'Reconstructed appearance: period gas-filled lamps used standard screw bases; this exact collar is a visual rebuild.',
    sources: ['lamptech-gasfilled'],
    explodeOffset: -0.72,
    presenceFromStep: 0,
    localCenter: [0, -0.12, 0],
  },
]

export const LANGMUIR_COMPONENT_MAP: Record<LangmuirComponentId, LangmuirComponentDef> =
  Object.fromEntries(LANGMUIR_COMPONENTS.map((c) => [c.id, c])) as Record<
    LangmuirComponentId,
    LangmuirComponentDef
  >

// ── Timeline rail (mirrors the 1904 rail) ───────────────────

export interface LangmuirTimelineEntry {
  id: string
  label: string
  period: string
  title: string
  body: string
  sourceRefs: string[]
}

export const LANGMUIR_TIMELINE: LangmuirTimelineEntry[] = [
  {
    id: 'before-1913',
    label: 'Before 1913',
    period: '–1912',
    title: 'The blackening problem',
    body: 'Vacuum tungsten lamps worked — and slowly died. Evaporated tungsten settled on the glass as a brown-black film, dimming every lamp month by month. Langmuir, at GE’s Schenectady laboratory since 1909, began by studying WHY the bulbs blackened.',
    sourceRefs: ['aip-langmuir', 'lamptech-gasfilled'],
  },
  {
    id: 'breakthrough-1913',
    label: '1913',
    period: 'April 1913',
    title: 'Langmuir files the gas-filled lamp patent',
    body: 'U.S. patent 1,180,159 (filed April 1913, granted April 18, 1916) specifies a coiled tungsten filament in carefully purified, dry nitrogen or argon under pressure. The fill alone ran dimmer — his heat-loss measurements explained why — and the pairing with Coolidge’s drawn-wire coil turned the fill into a better lamp.',
    sourceRefs: ['patent-us1180159a', 'patent-us1082933a', 'aip-langmuir'],
  },
  {
    id: 'measurement-1913',
    label: '1913',
    period: 'October 1913',
    title: 'Measurement as method',
    body: 'With J. A. Orange, Langmuir presents “Tungsten Lamps of High Efficiency” to the AIEE: heat loss from hot wires in gases, and about 0.5 watts per mean horizontal candle on large nitrogen-filled lamps — roughly half the vacuum lamp’s power per candle. The lamp fell out of the data.',
    sourceRefs: ['langmuir-orange-1913', 'aip-langmuir'],
  },
  {
    id: 'mazda-c-1913',
    label: 'Late 1913',
    period: 'Late 1913',
    title: 'The first Mazda "C" — 750 W and 1,000 W',
    body: 'GE’s first commercial gas-filled lamps were high-wattage nitrogen-filled street and commercial sizes: large spherical globes on long necks, a mica baffle above the stem, and a concentrated single-helix filament held low in the globe.',
    sourceRefs: ['lamptech-gasfilled', 'langmuir-orange-1913'],
  },
  {
    id: 'commercial-1915',
    label: '1914–1915',
    period: '1914–1915',
    title: 'Down to 100 W — and argon arrives',
    body: 'Mazda C sizes grew down through 500, 400, 300, 200 and 100 W; globes turned pear-shaped; and argon–nitrogen mixtures (about 85 % argon) replaced plain nitrogen as Linde and Claude cryogenic air separation scaled. The coiled-coil filament followed in the 1930s.',
    sourceRefs: ['lamptech-gasfilled', 'patent-us1180159a'],
  },
  {
    id: 'nobel-1932',
    label: 'Later',
    period: '1932',
    title: 'Nobel Prize — surface chemistry',
    body: 'The same adsorption and surface studies that began beside the lamp earned Irving Langmuir the 1932 Nobel Prize in Chemistry — the first industrial (non-academic) laboratory scientist so honored.',
    sourceRefs: ['nobel-langmuir', 'sci-history-langmuir'],
  },
]

// ── "How it was made" — the fill-cycle route (simplified) ───

export interface LangmuirBuildStep {
  index: number
  code: string
  title: string
  description: string
  sourceRefs: string[]
}

export const LANGMUIR_BUILD_STEPS: LangmuirBuildStep[] = [
  {
    index: 0,
    code: 'GLASS',
    title: 'Blow the envelope',
    description:
      'A large spherical globe on a long tubular neck — the documented Mazda C form — hand-blown with an exhaust tip left open for the processing line.',
    sourceRefs: ['lamptech-gasfilled', 'patent-us1180159a'],
  },
  {
    index: 1,
    code: 'WIRE',
    title: 'Start with drawn wire',
    description:
      'Coolidge\'s ductile tungsten (1910) means the filament era\'s raw material is now WIRE — drawn through diamond dies, flexible, and strong. The brittle paste rods are history.',
    sourceRefs: ['si-coolidge-bio', 'aip-langmuir'],
  },
  {
    index: 2,
    code: 'COIL',
    title: 'Wind the coil',
    description:
      'The wire is wound tightly around a mandrel into a single helix. The tighter the coil, the better it traps its hot pocket of gas — geometry as insulation.',
    sourceRefs: ['aip-langmuir', 'lamptech-gasfilled'],
  },
  {
    index: 3,
    code: 'STEM',
    title: 'Flare the stem',
    description:
      'A glass flare foot is blown around the lead-in wires; a column and anchor plate carry two slim supports, and a thin mica baffle is set above the press to deflect the rising hot gas — the drawn wire needs far less hardware than the brittle rods ever did.',
    sourceRefs: ['lamptech-gasfilled', 'patent-us1180159a'],
  },
  {
    index: 4,
    code: 'MOUNT',
    title: 'Mount the filament',
    description:
      'The coil’s ends are clamped to the supports and the lead-ins, LOW in the globe. Centering matters: in a gas-filled lamp the filament must sit where convection works for it.',
    sourceRefs: ['lamptech-gasfilled'],
  },
  {
    index: 5,
    code: 'SEAL',
    title: 'Seal the envelope',
    description:
      'The envelope is fused to the flare and the whole mount collapses into the bulb — one sealed glass vessel, tip still open.',
    sourceRefs: ['lamptech-gasfilled'],
  },
  {
    index: 6,
    code: 'EXHAUST',
    title: 'Pump out the air — while heating the glass',
    description:
      'The bulb is evacuated through the tip while it is warmed, as Langmuir’s patent specifies, to drive off adsorbed gases and water vapor — a trace of either ruins a tungsten filament.',
    sourceRefs: ['patent-us1180159a', 'aip-langmuir'],
  },
  {
    index: 7,
    code: 'FILL',
    title: 'Flush and fill with purified, dry nitrogen',
    description:
      'Nitrogen that has passed over heated copper turnings and drying stages is let in and pumped out again to flush the leftovers, then filled to pressure. The tip is fused shut — the vacuum lamp’s ending, now the gas lamp’s beginning.',
    sourceRefs: ['patent-us1180159a', 'lamptech-gasfilled'],
  },
  {
    index: 8,
    code: 'BURN',
    title: 'Burn test',
    description:
      'Power applied: the coil glows hot and white — and for the first time the lamp that runs hot does not blacken its glass. The rack will hold it there for a hundred hours.',
    sourceRefs: ['aip-langmuir', 'lamptech-gasfilled'],
  },
]

export const LANGMUIR_NOMINAL_VOLTAGE = 110

// ── Notebook (§15 pattern) ──────────────────────────────────

export const LANGMUIR_NOTEBOOK = {
  history:
    'Vacuum tungsten lamps worked — and died slowly: evaporated tungsten settled on the glass as a brown film that dimmed every lamp month by month. At GE\'s new research laboratory in Schenectady, Irving Langmuir began with that failure: why do the bulbs blacken? His measurements of heat loss from hot wires in gases led him to the counter-intuitive move — fill the bulb with an inert gas. The fill alone ran dim (gas conducts heat away), but it also all but stopped the evaporation; paired with a coiled, drawn-tungsten filament, it became a lamp that ran hotter, whiter and far longer than vacuum ever allowed.',
  inventors: [
    {
      name: 'Irving Langmuir',
      alternates: '—',
      role: 'Chemist/physicist at the GE Research Laboratory (joined 1909). His heat-loss and evaporation studies produced the gas-filled lamp; his surface chemistry earned the 1932 Nobel Prize.',
    },
    {
      name: 'William D. Coolidge',
      alternates: '—',
      role: 'GE colleague whose ductile-tungsten process (1910) supplied the drawn wire the coiled filament is made of. The enabling material — credited, never merged into the 1913 story.',
    },
  ],
  naming:
    'The laboratory is shown as the GE Research Laboratory, Schenectady — founded 1900, the first industrial laboratory of its kind in the United States. Room details are reconstructions of the TYPE of research space, not the documented surviving room.',
  patents: [
    {
      title: 'U.S. patent 1,180,159 — Incandescent Electric Lamp (Langmuir)',
      detail:
        'Filed April 1913 (sources record April 9 / April 19), granted April 18, 1916, assigned to General Electric. Specifies a concentrated, coiled tungsten filament in carefully purified, dry nitrogen or argon under pressure; heating the bulb during prolonged exhaust; filling the cooled bulb; tipping off. Both gases are named in the 1913 filing.',
      refs: ['patent-us1180159a'],
    },
    {
      title: 'U.S. patent 1,082,933 — Tungsten and method of making the same (Coolidge)',
      detail:
        'Filed June 19, 1912, granted December 30, 1913. Ductile tungsten by swaging a sintered ingot and hot-drawing through diamond dies — the enabling material for the coiled filament (process developed 1908–1910).',
      refs: ['patent-us1082933a', 'si-coolidge-bio'],
    },
    {
      title: 'Langmuir & J. A. Orange, “Tungsten Lamps of High Efficiency” (AIEE, October 1913)',
      detail:
        'The heat-loss measurements behind the gas-filled lamp and the reported ≈ 0.5 watts per mean horizontal candle on large nitrogen-filled lamps — the period benchmark quoted in this era.',
      refs: ['langmuir-orange-1913'],
    },
  ],
  manufacturing:
    'Documented route: blow the spherical long-neck envelope → drawn ductile tungsten wire → wind a single helix → flare the stem with its mica baffle → mount the coil low in the globe → seal → exhaust while heating → flush and FILL with purified, dry nitrogen → fuse the tip → burn test. The 3D sequence in this laboratory is a SIMPLIFIED RECONSTRUCTION of that documented fill-cycle: it must not be read as the single recipe every 1913 lamp followed. The first commercial Mazda "C" lamps of late 1913 were 750 W and 1,000 W nitrogen-filled sizes; 100–500 W and argon–nitrogen mixtures followed in 1914–1915.',
  terminology: [
    { term: 'Gas-filled lamp', meaning: 'A lamp whose bulb contains a measured fill of inert gas rather than a vacuum — the 1913 turn.' },
    { term: 'Mazda "C"', meaning: 'GE’s trade designation for the gas-filled coiled-filament lamp: 750 W and 1,000 W nitrogen-filled sizes from late 1913, 100–500 W and argon–nitrogen mixtures from 1914–1915.' },
    { term: 'Watts per candle', meaning: 'The period’s efficacy unit. Langmuir and Orange reported about 0.5 W per mean horizontal candle for large nitrogen-filled lamps in October 1913 — roughly half a vacuum tungsten lamp’s consumption per candle.' },
    { term: 'Conduction / convection loss', meaning: 'Heat the gas carries away from the filament. Langmuir measured it; coiling the filament minimizes it.' },
    { term: 'Blackening', meaning: 'The brown tungsten film evaporated metal deposits on the inside of the glass — the visible symptom of a lamp dying.' },
    { term: 'Coiled filament', meaning: 'A single helix of drawn wire. The coiled-COIL (a helix of helix) is a 1930s refinement — never shown here.' },
    { term: 'Nitrogen fill', meaning: 'The 1913 commercial fill gas. The April 1913 patent also names argon; argon–nitrogen mixtures reached 100–500 W Mazda C production in 1914–1915.' },
    { term: 'Mica baffle', meaning: 'A thin sheet-mica disc above the stem that deflects the rising hot gas away from the stem seal and base on the high-wattage nitrogen lamps.' },
  ],
  uncertainties: [
    'No exact bench voltage or current is claimed for the 1913 laboratory lamp; every voltage/current/efficacy figure in the experiment panels is an educational model calibrated to qualitative history. The only ratings quoted are the documented late-1913 Mazda C sizes (750 W / 1,000 W) and Langmuir & Orange’s ≈ 0.5 W per mean horizontal candle.',
    'The laboratory is an evidence-based reconstruction of the TYPE of research room the work required inside the Schenectady Works — not a documented surviving room. Exact 1913 building numbers and floor plans remain a gap in the open records.',
    'Langmuir’s exact test-lamp geometry is not drawn from a specific surviving object; the spherical long-neck globe, low single-helix coil and mica baffle follow the documented Mazda C type.',
    'Commercial gas-filled lamps reached the market over several years; this era centers on the 1913 breakthrough without implying instant production.',
  ],
} as const

// ── "Vacuum vs gas" comparison (power/gas panels) ───────────

export interface EraCompareRow {
  label: string
  heat: number
  power: number
  efficacy: number
  note: string
}

/** The four settings of the demonstration, evaluated at a voltage. */
export function compareGasSettingsAt(voltage: number): EraCompareRow[] {
  const rows: { label: string; spec: LangmuirFilamentSpec; fill: number; note: string }[] = [
    {
      label: 'Straight · vacuum',
      spec: LANGMUIR_STRAIGHT_SPEC,
      fill: 0,
      note: 'The 1904 baseline: hot, bright — and steadily blackening.',
    },
    {
      label: 'Straight · nitrogen',
      spec: LANGMUIR_STRAIGHT_SPEC,
      fill: 1,
      note: 'The naive fill: gas steals heat, the filament runs dim. Langmuir\'s colleagues called the fill a failure.',
    },
    {
      label: 'Coiled · vacuum',
      spec: LANGMUIR_COILED_SPEC,
      fill: 0,
      note: 'The thick coil runs hot even in vacuum — dazzling light, but evaporation destroys the bulb in short order.',
    },
    {
      label: 'Coiled · nitrogen',
      spec: LANGMUIR_COILED_SPEC,
      fill: 1,
      note: 'The 1913 recipe: nearly the old brightness, a glass that stays clear, a lamp that lasts.',
    },
  ]
  return rows.map((r) => {
    const heat = gasEquilibriumHeat(voltage, r.fill, r.spec)
    const power = voltage > 0 ? (voltage * voltage) / (r.spec.rCold + (r.spec.rHot - r.spec.rCold) * Math.min(heat, 1)) : 0
    return {
      label: r.label,
      heat,
      power,
      efficacy: relativeEfficacy(heat, power),
      note: r.note,
    }
  })
}
