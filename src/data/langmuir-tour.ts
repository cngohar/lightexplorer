/**
 * Guided tour — "The man who filled the bulb" (1913 era).
 *
 * Six visitor-paced stops that walk the gas-filled lamp the way a
 * period guide would tell it: the blackening problem, the fill that
 * looked like a failure, the coiled filament that turned it into a
 * better lamp, and the measurement discipline that found it.
 *
 * Camera poses are tuned against LangmuirCameraDirector framings.
 */

export interface LangmuirTourStop {
  title: string
  tag: string
  text: string
  pose: [number, number, number, number, number, number]
}

export const LANGMUIR_TOUR_STOPS: LangmuirTourStop[] = [
  {
    title: 'Schenectady, 1913 — the blackening problem',
    tag: 'Guided tour · 1/6',
    text: 'At GE\'s research laboratory in Schenectady, Irving Langmuir starts where the lamps fail: on the glass. Every vacuum tungsten lamp slowly browns as evaporated metal settles on the envelope. Before improving the lamp, he wants to know exactly why it dies.',
    pose: [1.05, 1.95, 3.0, 0, 1.5, 0.35],
  },
  {
    title: 'The gas cabinet',
    tag: 'Nitrogen station',
    text: 'His experiment sounds like sabotage: pump the air out, then let gas back in. A cylinder of nitrogen — inert, dry, industrially available — stands ready with its regulator and line to the processing stand. Colleagues expect the lamp to be ruined.',
    pose: [-1.5, 1.72, 0.4, -2.8, 1.05, -1.5],
  },
  {
    title: 'The fill that failed',
    tag: 'The demonstration bulb',
    text: 'Filled, the old straight filament runs dim — the gas conducts heat away exactly as his measurements predict. Most engineers would stop here. Langmuir reads the rest of the data: the evaporation has all but stopped, and the bulb stays clear.',
    pose: [0.75, 1.62, 2.05, 0, 1.52, 0.42],
  },
  {
    title: 'Coiling the answer',
    tag: 'Filament geometry',
    text: 'The fix is geometry. Coolidge\'s drawn tungsten — the wire the 1910 corner in Budapest pointed to — can be wound into a tight helix. The turns trap a pocket of hot gas that insulates the filament; the thick short wire presents far less surface to evaporate. Dim lamp, meet bright filament.',
    pose: [0.55, 1.55, 1.55, 0, 1.5, 0.42],
  },
  {
    title: 'The comparison rack',
    tag: 'Life tests',
    text: 'On the rack: a blackened vacuum lamp, a clear gas-filled one, and a bank of lamps burning hour after hour — the hundred-hour tests that turned a laboratory insight into a product. The gas-filled lamp wins by lasting.',
    pose: [1.85, 1.72, 1.5, 3.0, 1.05, -0.5],
  },
  {
    title: 'Measurement as a method',
    tag: 'The plotting desk',
    text: 'Heat loss from hot wires in gases, surface films, evaporation rates — the curves on this desk ARE the invention. In 1932 the same surface chemistry earns Langmuir the Nobel Prize: the first industrial laboratory scientist so honored.',
    pose: [-2.4, 1.85, -0.5, -1.0, 1.1, -2.5],
  },
]
