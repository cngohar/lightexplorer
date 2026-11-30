export const FLUORESCENT_RATING = { watts: 15, lengthInches: 18, diameterInches: 1, lampVolts: 63, lineVolts: '110–120', ultravioletNm: 253.7 }

// Approximate initial lamp efficacy, from Table I of Inman's 1938 paper.
export const FLUORESCENT_SAMPLES = {
  white: { name: 'White', efficacy: 30, color: '#fff2db' },
  green: { name: 'Green', efficacy: 60, color: '#b4ff8b' },
}

export type FluorescentSample = keyof typeof FLUORESCENT_SAMPLES
export type FluorescentStage = 'off' | 'preheat' | 'running'

// shortcut: visitor-paced starter states, model AC timing only if the bench gains a waveform experiment.
export const FLUORESCENT_STAGES = {
  off: { title: 'Circuit off', action: 'Preheat the cathodes', next: 'preheat', detail: 'Closing the starter circuit heats the coated tungsten electrodes at both ends.' },
  preheat: { title: 'Cathodes heating', action: 'Open the thermal starter', next: 'running', detail: 'The period thermal switch opened automatically. Step through its opening to see the choke help strike the arc.' },
  running: { title: 'Mercury discharge running', action: 'Switch off', next: 'off', detail: 'Mercury vapor emits ultraviolet light. The inner phosphor coating turns it into visible light, while the ballast limits current.' },
} satisfies Record<FluorescentStage, { title: string; action: string; next: FluorescentStage; detail: string }>

export const FLUORESCENT_SOURCES = [
  'inman-1938-fluorescent', 'aiee-1938-fluorescent', 'smithsonian-1936-fluorescent', 'smithsonian-mazda-f-kit',
  'inman-1954-fluorescent', 'patent-us2259040a', 'patent-us2182732a', 'patent-us2449637a',
]

export const FLUORESCENT_TOUR = [
  {
    tag: 'From experiments to sales',
    title: 'The 1938 commercial lamp',
    text: 'Meyer, Spanner and Germer’s patent family dates to 1926. GE’s 1936 demonstration tube came from Nela Park, where George Inman and Richard Thayer worked. In 1938 they presented the low-voltage lamp, and GE and Westinghouse showed fluorescent lamps at the 1939 world’s fairs.',
  },
  {
    tag: 'Cathodes and starter',
    title: 'Heat both ends first',
    text: 'Each end has a coiled tungsten electrode with an electron-emitting coating and two external contacts. In the thermal circuit Inman described, the starter lets the electrodes heat, then opens. The magnetic choke helps strike the discharge and limits its current.',
  },
  {
    tag: 'Gas and phosphor',
    title: 'How the tube makes light',
    text: 'Low-pressure argon helps the tube start. In operation mercury vapor produces ultraviolet radiation near 253.7 nanometers, and phosphor on the inside of the glass converts it into visible light.',
  },
  {
    tag: 'Inman’s 1938 data',
    title: 'White and green at equal lamp power',
    text: 'For the 18-inch, 15-watt lamp, Inman reported approximately 30 lumens per watt for white and 60 for green. Eyes are more sensitive to green, so this difference in lumens does not mean the green lamp converted twice as much electrical power into radiation.',
  },
]
