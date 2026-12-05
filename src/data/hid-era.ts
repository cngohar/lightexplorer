import type { DataFlag } from './types'

export const HID_SOURCES = [
  'si-hid-timeline', 'si-hid-history', 'si-reiling', 'si-louden-schmidt', 'si-steinmetz',
  'nela-park-nrhp', 'nela-park-pool', 'ge-burke-memorial', 'ies-hps-1965',
  'patent-us3026210a', 'patent-us2971110a', 'patent-us3234421a', 'patent-us3248590a', 'patent-us3243635a',
  'lamptech-lucalox-prototype', 'lamptech-metal-arc',
  'ge-nela-catalog-1956', 'nickerson-cie-1964', 'patent-us2841179a', 'patent-us2562693a',
]

export type HidClaim = {
  title: string
  text: string
  flag: DataFlag
  approximate?: true
  sourceRefs: string[]
}

export const HID_MILESTONES: HidClaim[] = [
  { title: '1912 · An early halide experiment', text: 'Charles Proteus Steinmetz patented a mercury lamp with halide salts. The wandering arc made its color uneven. Mercury and low-pressure sodium lamps predate the 1960s.', flag: 'historical', sourceRefs: ['si-steinmetz', 'ies-hps-1965'] },
  { title: '1954–1958 · Translucent alumina', text: 'Joseph Burke began alumina sintering research. Robert Coble added magnesia and obtained high visible transmission. The resulting patent cites a parent application from June 1958.', flag: 'historical', sourceRefs: ['ge-burke-memorial', 'patent-us3026210a'] },
  { title: '1959–1960 · Two development paths', text: 'Kurt Schmidt filed an early metal-vapor lamp patent in 1959. By June 1960, Gilbert Reiling reported a whiter mercury discharge with sodium and thallium iodides and roughly twice the output of a standard 400 W mercury lamp.', flag: 'historical', sourceRefs: ['patent-us2971110a', 'si-reiling'] },
  { title: '1961 · From Schenectady to Nela Park', text: 'GE filed for a patent on Reiling’s lamp on January 23. Reiling and the project moved from Schenectady to Nela Park that year.', flag: 'historical', sourceRefs: ['patent-us3234421a', 'si-hid-timeline'] },
  { title: '1962 · Multi-Vapor and Lucalox announced', text: 'GE announced Multi-Vapor in February and Lucalox in December. Coble’s alumina patent was granted in March.', flag: 'historical', sourceRefs: ['si-hid-timeline', 'patent-us3026210a'] },
  { title: '1962–1963 · Ceramic lamp patents filed', text: 'William Louden and Richard Pinter filed for a ceramic lamp construction patent in December 1962. Schmidt filed for a high-pressure sodium lamp patent in March 1963.', flag: 'historical', sourceRefs: ['patent-us3243635a', 'patent-us3248590a'] },
  { title: '1964 · New York World’s Fair', text: 'GE demonstrated metal-halide lamps at the Fair. Sylvania announced Metal-Arc metal halide and Lumalux high-pressure sodium that year.', flag: 'historical', sourceRefs: ['si-hid-timeline'] },
  { title: '1965 · The 400 W Lucalox catalog entry', text: 'Lucalox appeared in GE’s catalog. Louden and Schmidt’s period paper reported above 100 lm/W at the intended operating point and 3,000–6,000 hours median life for the design they described.', flag: 'historical', sourceRefs: ['si-hid-timeline', 'ies-hps-1965'] },
  { title: '1966 · Patents granted', text: 'Reiling’s metallic-halide patent was granted in February. Louden and Pinter’s ceramic construction patent followed in March and Schmidt’s high-pressure sodium patent in April.', flag: 'historical', sourceRefs: ['patent-us3234421a', 'patent-us3243635a', 'patent-us3248590a'] },
  { title: '1967–1968 · Lucalox revisions', text: 'Sources describe seal and reservoir changes and give different dates. The 1965 paper already describes an appendage reservoir, while Lamptech reports amalgam inside the tube of its c.1965 prototype.', flag: 'interpretation', approximate: true, sourceRefs: ['si-hid-history', 'si-hid-timeline', 'ies-hps-1965', 'lamptech-lucalox-prototype'] },
]

export const HID_LAMPS = {
  mh: { name: 'Multi-Vapor', type: 'Metal halide', tube: 'Quartz', patent: 'patent-us3234421a' },
  hps: { name: 'Lucalox', type: 'High-pressure sodium', tube: 'Translucent alumina', patent: 'patent-us3248590a' },
} as const

export type HidLamp = keyof typeof HID_LAMPS

export const HID_PART_LABELS = {
  jacket: 'Outer jacket', tube: 'Arc tube', seals: 'Electrodes and seals', fill: 'Fill', reservoir: 'Reservoir', gear: 'Ballast and starter',
} as const
export type HidPart = keyof typeof HID_PART_LABELS

type PartClaim = [text: string, ...sourceRefs: string[]]
export const HID_PARTS: Record<HidLamp, Partial<Record<HidPart, PartClaim>>> = {
  mh: {
    jacket: ['Production outer glass filtered ultraviolet from the discharge. The display uses a representative jacket shape.', 'si-reiling'],
    tube: ['Early Multi-Vapor used a sealed quartz arc tube. Reiling’s examples reported up to about 100 lumens per arc-watt.', 'patent-us3234421a'],
    seals: ['Reiling’s patent shows two main electrodes sealed into the quartz and a separate starting electrode.', 'patent-us3234421a'],
    fill: ['Reiling’s examples used mercury, sodium iodide, thallous iodide and a noble starting gas. The salts helped make the discharge whiter.', 'patent-us3234421a', 'si-reiling'],
    gear: ['A ballast limits arc current. Reiling’s design used a starting electrode inside the arc tube.', 'patent-us3234421a'],
  },
  hps: {
    jacket: ['Louden and Schmidt described an evacuated outer glass jacket to reduce heat loss in their 1965 design.', 'ies-hps-1965'],
    tube: ['Lucalox used translucent polycrystalline alumina. The period 400 W paper reports above 90% visible transmission and a wall temperature near 1,280 °C.', 'patent-us3026210a', 'ies-hps-1965'],
    seals: ['Louden and Pinter patented a ceramic tube with niobium caps and a sealing layer. Niobium expands at a rate close to alumina’s.', 'patent-us3243635a', 'si-hid-history'],
    fill: ['The 1965 design used a sodium-mercury amalgam and xenon for starting. At higher pressure the sodium D-lines broaden and self-reverse, producing golden-white light.', 'ies-hps-1965'],
    reservoir: ['This model shows the exhaust appendage described in the 1965 paper. A c.1965 prototype recorded by Lamptech instead held amalgam inside the arc tube.', 'ies-hps-1965', 'lamptech-lucalox-prototype'],
    gear: ['A ballast limits arc current. The cited 400 W design needed a high-voltage auxiliary circuit to start its xenon discharge.', 'ies-hps-1965'],
  },
}
