/**
 * Trial candidates — the raw materials of the Filament Trials game.
 *
 * This game mixes documented materials, a later recollection, and an
 * explicitly marked gameplay stand-in. Bake tuning, brightness and burn
 * life are simulation values; candidate notes and source links carry the
 * historical record where it is known.
 *
 * Gameplay model (per candidate):
 *  - bakeSpeed / bakeCenter / bakeHalf — the carbonization step: holding
 *    the furnace button sweeps the strip 0→1; releasing inside the
 *    cherry-red window bakes a sound filament, releasing early leaves
 *    it brittle, letting it run past the window crumbles it to powder.
 *  - enduranceHours — simulated rig-hours a PERFECT bake survives at
 *    the 110 V model setting (before flicker luck).
 *  - brightness — relative light output; drives the lab's glow and the
 *    observer's notes.
 *  - benchmarkNote — historical context or an explicit note that a
 *    gameplay result has no documented historical runtime.
 */

export type TrialCandidateId =
  | 'cotton-thread'
  | 'bamboo-splint'
  | 'cedar-splint'
  | 'cardboard'
  | 'horsehair'
  | 'platinum-wire'

export interface TrialCandidate {
  id: TrialCandidateId
  name: string
  short: string
  /** Historical date, later recollection, or explicit simulation label. */
  year: string
  blurb: string
  sourceRefs: string[]
  /** Accent hex for the selection ring. */
  accent: string
  /** Furnace strip sweep rate while held (fraction per second —
 *  deliberately slow: the full journey reads as a leisurely ~3 s so
 *  the cherry-red window is an aim, not a reflex). */
  bakeSpeed: number
  /** Cherry-red window center and half-width on the 0…1 strip. */
  bakeCenter: number
  bakeHalf: number
  /** Simulated accelerated rig-hours at the 110 V model setting. */
  enduranceHours: number
  /** Relative light output (visual + flavor). */
  brightness: number
  benchmarkNote: string
}

export const TRIAL_CANDIDATES: TrialCandidate[] = [
  {
    id: 'cotton-thread',
    name: 'Carbonized Cotton Thread',
    short: 'Cotton thread',
    year: 'Oct 1879',
    blurb:
      'The documented 22 October 1879 specimen was a straight carbonized cotton thread, not the later horseshoe-shaped demonstration lamp.',
    sourceRefs: ['rutgers-carbon-filament'],
    accent: '#8a5a20',
    bakeSpeed: 0.3,
    bakeCenter: 0.62,
    bakeHalf: 0.075,
    enduranceHours: 80,
    brightness: 1.0,
    benchmarkNote:
      'Historical record: after 13½ hours the team increased the battery input; the bulb cracked about an hour later. Your burn test is accelerated.',
  },
  {
    id: 'bamboo-splint',
    name: 'Carbonized Bamboo Splint',
    short: 'Bamboo',
    year: '1880 preview',
    blurb:
      'Bamboo was tested later: Rutgers dates Edison’s first bamboo-filament lamp tests to 19 July 1880. This is an 1880 preview on the 1879 trials bench.',
    sourceRefs: ['rutgers-chronology-1871-1880'],
    accent: '#7a6a2a',
    bakeSpeed: 0.28,
    bakeCenter: 0.6,
    bakeHalf: 0.06,
    enduranceHours: 260,
    brightness: 0.95,
    benchmarkNote:
      'The first bamboo lamp tests came in July 1880. No 1,200-hour lifetime is claimed here; burn life and bake behavior are simulated.',
  },
  {
    id: 'cedar-splint',
    name: 'Cedar (gameplay stand-in)',
    short: 'Cedar stand-in',
    year: 'Gameplay stand-in',
    blurb:
      'Edison’s October material search included a variety of woods; this cedar specimen is a gameplay stand-in, not a documented candidate with a known result.',
    sourceRefs: ['rutgers-carbon-filament'],
    accent: '#9a6a42',
    bakeSpeed: 0.32,
    bakeCenter: 0.58,
    bakeHalf: 0.06,
    enduranceHours: 62,
    brightness: 0.9,
    benchmarkNote:
      'No specific cedar specimen or lifetime is asserted. The bake window, brightness and burn life are simulation values.',
  },
  {
    id: 'cardboard',
    name: 'Carbonized Bristol Cardboard',
    short: 'Cardboard',
    year: 'Nov 1879',
    blurb:
      'A 16 November notebook entry describes a carbonized cardboard horseshoe as the first lamp that answered the team’s purpose. The record does not give an exact burn time.',
    sourceRefs: ['rutgers-carbon-filament'],
    accent: '#6a5a3a',
    bakeSpeed: 0.36,
    bakeCenter: 0.7,
    bakeHalf: 0.055,
    enduranceHours: 38,
    brightness: 0.8,
    benchmarkNote:
      'The November notebook describes a promising cardboard lamp but gives no exact lifetime. This game’s endurance is simulated.',
  },
  {
    id: 'horsehair',
    name: 'Carbonized Beard Hair',
    short: 'Beard hair',
    year: 'Undated recollection',
    blurb:
      'In a later recollection, Edison describes trying hair from Mackenzie’s red beard. The account does not date the experiment or give a burn time.',
    sourceRefs: ['cosmopolitan-beard-recollection'],
    accent: '#5a4a42',
    bakeSpeed: 0.33,
    bakeCenter: 0.55,
    bakeHalf: 0.05,
    enduranceHours: 12,
    brightness: 0.7,
    benchmarkNote:
      'This is an undated anecdote, not a dated notebook trial. Its bake response and lifetime in this game are simulated.',
  },
  {
    id: 'platinum-wire',
    name: 'Platinum Wire',
    short: 'Platinum',
    year: 'Early metal tests',
    blurb:
      'Platinum was among Edison’s early lamp materials. The behavior and burn life shown on this 1879 bench are simulated.',
    sourceRefs: ['rutgers-platinum-filament'],
    accent: '#7a8a94',
    bakeSpeed: 0.3,
    bakeCenter: 0.62,
    bakeHalf: 0.08,
    enduranceHours: 8,
    brightness: 1.7,
    benchmarkNote:
      'This candidate has no burn-time benchmark here. Its bake response and lifetime are illustrative simulation values.',
  },
]

export function trialCandidateDef(id: string | null): TrialCandidate {
  return TRIAL_CANDIDATES.find((c) => c.id === id) ?? TRIAL_CANDIDATES[0]
}
