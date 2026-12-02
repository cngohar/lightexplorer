/**
 * Schenectady site record — the 1913 Langmuir era's evidence ledger for
 * the GE Research Laboratory inside the Schenectady Works, and the
 * 1900–1950 institutional arc taught by the Archive Corner.
 *
 * Source: LANGMUIR-1913-RESEARCH.md §2 (building chronology), §5
 * (documented apparatus), §8 (two-tier scope) and §9 (upgrade plan).
 *
 * Evidence classes — the same discipline as the 1879 Menlo Park campus
 * (menlo-evidence.ts) and the 1959 Quartzline era:
 *
 *  DOCUMENTED     — established directly by dated primary records
 *                   (patents, 1913 AIEE papers, the NRHP #75001227
 *                   nomination and photograph form, Sanborn atlases).
 *  APPROXIMATE    — supported by near-period panoramas or adjacent
 *                   dates (1907 LoC panorama, 1914 photographs), not by
 *                   exact 1913 drawings.
 *  RECONSTRUCTED  — photo-proportioned or interpretive. Every linear
 *                   dimension in the walkable campus is this class: the
 *                   1975 NRHP filing supplies bay and story counts, not
 *                   feet or meters, so nothing here is a surveyed
 *                   measurement.
 */

import type { Source } from './types'
import { getSources } from './sources'

export type SiteEvidence = 'documented' | 'approximate' | 'reconstructed'

export const SITE_EVIDENCE_META: Record<
  SiteEvidence,
  { label: string; className: string; title: string }
> = {
  documented: {
    label: 'Documented',
    className: 'border-[#7a8a4a] bg-[#eef0da] text-[#4a5a20]',
    title: 'Established directly by dated primary records — patents, 1913 papers, the NRHP nomination, Sanborn maps.',
  },
  approximate: {
    label: 'Approximate',
    className: 'border-[#4a6a8a] bg-[#e2ebf3] text-[#2f4a66]',
    title: 'Supported by near-period panoramas, retrospectives or adjacent dates — not by exact 1913 drawings.',
  },
  reconstructed: {
    label: 'Reconstruction',
    className: 'border-[#b08d57] bg-[#f7ecd4] text-[#7a5a20]',
    title: 'Photo-proportioned or interpretive. Never a surveyed measurement.',
  },
}

// ── Building chronology, 1900–1950 (§2) ─────────────────────────

/** How a chronology entry relates to the walkable 1913–1914 snapshot. */
export type ScenePresence =
  /** Shown in the 1913 yard/rooms as the working period. */
  | 'in-scene'
  /** Later (1914) structure shown ONLY as the photo-proportioned facade archetype. */
  | 'facade-archetype'
  /** Taught inside the Archive Corner only — never modeled outdoors. */
  | 'archive-only'

export interface ChronologyEntry {
  year: string
  place: string
  event: string
  evidence: SiteEvidence
  presence: ScenePresence
  sourceRefs: string[]
}

