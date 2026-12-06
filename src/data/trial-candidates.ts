/**
 * Trial candidates — the raw materials of the Filament Trials game.
 *
 * This game mixes documented materials and a later recollection.
 * Bake tuning, brightness and burn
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

export const TRIAL_CATEGORIES = ['Threads & fibers', 'Papers & synthetics', 'Woods & tinder', 'Pastes & metals', 'Minerals & oxides'] as const
export type TrialCategory = (typeof TRIAL_CATEGORIES)[number]
export type TrialProfile = 'dark' | 'burnt-leads' | 'mica' | 'arc' | 'bake-break' | 'ntc' | 'oxide'

export const SEPTEMBER_OXIDES = [
  { id: 'magnesia', name: 'Magnesia', color: '#ddd0b5' },
  { id: 'glucina', name: 'Glucina', color: '#d7d0c4' },
  { id: 'titanic-oxide', name: 'Titanic oxide', color: '#e1d9bc' },
  { id: 'zinc-oxide', name: 'Zinc oxide', color: '#eedac0' },
  { id: 'silica', name: 'Silica', color: '#b6aa96' },
  { id: 'molybdenum-oxide', name: 'Molybdenum oxide', color: '#ccb57f' },
  { id: 'chromium-oxide', name: 'Chromium oxide', color: '#7a875b' },
] as const
export const OCTOBER_NO17_OHMS = [48, 40.5, 35] as const
export const NOVEMBER_NO40_OHMS = 40_000
export const DECEMBER_NTC_OHMS = [[295, 154], [300, 150]] as const

export interface TrialCandidate {
  id: string
  category: TrialCategory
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
  staged?: boolean
  profile?: TrialProfile
}

const [FIBERS, PAPERS, WOODS, PASTES, OXIDES] = TRIAL_CATEGORIES
const NO_RUNTIME = 'No historical burn time is recorded for this trial. The bake window, brightness and burn time are simulated.'

function notebookCandidate(id: string, name: string, category: TrialCategory, year: string, source: string, blurb: string, staged = false): TrialCandidate {
  const wood = category === WOODS
  const paper = category === PAPERS
  return {
    id, name, short: name, category, year, blurb, sourceRefs: [source], staged,
    accent: wood ? '#896139' : paper ? '#7b6955' : '#8a5a20',
    bakeSpeed: wood ? 0.3 : 0.34, bakeCenter: paper ? 0.65 : 0.61, bakeHalf: 0.065,
    enduranceHours: wood ? 48 : paper ? 31 : 41, brightness: wood ? 0.87 : 0.8, benchmarkNote: NO_RUNTIME,
  }
}

function oct27(id: string, name: string, category: TrialCategory, entry: number) {
  return notebookCandidate(id, name, category, '27 Oct 1879', 'rutgers-reel-33',
    `Batchelor recorded this as item ${entry} on the 27 October carbonization list (N-79-07-31, p. 117). ${NO_RUNTIME}`)
}

function oct22(id: string, name: string, category: TrialCategory, entry: number, note?: string, staged?: boolean) {
  const candidate = notebookCandidate(id, name, category, '22 Oct 1879', 'rutgers-batchelor-1831',
    `Item ${entry} in Batchelor’s 22 October lamp list. ${note ?? NO_RUNTIME}`, staged)
  return { ...candidate, benchmarkNote: note ?? NO_RUNTIME }
}

export const TRIAL_CANDIDATES: TrialCandidate[] = [
  {
    id: 'cotton-thread',
    name: 'Coats 6-cord No. 24 cotton thread',
    short: 'Cotton thread',
    category: FIBERS,
    year: '22 Oct 1879',
    blurb:
      'Batchelor’s No. 9 lamp used straight, uncoated Coats six-cord cotton thread. It burned for 13½ hours on 18 cells before the input was raised.',
    sourceRefs: ['rutgers-batchelor-1831'],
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
    category: WOODS,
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
    name: 'Red cedar shavings',
    short: 'Red cedar shavings',
    category: WOODS,
    year: '27 Oct 1879',
    blurb:
      'Batchelor listed red cedar shavings as item 12 on the 27 October carbonization list (N-79-07-31, p. 117).',
    sourceRefs: ['rutgers-reel-33'],
    accent: '#9a6a42',
    bakeSpeed: 0.32,
    bakeCenter: 0.58,
    bakeHalf: 0.06,
    enduranceHours: 62,
    brightness: 0.9,
    benchmarkNote:
      NO_RUNTIME,
  },
  {
    id: 'cardboard',
    name: 'Carbonized Bristol Cardboard',
    short: 'Bristol cardboard',
    category: PAPERS,
    year: 'Nov 1879',
    blurb:
      'On 16 November, Francis Upton described a carbonized cardboard horseshoe as the first lamp that answered the team’s purpose. Its burn time here is simulated.',
    sourceRefs: ['rutgers-carbon-filament'],
    accent: '#6a5a3a',
    bakeSpeed: 0.36,
    bakeCenter: 0.7,
    bakeHalf: 0.055,
    enduranceHours: 38,
    brightness: 0.8,
    benchmarkNote:
      'Upton’s November account describes a promising cardboard lamp. This trial’s endurance is simulated.',
  },
  {
    id: 'horsehair',
    name: 'Carbonized Beard Hair',
    short: 'Beard hair',
    category: FIBERS,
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
    category: PASTES,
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
  { ...oct22('tarred-thread', 'Thread rubbed with tarred lampblack', FIBERS, 2, 'Batchelor noted one lamp at roughly 22 candles on 18 cells. Upton recorded burnt lead wires on another coated thread.', true), profile: 'burnt-leads' },
  oct22('plaited-six', 'Plaited six-strand thread', FIBERS, 5),
  oct22('eight-strand-cord', '200s six-cord, eight strands', FIBERS, 8),
  notebookCandidate('clark-cord', 'Clark’s 300s three-cord, five strands', FIBERS, '28 Oct 1879', 'rutgers-reel-33', 'Lamp No. 20 changed shape but remained intact (N-79-07-31, p. 123).'),
  { ...notebookCandidate('oct28-no17', '200s thread No. 17', FIBERS, '28 Oct 1879', 'rutgers-october-no17',
    `Batchelor recorded ${OCTOBER_NO17_OHMS.join(' → ')} Ω before No. 17 broke at three gas jets (N-79-07-31, pp. 119–123).`),
    profile: 'ntc', benchmarkNote: `No. 17 · ${OCTOBER_NO17_OHMS.join(' → ')} Ω · broke at 3 gas jets.` },
  { ...oct22('boiling-tar-cotton', 'Cotton soaked in boiling tar', FIBERS, 11, 'Batchelor wrote that all these samples broke in carbonizing.', true), profile: 'bake-break' },
  oct27('cotton-lampwick', 'Cotton lampwick', FIBERS, 17),
  { ...oct27('fish-line', 'Fish line', FIBERS, 14), sourceRefs: ['rutgers-reel-33', 'rutgers-batchelor-1831'],
    blurb: 'Fish line appears as October 22 item 4 and October 27 item 14.' },
  oct27('flax', 'Bagging flax', FIBERS, 20),
  oct27('coconut', 'Coconut hair & shell', FIBERS, 4),
  { ...oct22('soft-paper', 'Soft paper', PAPERS, 3, 'At 1½ gas jets a lead wire melted. Batchelor suspected conduction across the mica.'), profile: 'mica' },
  oct22('tarred-paper', 'Tar-saturated soft paper', PAPERS, 6, undefined, true),
  oct27('drawing-paper-1', 'Drawing paper No. 1', PAPERS, 5),
  oct27('architect-paper', 'Architects’ drawing paper', PAPERS, 6),
  oct27('drawing-paper-30-3', 'Drawing paper sample 30-3', PAPERS, 7),
  oct27('drawing-paper-3', 'Drawing paper sample 3', PAPERS, 8),
  oct27('tissue-string', 'Tissue paper string', PAPERS, 16),
  { ...oct22('october-cardboard', 'Cardboard No. 10', PAPERS, 10, 'The notebook compares its output to one gas jet and records a small arc.'), profile: 'arc' },
  { ...notebookCandidate('card-no40', 'Three-inch card No. 40', PAPERS, '10 Nov 1879', 'rutgers-november-no40', 'Batchelor recorded 40,000 Ω (N-79-07-31, p. 135).'),
    profile: 'dark', benchmarkNote: 'Batchelor recorded excessive resistance of 40,000 Ω.' },
  { ...oct27('vulcanized-fibre', 'Vulcanized fibre', PAPERS, 1), sourceRefs: ['rutgers-reel-33', 'rutgers-batchelor-1831'],
    blurb: 'Vulcanized fibre heads both the 22 October lamp list and the 27 October carbonization list.' },
  oct27('celluloid', 'Celluloid', PAPERS, 2),
  oct27('boxwood', 'Boxwood shavings', WOODS, 3),
  oct27('spruce', 'Spruce shavings', WOODS, 9),
  oct27('hickory', 'Hickory shavings', WOODS, 10),
  oct27('bay-wood', 'Bay wood shavings', WOODS, 11),
  oct27('rosewood', 'Rosewood', WOODS, 13),
  oct27('maple', 'Maple shavings', WOODS, 15),
  oct27('punk', 'Punk', WOODS, 18),
  oct27('cork', 'Cork', WOODS, 19),
  oct22('lampblack-lime', 'Tarred lampblack with lime', PASTES, 7, 'Batchelor describes a straight .020-inch sample of tarred lampblack mixed with finely divided lime.', true),
  notebookCandidate('tar-lampblack', 'Tar and lampblack spiral', PASTES, '21 Oct 1879', 'rutgers-batchelor-1830', 'Batchelor records spiral failures separately from the staged straight-carbon trial. This screening applies that heating schedule as a simulation.', true),
  ...SEPTEMBER_OXIDES.map(({ id, name, color }): TrialCandidate => ({
    ...notebookCandidate(id, name, OXIDES, '24 Sept 1879', 'rutgers-september-oxides',
      `${name} appears in the September notebook’s oxide list. This rig simulates a coated platinum-iridium spiral.`),
    sourceRefs: ['rutgers-september-oxides', 'us-219628'], accent: color, profile: 'oxide',
  })),
]

export function trialCandidateDef(id: string | null): TrialCandidate {
  return TRIAL_CANDIDATES.find((c) => c.id === id) ?? TRIAL_CANDIDATES[0]
}
