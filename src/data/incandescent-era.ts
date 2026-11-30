import { LANGMUIR_COILED_SPEC } from './langmuir-era'
import type { LangmuirTourStop } from './langmuir-tour'

export const INCANDESCENT_COIL_SPEC = {
  ...LANGMUIR_COILED_SPEC,
  // Gives roughly 13% higher initial efficacy at the bench setting, within the range reported by Elenbaas in 1941.
  gasLossFactor: 0.36,
}

export const INCANDESCENT_TOUR: LangmuirTourStop[] = [
  {
    tag: 'Lamp engineering works',
    title: 'A smaller source of light',
    text: 'By the mid-1930s, the problem was how to improve an already successful gas-filled lamp. A tighter filament could give more light for the power it used by giving up less heat to the gas.',
    pose: [1.05, 1.95, 3.0, 0, 1.5, 0.35],
  },
  {
    tag: 'Winding',
    title: 'The second mandrel',
    text: 'First wind drawn tungsten wire into a small helix. Then wind that assembly around a wider mandrel. The little turns remain visible along the larger spiral.',
    pose: [-1.75, 1.75, 2.55, -2.6, 1.28, 1.4],
  },
  {
    tag: 'Gas cabinet',
    title: 'An argon-rich atmosphere',
    text: 'Period designs used mixtures such as argon and nitrogen. The gas slowed tungsten evaporation, and the compact filament reduced the heat it lost to the surrounding gas.',
    pose: [-1.5, 1.72, 0.4, -2.8, 1.05, -1.5],
  },
  {
    tag: 'Photometry bench',
    title: 'Compare the coils',
    text: 'Hold voltage and gas fill steady and change only the filament geometry. The double coil keeps more heat in the wire. The bench models the comparison on a relative scale.',
    pose: [0.37, 1.49, 1.3, 0, 1.42, 0.39],
  },
]
