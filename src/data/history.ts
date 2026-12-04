import type { BuildStep, HistoricalEvent, LampSimulationConfig } from './types'

/**
 * Historical timeline used inside the laboratory (plan §2, §27).
 * Facts marked 'historical' trace to the source registry.
 * Reconstructed/animated visuals are labeled as such in the UI.
 */
export const HISTORY_EVENTS: HistoricalEvent[] = [
  {
    id: 'early-experiments',
    date: 'Early 1800s',
    year: 1809,
    title: 'Earlier Electric Light',
    shortDescription:
      'Inventors before Edison demonstrated electric light — incandescence was not a new idea in 1879.',
    detail:
      'Electric lighting was demonstrated by several earlier experimenters, and incandescent-lamp concepts existed before Edison. His achievement was making incandescent lighting practical — a long-lasting, economical lamp plus the generation, distribution, wiring and metering needed for real use.',
    flag: 'historical',
    sourceRefs: ['doe-history', 'si-lighting-revolution'],
    relatedComponents: ['carbon-filament'],
  },
  {
    id: 'oct-22-1879',
    date: '22 Oct 1879',
    year: 1879,
    title: 'Carbonized Cotton Thread',
    shortDescription:
      'A straight carbonized cotton thread glows in a vacuum. Charles Batchelor records 18 cells, about half candle power, and 113 Ω at the start.',
    detail:
      'Charles Batchelor’s 22 October 1879 notebook records a straight carbonized cotton-thread filament attached to platinum wires and tested in a vacuum with 18 carbon cells. It gave about half candle power; resistance started at 113 Ω and later rose to about 140 Ω. After 13½ hours the team added cells to raise the light; the bulb overheated and cracked about an hour later. The later Bristol-board horseshoe used for the December demonstration was a separate lamp. Animated values beyond these recorded observations are simulated.',
    flag: 'historical',
    sourceRefs: ['rutgers-carbon-filament'],
    relatedComponents: ['carbon-filament', 'platinum-wires', 'glass-stem'],
  },
  {
    id: 'dec-31-1879',
    date: '31 Dec 1879',
    year: 1879,
    title: 'The Menlo Park Demonstration',
    shortDescription:
      'Menlo Park opens to the public at night. Around 70 carbon-filament lamps light the grounds and buildings.',
    detail:
      'On 31 December 1879 Edison demonstrated an electric-lighting system at Menlo Park, not just a bulb. The Smithsonian’s surviving single-arch Bristol-board lamp is reported as one used in the demonstration; about 70 lamps illuminated the grounds and buildings. By this date Francis Upton was working as a mathematical and experimental assistant. This demonstration lamp was distinct from the straight cotton-thread specimen Batchelor recorded on 22 October.',
    flag: 'historical',
    sourceRefs: ['si-nmah-995925', 'si-nmah-704361', 'si-nmah-705033', 'rutgers-chronology-1871-1880'],
    relatedComponents: ['carbon-filament', 'glass-envelope'],
    demonstration: true,
  },
  {
    id: 'y1880',
    date: '1880',
    year: 1880,
    title: 'Improved Commercial Lamp',
    shortDescription:
      'The search for longer-lasting filaments continues — bamboo and other carbons follow the first lamp.',
    detail:
      'Through 1880 Edison\'s team improved the lamp and its manufacturing, testing filament materials for longer life. The goal was not just a lamp that worked, but a lamp that could be made and sold at scale.',
    flag: 'historical',
    sourceRefs: ['rutgers-carbon-filament', 'doe-history'],
    relatedComponents: ['carbon-filament'],
  },
  {
    id: 'y1881',
    date: '1881',
    year: 1881,
    title: 'The Screw Base Appears',
    shortDescription:
      'The familiar threaded base emerges in the continuing evolution of the lamp — after 1879.',
    detail:
      'The screw-base style lamp appears around 1881 as part of the continuing evolution of incandescent lamps. The 1879 demonstration lamp reconstructed here has no screw base: it is contacted by flat plates around its neck.',
    flag: 'historical',
    sourceRefs: ['si-screw-1881', 'si-nmah-995925'],
    relatedComponents: ['contact-plate-a', 'contact-plate-b', 'holder-interface'],
  },
  {
    id: 'y1882',
    date: '1882',
    year: 1882,
    title: 'Pearl Street Station',
    shortDescription:
      'Edison opens a commercial generating station in New York — lighting becomes a system.',
    detail:
      'In 1882 Edison\'s Pearl Street station began supplying a commercial electrical lighting system in New York City. The lamp was one part of a complete system of generation, distribution, wiring and metering.',
    flag: 'historical',
    sourceRefs: ['doe-history'],
    relatedComponents: ['copper-wires'],
  },
]

