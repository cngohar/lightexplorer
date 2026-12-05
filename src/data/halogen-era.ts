/**
 * 1959 GE Quartzline Tungsten-Halogen Era — data, catalog ratings,
 * inspectable parts, and guided tour (anchored to docs/1959-halogen/HALOGEN-ERA-RESEARCH.md).
 */

export type HalogenMode = 'baseline' | 'iodine'

export const HALOGEN_SOURCES = [
  'si-halogen-timeline',
  'si-halogen-invent20',
  'si-halogen-cycle',
  'patent-us2883571a',
  'patent-us3208812a',
  'ge-1960-quartzline',
]

/** GE 1960 Quartzline catalog manufacturer specifications (pp. 36–37). */
export const HALOGEN_RATING = {
  model: '500T3Q/CL',
  watts: 500,
  volts: 120,
  lengthInches: '4⅝',
  ratedLifeHours: 2000,
  quartzLineLpw: 21,
  ps40Lpw: 17.5,
} as const

export const HALOGEN_MODES = {
  baseline: {
    name: '1951 Quartz Baseline',
    short: 'Inert fill only',
    description:
      'Compact fused-quartz tube with argon fill and no iodine. Evaporated tungsten condenses on the nearby hot wall and darkens it (accelerated simulation).',
  },
  iodine: {
    name: '1959 GE Quartzline (500T3Q/CL)',
    short: 'Iodine + argon fill',
    description:
      'Trace iodine reacts with tungsten near the warm quartz wall and returns it to the filament, keeping the envelope clear. Higher filament temperature and fill pressure raise GE’s catalog rating to 21 lm/W vs. 17.5 lm/W for a 500 W PS-40.',
  },
} satisfies Record<HalogenMode, { name: string; short: string; description: string }>

export const HALOGEN_TOUR = [
  {
    tag: '1950–1951 · Quartz heat lamps',
    title: 'A compact tube blackens quickly',
    text: 'GE’s Nela Park team explored small fused-quartz tubes that could survive high heat. Without a chemical cycle, tungsten boiling off the filament condensed on the close quartz wall and darkened it.',
    pose: [1.35, 2.0, 2.85, 0, 1.32, 0.06] as [number, number, number, number, number, number],
  },
  {
    tag: '1953 · Fridrich & Wiley',
    title: 'Iodine turns the wall clear',
    text: 'Elmer Fridrich and Emmett Wiley introduced a small amount of iodine inside a quartz tube. Tungsten reacted near the warm wall and cycled back toward the hot coil instead of coating the glass—though early trials were erratic.',
    pose: [0.22, 1.68, 1.78, 0, 1.32, 0.06] as [number, number, number, number, number, number],
  },
  {
    tag: '1954–1956 · Zubler & Mosby',
    title: 'Impurity control makes it repeatable',
    text: 'Chemist Edward Zubler and engineer Frederick Mosby traced those early failures to impurities in the wire and tube. Tighter tungsten purity and assembly controls turned a delicate bench discovery into pilot production.',
    pose: [-0.85, 1.72, 1.95, 0, 1.32, 0.06] as [number, number, number, number, number, number],
  },
  {
    tag: '1957–1959 · Quartzline 500T3Q/CL',
    title: 'From aircraft markers to general lighting',
    text: 'After 1957 wing-tip marker lamps, GE announced the 500-watt, 120-volt Quartzline 500T3Q/CL in 1959—a narrow 4⅝-inch T-3 quartz tube with an axial C-8 coil and recessed single-contact ends.',
    pose: [1.15, 1.85, 2.35, 0, 1.32, 0.06] as [number, number, number, number, number, number],
  },
  {
    tag: 'What changed & what did not',
    title: 'Still an incandescent tungsten lamp',
    text: 'Halogen is not a fluorescent discharge, and the iodine cycle itself does not create extra efficiency. The cycle prevents wall blackening, while higher filament temperature and fill pressure allow GE’s catalog rating of 21 lm/W versus 17.5 lm/W for a 500 W PS-40.',
    pose: [1.35, 2.0, 2.85, 0, 1.32, 0.06] as [number, number, number, number, number, number],
  },
]
