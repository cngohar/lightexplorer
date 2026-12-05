import type { MenloRoom } from './menlo-layout'

export const SOURCES = {
  map: ['National Park Service site map', '16 May 1925, covering 1876–1882', 'https://npgallery.nps.gov/GetAsset/6b191b6a-3f2e-4f5d-a61f-1e81618ef60a'],
  photo: ['The Henry Ford · Original compound', '1880 subject', 'https://www.thehenryford.org/collections/explore/artifact/361335'],
  laterMap: ['The Henry Ford · Retrospective site map', '5 March 1930, circa-1880 subject', 'https://www.thehenryford.org/collections/explore/artifact/393411'],
  sketch: ['Smithsonian · Outcault winter sketch', '1880', 'https://americanhistory.si.edu/lighting/scripts/s19b.htm'],
  lab: ['Rutgers · Building the Lab', '1876 descriptions and correspondence', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/building-the-lab'],
  expansion: ['Rutgers · Expanding the Laboratory', '1878–1880 expansion', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory'],
  chronology: ['Rutgers · 1878 chronology', '1878', 'https://edison.rutgers.edu/edit-chronology/chronology-details/1871---1880/1878'],
  glass: ['The Henry Ford · Glass House', '1878 building', 'https://www.thehenryford.org/collections/explore/artifact/20224'],
  office: ['The Henry Ford · Menlo Park Library', '1878 building', 'https://www.thehenryford.org/collections/explore/artifact/273427'],
  interior: ['Smithsonian · Laboratory interior', 'February 1880', 'https://americanhistory.si.edu/edison/ed_a05.htm'],
  demo: ['Rutgers · Demonstrating the New Light', 'December 1879 orders and press', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/demonstrating-the-new-light'],
  vacuum: ['Rutgers · The Platinum-Filament Lamp', '1878–1879 pump experiments', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-platinum-filament-lamp'],
  october: ['Rutgers · The Carbon-Filament Lamp', '22 October 1879 notebook', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp'],
  december: ['Smithsonian · Demonstration Incandescent Lamp', 'December 1879 artifact', 'https://americanhistory.si.edu/collections/object/nmah_705033'],
  dynamo: ['Rutgers · Electric Generator', '1878–1879 design work', 'https://edison.rutgers.edu/life-of-edison/inventions?catid=91%3Ainventions&id=530%3Aelectric-generator&view=article'],
} as const
type Claim = [type: string, confidence: 'Documented' | 'Approximate' | 'Interpretive', claim: string, ...sources: (keyof typeof SOURCES)[]]

export const EVIDENCE: Record<MenloRoom, Claim[]> = {
  lab: [
    ['Existence and original use', 'Documented', 'The two-story wooden laboratory opened in 1876 with a shop downstairs and experimental rooms upstairs.', 'lab'],
    ['Dimensions', 'Documented', 'Edison described a building about 100 × 25 feet. The campus uses this proportion.', 'lab'],
    ['Relative position', 'Approximate', 'The laboratory lies between Middlesex and Woodbridge, in front of the separate shop.', 'map', 'photo', 'sketch'],
    ['Exact position', 'Interpretive', 'The anchor is estimated from the later composite map. Entrance and stairs are reconstructed.', 'map', 'laterMap'],
  ],
  upperLab: [
    ['Use', 'Documented', 'Eyewitness accounts describe experimental tables and a battery rack upstairs.', 'lab'],
    ['Relative layout', 'Approximate', 'Open circulation and several working tables follow the earlier description and February 1880 photograph.', 'lab', 'interior'],
    ['Bench footprints and exact positions', 'Interpretive', 'The test, filament, vacuum and assembly benches are placed and sized for the work shown here.', 'interior', 'october', 'december'],
    ['Vacuum equipment', 'Interpretive', 'The pump, hose and torch reconstruct the process. The exact apparatus and bench used for this specimen are uncertain.', 'vacuum'],
    ['Specimens', 'Documented', 'October’s straight cotton thread and December’s Bristol-board arch are distinct specimens. Bench voltage, heat and durability are model values.', 'october', 'december'],
  ],
  trials: [
    ['Use', 'Documented', 'The former machine-shop space became additional experimental space.', 'expansion'],
    ['Partition, dimensions and bench placement', 'Interpretive', 'The spare room, trial lamp and stove are placed for practice. Bake, endurance and brightness figures form an accelerated teaching simulation.', 'expansion', 'october'],
  ],
  shop: [
    ['Existence and use', 'Documented', 'The separate brick machine shop was under construction in 1878. Equipment began moving in that December.', 'chronology', 'expansion'],
    ['Relative position', 'Approximate', 'The shop sits behind the laboratory, toward Middlesex Avenue.', 'map', 'photo', 'sketch'],
    ['Footprint and exact positions', 'Interpretive', 'The rendered footprint, entrance, tool bench and generator location inside the shop are reconstructed.', 'map', 'demo'],
    ['Demonstration generator', 'Documented', 'The Machine Shop housed the generator supplying the December demonstration.', 'demo'],
    ['Bipolar dynamo and circuit', 'Interpretive', 'The model evokes the tall field coils of the Mary Ann design. The belt drive, lamp fittings, and overhead wiring illustrate how the demonstration worked.', 'dynamo', 'demo'],
  ],
  glass: [
    ['Existence and use', 'Documented', 'The small wooden Glass House, dated 1878 by The Henry Ford, was used by glassblower Ludwig Boehm.', 'glass', 'expansion'],
    ['Relative position', 'Approximate', 'The Glass House appears between the laboratory and Machine Shop in the 1880 photograph.', 'photo'],
    ['Footprint and exact positions', 'Interpretive', 'The footprint, entrance, stem and blowing benches are reconstructed. Specific tool and worker positions are uncertain.', 'photo', 'glass'],
  ],
  office: [
    ['Existence and use', 'Documented', 'The brick building housed the working office downstairs and technical library upstairs.', 'office', 'expansion'],
    ['Relative position', 'Approximate', 'The Office stands at the Christie Street and Woodbridge Avenue corner in the later composite.', 'map', 'photo', 'sketch'],
    ['Footprint and exact positions', 'Interpretive', 'Dimensions, stair, entrance and records desk are reconstructed.', 'map', 'office'],
  ],
  library: [
    ['Use', 'Documented', 'The technical library held books and journals for the staff.', 'office', 'expansion'],
    ['Dimensions and exact positions', 'Interpretive', 'The floor, stairs, shelving and reading table are arranged for this visit.', 'office'],
  ],
  carbon: [
    ['Existence and use', 'Documented', 'Rutgers records a carbon shed collecting soot from kerosene lamp chimneys during the expansion.', 'expansion'],
    ['Dimensions, relative and exact position', 'Interpretive', 'The small footprint and display are reconstructed. The December 1879 footprint and placement are uncertain.', 'expansion'],
  ],
  carpenter: [
    ['Existence and use', 'Documented', 'Rutgers records a carpenter shed during the expansion.', 'expansion'],
    ['Dimensions, relative and exact position', 'Interpretive', 'The footprint and tool display are reconstructed.', 'expansion'],
  ],
  smith: [
    ['Existence and use', 'Documented', 'Rutgers records a blacksmith shop during the expansion.', 'expansion'],
    ['Dimensions, relative and exact position', 'Interpretive', 'The footprint and tool display are reconstructed.', 'expansion'],
  ],
  yard: [
    ['Existence and use', 'Documented', 'The 31 December demonstration used lamps, wiring and a generator. Staff strung lamps on poles and lit buildings.', 'demo'],
    ['Relative position', 'Approximate', 'Christie Street, Woodbridge Avenue and Middlesex Avenue set the broad block orientation.', 'map'],
    ['Dimensions and exact positions', 'Interpretive', 'The yard paths, street lamps and conductor routes are reconstructed. The generator is shown within its documented building.', 'map', 'demo'],
  ],
}

export const FAILURE_NOTES = [
  ['“just as the junction of the carbon and platina”', 'The carbon kept breaking where it met the platinum lead.', 'rutgers-batchelor-1830'],
  ['“then cracked glass & busted”', 'The October cotton-thread lamp cracked after the battery input was raised.', 'rutgers-batchelor-1831'],
  ['“Busted by Bohm”', 'The notebook marks two twisted-thread lamps this way on 28 October.', 'rutgers-october-glass'],
  ['“Busted in putting in”', 'The December notebook records a cardboard lamp breaking during fitting.', 'rutgers-december-muffle'],
] as const

export const PROP_NOTES = {
  galvanometer: { label: 'Galvanometer', confidence: 'Approximate', note: 'Francis Upton measured electrical behavior and calculated lamps per horsepower. The Chapter 4 replay shows the recorded 43° deflection of a carbon specimen tested on nine Condit & Hanson cells. The dial shows model current during free experiments.', sources: ['rutgers-batchelor-1830', 'rutgers-batchelor-1831'] },
  battery: { label: 'Cell box', confidence: 'Interpretive', note: 'Charles Batchelor recorded the use of 18 carbon cells during the October thread experiment. This box stands in for the battery bank; the bench voltage is simulated.', sources: ['rutgers-batchelor-1831'] },
  batteryRack: { label: 'Upstairs battery rack', confidence: 'Approximate', note: 'An early description of the laboratory placed a rack of batteries upstairs. Batchelor’s October 1879 record gives the trial’s cell count. This rack’s position and appearance are reconstructed.', sources: ['rutgers-batchelor-1831'] },
  spent: { label: 'Failed lamps', confidence: 'Documented', note: 'Batchelor recorded the breakages that set back the team’s work.', sources: [] },
  watch: { label: 'Pocket watch', confidence: 'Interpretive', note: 'The October test began at 1:30 a.m. and ran on 18 cells until 3 p.m. Batchelor recorded the time. This watch illustrates the test.', sources: ['rutgers-batchelor-1831'] },
  match: { label: 'Light references', confidence: 'Interpretive', note: 'Batchelor described the cotton-thread test at roughly ½ candle and its higher setting at three gas jets. A separate cardboard lamp was compared with one gas jet. The display illustrates those relative benchmarks.', sources: ['rutgers-batchelor-1831'] },
  soot: { label: 'Soot collection jars', confidence: 'Interpretive', note: 'Menlo Park collected lampblack from kerosene lamp chimneys for telephone transmitters. Edison and Charles Batchelor’s experiments drew on that material. The jars and their placement are reconstructed.', sources: ['rutgers-carbon-filament', 'rutgers-menlo-park-expansion'] },
  glass: { label: 'The glassblower’s bench', confidence: 'Documented', note: 'Ludwig Böhm was Menlo Park’s master glassblower. On December 6 the team recorded thinner inside glass on four lamps, Nos. 137–140. The tools and their placement are reconstructed.', sources: ['rutgers-december-muffle', 'rutgers-menlo-park-expansion'] },
  basket: { label: 'Mackenzie’s beard hair', confidence: 'Documented recollection', note: 'In a recollection published in 1930, Edison said he tried a hair from Mackenzie’s red beard. The account gives no date or measured burn time.', sources: ['cosmopolitan-beard-recollection'] },
} as const

export type MenloProp = keyof typeof PROP_NOTES