export const SCHENECTADY_CHRONOLOGY: ChronologyEntry[] = [
  {
    year: '1900',
    place: 'Steinmetz barn, 233 Liberty St.',
    event:
      'Charles P. Steinmetz’s barn / carriage house — the documented founding site of the GE Research Laboratory under Willis R. Whitney (director 1900–1932).',
    evidence: 'documented',
    presence: 'archive-only',
    sourceRefs: ['nrhp-ge-research-lab', 'sci-history-langmuir'],
  },
  {
    year: 'Feb 1901',
    place: 'Steinmetz barn',
    event: 'The barn burns. The laboratory moves into spaces inside the main GE Schenectady Works.',
    evidence: 'documented',
    presence: 'archive-only',
    sourceRefs: ['nrhp-ge-research-lab', 'sci-history-langmuir'],
  },
  {
    year: '1901–1913',
    place: 'Schenectady Works, 1 River Road',
    event:
      'Multi-story brick factory quarters along River Road with tall multi-pane daylight windows, heavy framing and plant rail tracks — the ACTUAL 1913 working period. Exact 1913 building numbers and room floor plans are a MISSING / GAP in the open records reviewed.',
    evidence: 'approximate',
    presence: 'in-scene',
    sourceRefs: ['loc-schenectady-panorama-1907', 'nrhp-ge-research-lab'],
  },
  {
    year: '1909',
    place: 'GE Research Laboratory',
    event:
      'Irving Langmuir joins the laboratory — hired by Whitney to study hot tungsten wires in vacuum and low-pressure gases, not to invent a lamp.',
    evidence: 'documented',
    presence: 'in-scene',
    sourceRefs: ['aip-langmuir', 'sci-history-langmuir'],
  },
  {
    year: '1908–1913',
    place: 'GE Research Laboratory',
    event:
      'William D. Coolidge’s ductile tungsten: process developed 1908–1910; U.S. patent 1,082,933 filed June 19, 1912 and granted December 30, 1913.',
    evidence: 'documented',
    presence: 'in-scene',
    sourceRefs: ['patent-us1082933a', 'si-coolidge-bio'],
  },
  {
    year: 'April 1913',
    place: 'GE Research Laboratory',
    event:
      'Langmuir files U.S. patent 1,180,159, Incandescent Electric Lamp — a coiled tungsten filament in purified, dry nitrogen or argon under pressure. Granted April 18, 1916; assigned to General Electric.',
    evidence: 'documented',
    presence: 'in-scene',
    sourceRefs: ['patent-us1180159a'],
  },
  {
    year: 'Oct 1913',
    place: 'AIEE',
    event:
      'Langmuir and J. A. Orange present “Tungsten Lamps of High Efficiency”: convection and conduction heat-loss measurements, and about 0.5 watts per mean horizontal candle on large nitrogen-filled lamps.',
    evidence: 'documented',
    presence: 'in-scene',
    sourceRefs: ['langmuir-orange-1913'],
  },
  {
    year: 'Late 1913',
    place: 'GE Mazda C',
    event:
      'First commercial gas-filled Mazda “C” lamps: 750 W and 1,000 W, nitrogen-filled, large spherical globes on long tubular necks with a mica heat-deflecting baffle above the stem.',
    evidence: 'documented',
    presence: 'in-scene',
    sourceRefs: ['lamptech-gasfilled', 'langmuir-orange-1913'],
  },
  {
    year: '1914',
    place: 'Building 5, Schenectady Works',
    event:
      'Building 5 completed — the oldest extant GE Research Laboratory building: 7-story red brick over a raised basement, 6 pilaster bays (12 windows) wide, about 6 bays deep, stone cornice bands, flat parapet, plus a 1-story hipped-roof brick gatehouse. Borderline / post-1913: it was under construction or just occupied when the Mazda C shipped.',
    evidence: 'documented',
    presence: 'facade-archetype',
    sourceRefs: ['nrhp-ge-research-lab'],
  },
  {
    year: '1914–1915',
    place: 'GE Mazda C',
    event:
      'Commercial scaling: 500 W / 400 W (mid-1914), 200 W / 300 W (late 1914), 100 W (1915); argon–nitrogen mixtures (about 85 % Ar / 15 % N₂ to suppress arcing) enabled by Linde / Claude cryogenic air separation.',
    evidence: 'documented',
    presence: 'archive-only',
    sourceRefs: ['lamptech-gasfilled', 'patent-us1180159a'],
  },
  {
    year: '1922–1925',
    place: 'Buildings 36 & 37',
    event:
      'Building 36 houses WGY radio (1922) and is labeled “Laboratory” on plant maps; Building 37 is built in 1925, its 36-ft rooftop GE monogram lit in May 1926. Research occupies Building 37 from 1925 to 1950.',
    evidence: 'documented',
    presence: 'archive-only',
    sourceRefs: ['nrhp-ge-research-lab'],
  },
  {
    year: '1932',
    place: 'Stockholm',
    event:
      'Irving Langmuir receives the Nobel Prize in Chemistry for surface chemistry that grew out of his lamp and thermionic filament work — the first industrial laboratory scientist so honored.',
    evidence: 'documented',
    presence: 'archive-only',
    sourceRefs: ['nobel-langmuir'],
  },
  {
    year: '1950',
    place: 'Niskayuna, NY',
    event: 'The research laboratory leaves downtown Schenectady for the new Niskayuna research campus.',
    evidence: 'documented',
    presence: 'archive-only',
    sourceRefs: ['nrhp-ge-research-lab'],
  },
]

// ── Claim-by-claim evidence for the walkable campus (§2, §9 Phase B) ──

export type SiteArea = 'lab' | 'glass' | 'shop' | 'yard'

export interface SiteClaim {
  area: SiteArea
  type: string
  evidence: SiteEvidence
  claim: string
  sourceRefs: string[]
}

