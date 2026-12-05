/**
 * Filament materials — the Materials Lab.
 *
 * Five filaments can be fitted to the 1879 lamp, each with its own
 * physics (FilamentSpec) and its own historical story. Carbonized cotton
 * thread is the documented 22 Oct 1879 lamp: its
 * resistance anchors (113 Ω → ≈140 Ω) are HISTORICAL measurements from
 * Edison's notebook. The other four carry SIMULATED properties chosen
 * to demonstrate WHY history picked carbon, then bamboo, then tungsten:
 *
 *  - cotton thread (Oct 1879): straight filament; 13½ hours before the
 *    battery was increased and the bulb cracked about an hour later.
 *  - Bristol board (Dec 1879): the demonstration lamp and default specimen.
 *  - bamboo (1880): later material preview; the live properties are simulated.
 *  - platinum (1878): Edison's metal-filament attempt — LOW resistance
 *    drew ruinous current; it burns even at the 1879 nominal voltage.
 *  - drawn tungsten (1904): the next era — hot, white, durable, and a
 *    dramatic cold-start current surge from its tiny cold resistance.
 */

import type { FilamentSpec } from '@/lib/explorer-physics'

export type FilamentMaterialId = 'bristol-board' | 'carbon-thread' | 'carbon-bamboo' | 'platinum' | 'tungsten'

export interface FilamentMaterialDef {
  id: FilamentMaterialId
  name: string
  /** Compact label for the picker buttons. */
  short: string
  /** Year badge — when this filament mattered. */
  year: string
  /** 'historical' = documented anchors; 'simulated' = educational approximation. */
  kind: 'historical' | 'simulated'
  sourceRefs: string[]
  /** One-sentence story shown under the picker. */
  blurb: string
  /** Toast line when installed. */
  swapNote: string
  /** Accent hex for the picker selection ring. */
  accent: string
  /** 3D look of the filament body (unlit). */
  body: { color: string; metalness: number; roughness: number }
  spec: FilamentSpec
}

export const BRISTOL_BOARD: FilamentMaterialDef = {
  id: 'bristol-board',
  name: 'Carbonized Bristol Board',
  short: 'Bristol board',
  year: 'Dec 1879',
  kind: 'simulated',
  sourceRefs: ['si-nmah-705033', 'rutgers-december-muffle'],
  blurb: 'The December demonstration specimen uses a carbonized Bristol-board arch with platinum connections. The live electrical readings are simulated.',
  swapNote: 'December Bristol-board specimen fitted.',
  accent: '#895a2d',
  body: { color: '#2c2018', metalness: 0.07, roughness: 0.76 },
  spec: {
    rCold: 245, rHot: 161, operatingPower: (110 * 110) / 161,
    stressThreshold: 1.12, stressCap: 1.5, stressSeconds: 5.4, stressScale: 0.9,
    glowBias: 0, brightnessScale: 1, kelvinNominal: 2300, kelvinHot: 6500,
  },
}

export const FILAMENT_MATERIALS: FilamentMaterialDef[] = [
  {
    id: 'carbon-thread',
    name: 'Carbonized Cotton Thread',
    short: 'Cotton thread',
    year: 'Oct 1879',
    kind: 'historical',
    sourceRefs: ['rutgers-carbon-filament'],
    blurb:
      'October 22 experiment: a straight carbonized cotton thread. After 13½ hours the battery was increased; the bulb cracked about an hour later.',
    swapNote: 'Original filament refitted — carbonized cotton thread, as on 22 October 1879.',
    accent: '#8a5a20',
    body: { color: '#241c16', metalness: 0.1, roughness: 0.7 },
    spec: {
      rCold: 113,
      rHot: 140,
      operatingPower: (110 * 110) / 140,
      stressThreshold: 1.08,
      stressCap: 1.5,
      stressSeconds: 4.5,
      stressScale: 1,
      glowBias: 0,
      brightnessScale: 1,
      kelvinNominal: 2350,
      kelvinHot: 6500,
    },
  },
  BRISTOL_BOARD,
  {
    id: 'carbon-bamboo',
    name: 'Carbonized Bamboo',
    short: 'Bamboo',
    year: '1880',
    kind: 'simulated',
    sourceRefs: ['rutgers-chronology-1871-1880'],
    blurb:
      'Later preview: Rutgers dates Edison’s first bamboo-filament lamp tests to 19 July 1880. The behavior on this 1879 bench is simulated.',
    swapNote: 'Carbonized bamboo fitted — a later 1880 material preview on this 1879 bench.',
    accent: '#7a6a2a',
    body: { color: '#2a2118', metalness: 0.1, roughness: 0.75 },
    spec: {
      rCold: 122,
      rHot: 150,
      operatingPower: (110 * 110) / 150,
      stressThreshold: 1.14,
      stressCap: 1.5,
      stressSeconds: 6,
      stressScale: 0.75,
      glowBias: -0.05,
      brightnessScale: 0.95,
      kelvinNominal: 2200,
      kelvinHot: 6200,
    },
  },
  {
    id: 'platinum',
    name: 'Platinum Wire',
    short: 'Platinum',
    year: '1878',
    kind: 'simulated',
    sourceRefs: ['rutgers-platinum-filament'],
    blurb:
      'Edison tried platinum before returning to carbon. This model gives it low resistance and simulated runaway heating — watch the current meter.',
    swapNote: 'Platinum fitted — mind the current meter: low resistance runs it dangerously hot, even at the 110 V model reference.',
    accent: '#7a8a94',
    body: { color: '#b8bcc2', metalness: 0.85, roughness: 0.35 },
    spec: {
      rCold: 24,
      rHot: 30,
      operatingPower: 281,
      stressThreshold: 1.02,
      stressCap: 1.5,
      stressSeconds: 4.5,
      stressScale: 1.6,
      glowBias: 0.12,
      brightnessScale: 1.25,
      coldColor: [0.72, 0.75, 0.78],
      kelvinNominal: 2900,
      kelvinHot: 7000,
    },
  },
  {
    id: 'tungsten',
    name: 'Drawn Tungsten',
    short: 'Tungsten',
    year: '1904',
    kind: 'simulated',
    sourceRefs: ['si-nmah-1248859'],
    blurb:
      'A preview of the next era. Drawn tungsten runs hotter and whiter, shrugs off overload — and surges a huge cold-start current when switched.',
    swapNote: 'Tungsten fitted — 1904 technology on an 1879 bench. Expect a cold-start current surge.',
    accent: '#5a7a6a',
    body: { color: '#6a6d72', metalness: 0.9, roughness: 0.3 },
    spec: {
      rCold: 14,
      rHot: 200,
      operatingPower: 60.5,
      stressThreshold: 1.22,
      stressCap: 1.38,
      stressSeconds: 4.5,
      stressScale: 1,
      glowBias: 0.22,
      brightnessScale: 1.1,
      coldColor: [0.58, 0.6, 0.64],
      kelvinNominal: 2850,
      kelvinHot: 7500,
    },
  },
]

export const DEFAULT_FILAMENT: FilamentMaterialId = 'bristol-board'

export function isFilamentMaterialId(v: string | null): v is FilamentMaterialId {
  return FILAMENT_MATERIALS.some((m) => m.id === v)
}

/** Resolve a material id with a safe fallback to the documented 1879 lamp. */
export function filamentDef(id: FilamentMaterialId | string | null): FilamentMaterialDef {
  return FILAMENT_MATERIALS.find((m) => m.id === id) ?? FILAMENT_MATERIALS[0]
}
