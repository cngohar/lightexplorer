import type { LangmuirTourStop } from './langmuir-tour'

export const DEPOSITION_STAGES = [
  { title: 'Start with carbon', text: 'The patent starts with a finished carbon filament. An electric current heats it inside a reaction chamber.' },
  { title: 'Deposit tungsten', text: 'Tungsten oxychloride vapor and hydrogen react at the hot filament. Tungsten deposits on the carbon template.' },
  { title: 'Leave a tungsten filament', text: 'The carbon is consumed as the reaction proceeds. The tungsten takes the original filament’s shape and remains brittle.' },
] as const

export const TOUR_STOPS: (LangmuirTourStop & { bench: 0 | 1 | 2 | 3 | 4 | 5 })[] = [
  {
    title: 'The 1904 patent',
    tag: 'Vapor deposition · Hungarian Patent 34,541',
    text: 'Alexander Just and Franjo Hanaman were in Vienna by 1903 and in Budapest by 1904. Their Hungarian patent describes depositing tungsten onto heated carbon. The apparatus here illustrates that principle.',
    bench: 5, pose: [0.7, 1.8, 5.9, 0, 1.38, 2.2],
  },
  {
    title: 'A second route through paste',
    tag: 'Paste preparation · U.S. filing, July 1905',
    text: 'In a separate patent application, the inventors described combining tungsten or its compounds with an organic binder. That gives the raw material a workable consistency.',
    bench: 1, pose: [-2.2, 1.75, 0.9, -3.1, 1.15, -1.0],
  },
  {
    title: 'Pressing the filament',
    tag: 'Lamp works · reconstructed press',
    text: 'Pressure forms the paste into fine sections. The Smithsonian describes using a die. The press on this bench illustrates the operation.',
    bench: 1, pose: [-1.5, 1.62, -0.28, -2.2, 1.12, -0.9],
  },
  {
    title: 'Baking and sintering',
    tag: 'Lamp works · later paste process',
    text: 'Heating drives away the binder and bonds the particles into hard, brittle tungsten. Four Újpest trial lines began in 1906. The company history dates József Pintér’s local paste method to 1909.',
    bench: 3, pose: [2.0, 1.68, 0.75, 2.55, 1.22, -1.0],
  },
  {
    title: 'Keeping air out',
    tag: 'Glass, sealing & vacuum',
    text: 'Brittle arches are joined in series and sealed inside a glass envelope. Air is pumped out through the exhaust tube before the glass is tipped off. The department is documented. The pump and room layout are reconstructions.',
    bench: 4, pose: [1.45, 2.35, 4.75, 0.08, 1.32, 0.05],
  },
  {
    title: 'Comparing early lamps',
    tag: 'Photometry hall · c. 1908 specimens',
    text: 'The test lamp follows a four-arch Just specimen. The nearby study shows three arches from a company illustration and five from a GE licensed lamp. OSRAM was registered in Germany in 1906. The TUNGSRAM mark dates to 1909 and came into use in 1912.',
    bench: 0, pose: [1.45, 2.45, 4.65, 1.06, 1.27, 0.24],
  },
  {
    title: 'The drawn-wire transition',
    tag: 'Later exhibit · 1910–1912',
    text: 'Coolidge’s hot-worked tungsten could be drawn into flexible wire. GE marketed Mazda lamps from 1910. The c. 1911 Mazda B reference has six upper and five lower copper hooks. Újpest licensed the technology in 1912.',
    bench: 2, pose: [-2.55, 1.45, 1.78, -4.52, 1.1, 1.5],
  },
]