export const SCHENECTADY_EVIDENCE: SiteClaim[] = [
  {
    area: 'lab',
    type: 'Existence and use',
    evidence: 'documented',
    claim:
      'The GE Research Laboratory worked inside the Schenectady Works from 1901; gas purification, filament physics, glass apparatus and prototype lamps were research work, not mass assembly (which belonged to Harrison, NJ and Nela Park).',
    sourceRefs: ['nrhp-ge-research-lab', 'aip-langmuir', 'lamptech-gasfilled'],
  },
  {
    area: 'lab',
    type: 'Architecture',
    evidence: 'approximate',
    claim:
      'Multi-story brick factory architecture with tall multi-pane daylight windows and plant rail tracks follows the 1907 panorama of the works. The exact 1913 building number and room plan are a documented gap.',
    sourceRefs: ['loc-schenectady-panorama-1907'],
  },
  {
    area: 'lab',
    type: 'Facade archetype',
    evidence: 'reconstructed',
    claim:
      'The research block’s facade is photo-proportioned from the NRHP #75001227 elevation photograph of Building 5 (1914): brick pilaster bays, paired windows per floor, stone cornice bands, flat parapet. Story count is reduced to fit the walkable yard; no linear dimension is a surveyed measurement.',
    sourceRefs: ['nrhp-ge-research-lab'],
  },
  {
    area: 'lab',
    type: 'Apparatus',
    evidence: 'documented',
    claim:
      'McLeod mercury gauge, liquid-air cold trap and heated copper-turnings oxygen scrubber follow Langmuir’s 1913 gas-handling practice: even traces of water vapor or oxygen ruined tungsten filaments. Bench layout is reconstructed.',
    sourceRefs: ['patent-us1180159a', 'langmuir-orange-1913', 'aip-langmuir'],
  },
  {
    area: 'lab',
    type: 'Lamp job',
    evidence: 'documented',
    claim:
      'Drawn tungsten wire wound into a single helix, mounted low in a spherical long-neck globe, exhausted while heated, filled with purified dry nitrogen and tipped off — the documented Mazda C route. Ratings and timings are compressed for play.',
    sourceRefs: ['patent-us1180159a', 'lamptech-gasfilled'],
  },
  {
    area: 'glass',
    type: 'Existence and use',
    evidence: 'documented',
    claim: 'Glass apparatus blowing and the exhaust / fill cycle were laboratory work at Schenectady.',
    sourceRefs: ['aip-langmuir', 'misci-ge-research-lab'],
  },
  {
    area: 'glass',
    type: 'Footprint and exact positions',
    evidence: 'reconstructed',
    claim:
      'The wing’s footprint, entrance, stem press and envelope rack are placed for circulation; the real 1913 rooms are not mapped in the reviewed records.',
    sourceRefs: ['loc-sanborn-schenectady-1900'],
  },
  {
    area: 'shop',
    type: 'Existence and use',
    evidence: 'documented',
    claim:
      'Coiled filaments require Coolidge’s drawn ductile tungsten (U.S. patent 1,082,933, granted December 30, 1913); winding on a mandrel is the documented step.',
    sourceRefs: ['patent-us1082933a', 'si-coolidge-bio'],
  },
  {
    area: 'shop',
    type: 'Footprint and exact positions',
    evidence: 'reconstructed',
    claim: 'The wire & tool shop footprint and winding bench placement are reconstructed for play.',
    sourceRefs: ['loc-sanborn-schenectady-1900'],
  },
  {
    area: 'yard',
    type: 'Site geography',
    evidence: 'documented',
    claim:
      'River Road, the Erie Canal, Mill Lane, the D. & H. C. Co. and N.Y.C. & H.R. rail lines and Kruesi Avenue bound the plant; the GE grounds were enclosed by a “High Fence” and left blank on the 1900 Sanborn key map.',
    sourceRefs: ['loc-sanborn-schenectady-1900'],
  },
  {
    area: 'yard',
    type: 'Plant railway',
    evidence: 'approximate',
    claim:
      'An internal plant railway connected the works (visible in the 1907 panorama). Its exact track alignment along this courtyard is reconstructed.',
    sourceRefs: ['loc-schenectady-panorama-1907'],
  },
  {
    area: 'yard',
    type: 'Mazda C demonstration standard',
    evidence: 'documented',
    claim:
      'The late-1913 Mazda C lamps were 750 W and 1,000 W nitrogen-filled units in large spherical long-neck globes with a mica baffle — about 0.5 W per mean horizontal candle (Langmuir & Orange, October 1913). The yard pole itself is interpretive.',
    sourceRefs: ['lamptech-gasfilled', 'langmuir-orange-1913'],
  },
  {
    area: 'yard',
    type: 'Dimensions and exact positions',
    evidence: 'reconstructed',
    claim:
      'Courtyard paving, gatehouse position, fence line, demonstration poles and conductor routes are reconstructed. Nothing outdoors represents Building 37 (1925), its 1926 rooftop monogram, the 1930s coiled-coil or Niskayuna (1950).',
    sourceRefs: ['nrhp-ge-research-lab'],
  },
]

