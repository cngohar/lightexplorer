/**
 * schenectady-layout — the 1913 GE Schenectady Works campus constants for
 * the Langmuir era, parallel to menlo/menlo-layout.ts.
 *
 * PATH 2 of LANGMUIR-1913-RESEARCH.md §9 Phase B: the 1914 Sanborn sheets
 * and the NRHP #75001227 nomination were checked and supply bay and story
 * counts but NO linear feet or meters (Item 10 is blank), so every figure
 * below is a PHOTO-PROPORTIONED RECONSTRUCTION — a scene proportion derived
 * from the Building 5 elevation photograph — never a surveyed measurement.
 *
 * Walkable topology is unchanged: the three research buildings keep their
 * campus-layout.ts footprints, doors and aisle so every route in
 * campus-scenarios.test.ts stays valid. What changes is what the visitor
 * SEES around that topology: multi-story brick facades, the works yard
 * with its plant railway, the gatehouse, and the 1913 Mazda C standards.
 *
 * Anachronism guardrails (§2, §10): Building 37 (1925), its 1926 rooftop
 * GE monogram, the 1930s coiled-coil and Niskayuna (1950) never appear
 * here — they live in the Archive Corner (data/schenectady-site.ts).
 */

import { BUILDINGS, BUILDING_IDS, LIMIT, canWalk, type Building } from '../edison/campus-layout'
import { SCHENECTADY_CHRONOLOGY, type SiteEvidence } from '@/data/schenectady-site'

export interface FacadeArchetype {
  /** Stories drawn on the facade (the walkable ground floor + upper floors). */
  stories: number
  /** Scene height per story — photo-proportioned, not measured. */
  storyHeight: number
  /** Brick pilaster bays across the front (NRHP photograph form: 6). */
  bays: number
  /** Tall multi-pane windows per bay (NRHP photograph form: 2 → 12 wide). */
  windowsPerBay: number
  archetype: string
  evidence: SiteEvidence
}

/**
 * Facade archetypes. The research block reads as the taller Building 5
 * type (1914, photo-proportioned); the wings are two-story brick works
 * blocks in the same vocabulary. Story counts are deliberately reduced
 * from Building 5's seven to keep the yard readable — the records say so.
 */
export const FACADES: Record<Building, FacadeArchetype> = {
  lab: {
    stories: 3,
    storyHeight: 3.15,
    bays: 6,
    windowsPerBay: 2,
    archetype: 'Building 5 / Schenectady Works research block (1914 type, photo-proportioned)',
    evidence: 'reconstructed',
  },
  glass: {
    stories: 2,
    storyHeight: 3.15,
    bays: 6,
    windowsPerBay: 2,
    archetype: 'Schenectady Works brick wing (1907 panorama type, photo-proportioned)',
    evidence: 'reconstructed',
  },
  shop: {
    stories: 2,
    storyHeight: 3.15,
    bays: 6,
    windowsPerBay: 2,
    archetype: 'Schenectady Works brick wing (1907 panorama type, photo-proportioned)',
    evidence: 'reconstructed',
  },
}

export function facadeHeight(id: Building) {
  return FACADES[id].stories * FACADES[id].storyHeight
}

/** Windows per floor across the front — must equal the NRHP count for Building 5 (12). */
export function facadeWindows(id: Building) {
  return FACADES[id].bays * FACADES[id].windowsPerBay
}

/** Stone cornice bands and light lintels above the top floor (NRHP photograph form). */
export const STONE = { band: '#b9a78c', sill: '#a8977d', trim: '#8f7a63' }
/** Raised basement band (Building 5 sits over a raised basement). */
export const BASEMENT = { height: 0.62, color: '#6e6659' }

/** 1-story hipped-roof brick gatehouse beside the front courtyard (NRHP photograph form). */
export const GATEHOUSE = { x: 25.0, z: 10.2, w: 3.3, d: 2.9, h: 2.75, roof: 1.05 }