/**
 * Historical manufacturing sequence (National Park Service).
 * Used by the "How It Was Built" interactive sequence (plan §4, §18).
 */
export const BUILD_STEPS: BuildStep[] = [
  {
    index: 0,
    code: 'COPPER',
    title: 'Copper wires',
    description: 'Copper conductors are prepared for the lamp lead-in.',
    flag: 'historical',
    sourceRefs: ['nps-handbook'],
  },
  {
    index: 1,
    code: 'PLATINUM',
    title: 'Platinum sections attached',
    description: 'Platinum wire sections are joined to the copper leads.',
    flag: 'historical',
    sourceRefs: ['nps-handbook'],
  },
  {
    index: 2,
    code: 'STEM',
    title: 'Glass stem blown around the wires',
    description: 'Molten glass is formed around the wires, sealing them into a stem.',
    flag: 'historical',
    sourceRefs: ['nps-handbook'],
  },
  {
    index: 3,
    code: 'CARBONIZE',
    title: 'Filament carbonized',
    description: 'For the December demonstration lamp, Bristol board was bent into a single arch and carbonized. The October cotton-thread specimen was separate and straight.',
    flag: 'historical',
    sourceRefs: ['nps-handbook', 'rutgers-carbon-filament', 'si-nmah-705033'],
  },
  {
    index: 4,
    code: 'MOUNT',
    title: 'Filament mounted on the stem',
    description: 'Platinum clamps fasten the fragile carbon loop to the lead wires.',
    flag: 'historical',
    sourceRefs: ['nps-handbook'],
  },
  {
    index: 5,
    code: 'ENVELOPE',
    title: 'Glass envelope fitted',
    description: 'The hand-blown envelope is fitted around the complete assembly.',
    flag: 'historical',
    sourceRefs: ['nps-handbook'],
  },
  {
    index: 6,
    code: 'VACUUM',
    title: 'Air evacuated',
    description: 'The lamp is connected to the vacuum pump through the top tip and the air is drawn out.',
    flag: 'historical',
    sourceRefs: ['nps-handbook', 'si-nmah-995925'],
  },
  {
    index: 7,
    code: 'SEAL',
    title: 'Bulb sealed',
    description: 'The glass tip is heated and fused shut, locking the vacuum inside.',
    flag: 'historical',
    sourceRefs: ['nps-handbook', 'si-nmah-995925'],
  },
  {
    index: 8,
    code: 'LIFE TEST',
    title: 'Life test',
    description: 'The finished lamp is burned for hours to prove it will last.',
    flag: 'historical',
    sourceRefs: ['nps-handbook'],
  },
]

/**
 * Electrical / thermal simulation configuration (plan §21–§24).
 * The two resistance anchors are historical notebook values;
 * everything else is an educational approximation and is labeled SIMULATED.
 */
export const SIMULATION: LampSimulationConfig = {
  nominalVoltage: 110,
  coldResistance: 113,
  hotResistance: 140,
  heatingModel:
    'The model interpolates between the notebook’s 113 Ω starting value and ≈140 Ω later reading; thermal equilibrium comes from a simple power-balance curve.',
  brightnessModel:
    'Brightness follows a smooth saturation curve of filament heat. Colors are a visual approximation only.',
  failureModel:
    'Thermal stress accumulates when the filament is pushed past its safe operating region; the burnout is a simulation, not a reconstruction of a historical failure.',
  notes: [
    {
      kind: 'historical',
      text: 'Starting resistance ≈ 113 Ω — 22 Oct 1879 notebook account.',
    },
    {
      kind: 'historical',
      text: 'Resistance later recorded ≈ 140 Ω — same notebook account.',
    },
    {
      kind: 'historical',
      text: 'Light output recorded as about half candle power.',
    },
    {
      kind: 'historical',
      text: 'The 22 October 1879 notebook records 18 carbon cells; 110 V is a simulation setting, not a voltage recorded for that experiment.',
    },
    {
      kind: 'simulated',
      text: 'Continuous temperature, current and brightness values shown by the controls are educational approximations, not notebook measurements.',
    },
  ],
  sourceRefs: ['rutgers-carbon-filament'],
}