// ── Archive Corner (§8, §9 Phase C.3) ────────────────────────────

export interface ArchiveCard {
  id: 'origin' | 'wire' | 'commercial' | 'later'
  era: string
  title: string
  body: string
  evidence: SiteEvidence
  sourceRefs: string[]
}

export const ARCHIVE_CORNER: ArchiveCard[] = [
  {
    id: 'origin',
    era: 'Origin · 1900–1901',
    title: 'Steinmetz’s barn',
    body:
      'The laboratory began in Charles P. Steinmetz’s barn and carriage house at 233 Liberty Street in 1900, under founding director Willis R. Whitney. It burned in February 1901 and moved into the main Schenectady Works — where Irving Langmuir joined it in 1909.',
    evidence: 'documented',
    sourceRefs: ['nrhp-ge-research-lab', 'sci-history-langmuir'],
  },
  {
    id: 'wire',
    era: 'Enabling wire · 1910–1913',
    title: 'Coolidge’s drawn tungsten',
    body:
      'William D. Coolidge’s ductile tungsten (process 1908–1910; U.S. patent 1,082,933 filed June 19, 1912, granted December 30, 1913) swaged a sintered ingot and hot-drew it through diamond dies. Only drawn wire could be wound into Langmuir’s tight single helix — U.S. patent 1,180,159, filed April 1913.',
    evidence: 'documented',
    sourceRefs: ['patent-us1082933a', 'patent-us1180159a'],
  },
  {
    id: 'commercial',
    era: 'Commercial follow-on · 1914–1915',
    title: 'From 1,000 W to 100 W',
    body:
      'The first Mazda “C” lamps of late 1913 were 750 W and 1,000 W nitrogen-filled street and commercial sizes. Through 1914–1915 the range grew down to 100–500 W, globes moved from spherical to pear-shaped, and argon–nitrogen mixtures (about 85 % argon) arrived as Linde and Claude air separation scaled.',
    evidence: 'documented',
    sourceRefs: ['lamptech-gasfilled', 'patent-us1180159a'],
  },
  {
    id: 'later',
    era: 'Later Schenectady era · 1925–1950',
    title: 'Building 37, the Nobel Prize, Niskayuna',
    body:
      'Building 37 (1925) with its 36-foot rooftop GE monogram, lit in May 1926, housed the laboratory from 1925 to 1950. Langmuir’s surface chemistry earned the 1932 Nobel Prize in Chemistry. In 1950 the laboratory left downtown Schenectady for Niskayuna — all recorded on the National Register nomination #75001227, and all kept out of the 1913 yard.',
    evidence: 'documented',
    sourceRefs: ['nrhp-ge-research-lab', 'nobel-langmuir'],
  },
]

// ── The outdoor 1913 Mazda C demonstration standard (§5.2, §9 C.1) ──

export const MAZDA_C_DEMO = {
  /** Documented late-1913 commercial ratings — the only wattages shown on the yard standards. */
  watts: [750, 1000] as const,
  fill: 'nitrogen',
  shape:
    'Large spherical glass globe on a long tubular neck; concentrated single-helix filament held low; mica heat-deflecting baffle above the stem.',
  reported: '≈ 0.5 W per mean horizontal candle (Langmuir & Orange, October 1913)',
  evidence: 'documented' as SiteEvidence,
  note: 'The demonstration pole is an interpretive setting for the documented lamp type.',
} as const

/** Every source the ledger cites, resolved — used by the records dialogs. */
export function schenectadySources(): Source[] {
  const ids = new Set<string>()
  for (const entry of SCHENECTADY_CHRONOLOGY) for (const id of entry.sourceRefs) ids.add(id)
  for (const claim of SCHENECTADY_EVIDENCE) for (const id of claim.sourceRefs) ids.add(id)
  for (const card of ARCHIVE_CORNER) for (const id of card.sourceRefs) ids.add(id)
  return getSources([...ids])
}
