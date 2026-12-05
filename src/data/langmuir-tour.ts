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
    text: 'Langmuir heated bulbs during exhaust to drive moisture from the glass. In special exhaust experiments, a liquid-air trap removed condensable vapors upstream of the pump. The patent describes a separate dryer for the nitrogen fill.',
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
    text: 'Coolidge’s ductile drawn tungsten could be wound into a single tight helix. The hot gas layer around the coil limits heat loss compared with a long, thin straight wire.',
    pose: [0.55, 1.55, 1.55, 0, 1.5, 0.42],
  },
  {
    title: 'The comparison rack',
    tag: 'Life tests',
    text: 'This reconstructed rack compares a blackened vacuum lamp with a nitrogen-filled lamp. The optional 100-hour challenge models light loss as the glass darkens. Langmuir and Orange reported practical gas-filled lamps lasting more than 1,000 hours.',
    pose: [1.85, 1.72, 1.5, 3.0, 1.05, -0.5],
  },
  {
    title: 'Measurement as a method',
    tag: 'The plotting desk',
    text: 'Langmuir and J. A. Orange measured heat loss, light output, and lamp life. Their October 1913 paper reported about 0.5 watts per mean horizontal candle for high-efficiency lamps. Langmuir’s later Nobel Prize recognized discoveries in surface chemistry.',
    pose: [-2.4, 1.85, -0.5, -1.0, 1.1, -2.5],
  },
]