/** Internal plant railway along the far edge of the yard (1900 key map / 1907 panorama). */
export const RAIL_SPUR = { z: 19.3, from: -26, to: 26, gauge: 1.15, sleepers: 44 }
/** The “High Fence” around the GE grounds (1900 Sanborn key map). */
export const PERIMETER_FENCE = { z: 21.4, from: -27, to: 27, height: 2.5, posts: 28 }
/** Brick courtyard paving in front of the doors — matches the yard path block in CampusScene. */
export const COURTYARD = { z: 8.36, width: 42.7, depth: 3.7 }
/**
 * Two 1913 Mazda C demonstration standards flanking the courtyard's ends
 * (750 W / 1,000 W, nitrogen). They stand just outside the walkable yard
 * (LIMIT.x 20.75) and clear of every building footprint, so no route or
 * free walk passes through a pole.
 */
export const MAZDA_C_STANDARDS = [
  { x: -21.1, z: 8.0, watts: 750 },
  { x: 21.1, z: 8.0, watts: 1000 },
] as const
/**
 * Archive Corner exhibit wall — lab-local coordinates, centered on the
 * Research Laboratory's back wall (inner face z −5.80) between the two
 * windows at x ±3.95. The visitor walks up to ARCHIVE_SPOT (inside the
 * aisle, AISLE.far = −5.18) and the records open on the archive section.
 */
export const ARCHIVE_WALL = { x: 0, y: 1.72, z: -5.77, w: 3.6, h: 1.55 }
export const ARCHIVE_SPOT = { x: 0, z: -4.55 }
/**
 * Lab-local stations on the 1913 lab's west side, where the filament bench
 * (moved to the shop) and the vacuum bench (moved to the glass wing) stood:
 * the vacuum/gas apparatus bench and the Mazda B vs C comparison table.
 */
export const APPARATUS_BENCH = { x: -4.05, z: -0.95, w: 1.9, d: 0.8, top: 0.78 }
export const MAZDA_RACK = { x: -4.05, z: 1.6, top: 0.78 }

/** Facade archetype for the records notebook. */
export function facadeNote(id: Building) {
  const f = FACADES[id]
  return `${f.archetype}: ${f.stories} stories × ${f.storyHeight} m (scene), ${f.bays} bays × ${f.windowsPerBay} windows, ${facadeHeight(id).toFixed(2)} m tall — photo-proportioned, not measured.`
}

/**
 * Guardrail used by the test suite: nothing dated 1922 or later may be
 * placed in the walkable 1913 scene (Building 36/37, the 1926 monogram,
 * the 1930s coiled-coil, Niskayuna 1950).
 */
export function chronologyIsAnachronismFree() {
  return SCHENECTADY_CHRONOLOGY.every((entry) => {
    const year = entryYear(entry)
    return year === null || year < 1922 || entry.presence === 'archive-only'
  })
}

/** First four-digit year in a chronology label (“April 1913” → 1913, “1914–1915” → 1914). */
export function entryYear(entry: { year: string }) {
  const match = /\d{4}/.exec(entry.year)
  return match ? Number(match[0]) : null
}

/** Building footprints (12 × 12 m, campus-layout) with a 0.3 m margin. */
export function outsideEveryBuilding(x: number, z: number) {
  return BUILDING_IDS.every((id) => Math.abs(x - BUILDINGS[id].x) > 6.3 || Math.abs(z - BUILDINGS[id].z) > 6.3)
}

/**
 * Guardrail used by the test suite: the yard's fixed structures (rail
 * spur, perimeter fence, gatehouse, Mazda C standards) all sit outside
 * the walkable yard and clear of every building footprint, so every
 * campus route stays valid and no visitor walks through a pole.
 */
export function yardStructuresAreOffPath() {
  const gateClear = (Math.abs(GATEHOUSE.x) - GATEHOUSE.w / 2 > LIMIT.x || GATEHOUSE.z - GATEHOUSE.d / 2 > LIMIT.z)
    && outsideEveryBuilding(GATEHOUSE.x, GATEHOUSE.z)
  return [
    gateClear,
    RAIL_SPUR.z - 0.6 > LIMIT.z,
    PERIMETER_FENCE.z > RAIL_SPUR.z + 1,
    ...MAZDA_C_STANDARDS.map((s) =>
      outsideEveryBuilding(s.x, s.z)
      && !(canWalk({ x: s.x, z: s.z }, false) || canWalk({ x: s.x, z: s.z }, true))
      && s.z < COURTYARD.z + COURTYARD.depth / 2 + 4),
  ].every(Boolean)
}
