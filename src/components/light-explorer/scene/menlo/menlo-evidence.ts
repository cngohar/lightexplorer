import type { MenloRoom } from './menlo-layout'
import { OCTOBER_THREAD_READING } from '@/lib/menlo-progress'

export const LAMP_RECORDS = [
  { date: '1 March 1879', specimen: 'Platinum-iridium spiral', result: 'Edison’s vacuum-lamp draft describes winding platinum-iridium wire on a small spool.', status: 'Documented patent draft', refs: ['rutgers-platinum-iridium-coil'] },
  { date: 'August 1879', specimen: 'Wound platinum wire', result: 'Edison’s paper describes winding platinum wire into a spiral and securing the ends to clamping posts.', status: 'Documented experiment', refs: ['rutgers-platinum-spiral-paper'] },
  { date: '16 September 1879', specimen: 'Refractory oxide and metal charge', result: 'Edison’s patent describes incorporating refractory oxides such as magnesia and zirconium oxide into finely divided conductors such as iridium.', status: 'Documented patent method', refs: ['us-219628'] },
  { date: '7–21 October 1879', specimen: 'Tar and lampblack spirals', result: 'Batchelor records failures at platinum junctions and trials with a paper core and clay insulation.', status: 'Documented trials', refs: ['rutgers-carbon-filament', 'rutgers-batchelor-1830'] },
  { date: '21 October 1879', specimen: 'Loop-shaped specimen drawing', result: 'The sketch shows a loop on two leads. Its material is unidentified.', status: 'Documented drawing', refs: ['rutgers-batchelor-1830'] },
  { date: '21 October 1879', specimen: 'Straight-carbon specimen', result: 'One straight piece broke while heating, releasing yellow oil and white smoke. A second piece was heated in stages, finished over a flame, and gave a 43° galvanometer deflection in vacuum on nine Condit & Hanson cells.', status: 'Historical reading · Interpretive mounting fixture', refs: ['rutgers-batchelor-1830-results'] },
  { date: '21–22 October 1879 · Overnight', specimen: 'Straight Coats cotton thread', result: `Batchelor dated the entry 22 October. ${OCTOBER_THREAD_READING}`, status: 'Historical readings · Simulated replay timing', refs: ['rutgers-batchelor-1831', 'rutgers-carbon-filament'] },
  { date: '11 November 1879', specimen: 'Card carbon samples', result: 'Some card samples were carbonized between cards. The entry describes those samples.', status: 'Documented method', refs: ['rutgers-november-card-work'] },
  { date: '24 November 1879', specimen: 'Paper-cutting clamp', result: 'Kruesi’s order No. 295 calls for a clamp to cut papers for electric-light work and refers to a drawing. The drawing on this page shows a lamp stand for a separate order.', status: 'Documented order · Interpretive fixture', refs: ['rutgers-november-cutting-clamp'] },
  { date: '27 November 1879', specimen: 'Lamp clamps', result: 'Order No. 299 calls for 50 pairs of clamps for lamps.', status: 'Documented order', refs: ['rutgers-november-shop-orders'] },
  { date: '30 November 1879', specimen: 'Paper-cutting clamp with screws', result: 'Batchelor sketched another paper-cutting clamp in order No. 300. The entry is struck through.', status: 'Documented proposal', refs: ['rutgers-november-shop-orders'] },
  { date: '2 December 1879', specimen: 'Electric-light clamps', result: 'Kruesi’s order No. 302 calls for 50 more clamps.', status: 'Documented order · Unit is individual clamps', refs: ['rutgers-december-shop-orders'] },
  { date: '2 December 1879', specimen: 'Glassblower tables and carbonizing chambers', result: 'Kruesi ordered four tables with bellows to match the wooden one in use, plus four wrought-iron carbonizing chambers.', status: 'Documented orders · Interpretive bench placement', refs: ['rutgers-december-shop-orders', 'rutgers-december-orders'] },
  { date: '6 December 1879', specimen: 'Thinner inside glass · Lamps 137–140', result: 'Böhm recorded thinner inside glass on four lamps. This trial concerns lamps 137–140.', status: 'Documented trial', refs: ['rutgers-december-muffle'] },
  { date: '8 December 1879', specimen: 'Weighted muffle trials', result: 'Batchelor recorded 126-, 250- and 400-grain weights and a half-hour muffle hold for the 400-grain trial. After heating, lamps 141 and 142 fell from 295 to 154 Ω and 300 to 150 Ω, respectively.', status: 'Historical readings · Interpretive application to the December 31 build', refs: ['rutgers-december-muffle', 'rutgers-december-muffle-weights', 'rutgers-december-resistance'] },
  { date: '10–11 December 1879', specimen: 'Resistance instrument and muffles', result: 'The shop received orders for an instrument to measure carbon resistance and for twelve muffles.', status: 'Documented orders', refs: ['rutgers-december-orders'] },
  { date: '15 December 1879', specimen: 'Platinum clamps', result: 'Batchelor requested 200 platinum clamps.', status: 'Documented request', refs: ['rutgers-december-orders'] },
  { date: '20 December 1879', specimen: 'New Year exhibition supplies', result: 'The memorandum lists 100 lamp cups and 100 pairs of platinum clamps.', status: 'Documented memorandum', refs: ['rutgers-december-orders'] },
  { date: '23 December 1879', specimen: 'Horseshoe lamp in the press', result: 'The New York Sun described charred-paper horseshoe filaments glowing at Menlo Park and referred to Bristol board.', status: 'Contemporary press account', refs: ['new-york-sun-horseshoe-1879'] },
  { date: '31 December 1879', specimen: 'Bristol-board demonstration lamp', result: 'A surviving lamp has a single-arch Bristol-board filament and platinum screw clamps.', status: 'Documented artifact · Interpretive build sequence', refs: ['si-nmah-995925', 'si-nmah-705033'] },
] as const

export function menloRegisterSearch(query: string) {
  const words = (value: string): string[] => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu) ?? []
  const terms = words(query)
  return (entry: string) => {
    if (!terms.length) return true
    const tokens = words(entry)
    return terms.every((term) => /^\p{N}/u.test(term) ? tokens.includes(term) : tokens.some((token) => token.startsWith(term)))
  }
}

export const SOURCES = {
  map: ['National Park Service site map', '16 May 1925, covering 1876–1882', 'https://npgallery.nps.gov/GetAsset/6b191b6a-3f2e-4f5d-a61f-1e81618ef60a'],
  photo: ['The Henry Ford · Original compound', '1880 subject', 'https://www.thehenryford.org/collections/explore/artifact/361335'],
  laterMap: ['The Henry Ford · Retrospective site map', '5 March 1930, circa-1880 subject', 'https://www.thehenryford.org/collections/explore/artifact/393411'],
  sketch: ['Smithsonian · Outcault winter sketch', '1880', 'https://americanhistory.si.edu/lighting/scripts/s19b.htm'],
  lab: ['Rutgers · Building the Lab', '1876 descriptions and correspondence', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/building-the-lab'],
  expansion: ['Rutgers · Expanding the Laboratory', '1878–1880 expansion', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory'],
  operations: ['Rutgers · Operating the Laboratory', 'notebooks and office records', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/operating-the-laboratory'],
  carpenter: ['The Henry Ford · Menlo Park Carpentry Shop', 'models, parts, casting patterns and gas machinery', 'https://www.thehenryford.org/collections/explore/artifact/121781'],
  blacksmith: ['Boyhood Days in Old Metuchen', '1930 recollection; copper item unidentified', 'https://jhalpin.com/metuchen/history/boy37.htm'],
  chronology: ['Rutgers · 1878 chronology', '1878', 'https://edison.rutgers.edu/edit-chronology/chronology-details/1871---1880/1878'],
  glass: ['The Henry Ford · Glass House', '1878 building', 'https://www.thehenryford.org/collections/explore/artifact/20224'],
  office: ['The Henry Ford · Menlo Park Library', '1878 building', 'https://www.thehenryford.org/collections/explore/artifact/273427'],
  interior: ['Smithsonian · Laboratory interior', 'February 1880', 'https://americanhistory.si.edu/edison/ed_a05.htm'],
  demo: ['Rutgers · Demonstrating the New Light', 'December 1879 orders and press', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/demonstrating-the-new-light'],
  orders: ['Rutgers · Kruesi’s December memorandum', 'exhibition supplies and December shop orders', 'https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1867_Kruesi_NewYear_exhibit_linked.pdf#page=2'],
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
    ['Experiment notebooks', 'Documented', 'The staff kept notebooks throughout the laboratory and drew and signed their experiments. The test bench has a reconstructed notebook you can open.', 'operations'],
    ['Relative layout', 'Approximate', 'Open circulation and several working tables follow the earlier description and February 1880 photograph.', 'lab', 'interior'],
    ['Bench footprints and exact positions', 'Interpretive', 'The test, filament, vacuum and assembly benches are placed and sized for the work shown here.', 'interior', 'october', 'december'],
    ['Vacuum equipment', 'Interpretive', 'The pump, hose and torch reconstruct the process. The exact apparatus and bench used for this specimen are uncertain.', 'vacuum'],
    ['Specimens', 'Documented', 'October’s straight cotton thread and December’s Bristol-board arch are distinct specimens.', 'october', 'december'],
  ],
  trials: [
    ['Use', 'Documented', 'The former machine-shop space became additional experimental space.', 'expansion'],
    ['Partition, dimensions and bench placement', 'Interpretive', 'The spare room, trial lamp and stove are placed for practice. Bake, endurance and brightness figures form an accelerated teaching simulation.', 'expansion', 'october'],
  ],
  shop: [
    ['Existence and use', 'Documented', 'The separate brick machine shop was under construction in 1878. Equipment began moving in that December.', 'chronology', 'expansion'],
    ['Relative position', 'Approximate', 'The shop sits behind the laboratory, toward Middlesex Avenue.', 'map', 'photo', 'sketch'],
    ['Footprint and exact positions', 'Interpretive', 'The rendered footprint, entrance, tool bench and generator location inside the shop are reconstructed.', 'map', 'demo'],
    ['Lamp work orders', 'Documented', 'The December orders include carbonizing chambers, glassblower tables, a resistance instrument, muffles, lamp cups and platinum clamps.', 'orders'],
    ['Issued lamp clamps', 'Documented', 'The work orders identify the platinum clamps. The surviving demonstration lamp shows the screws holding the Bristol-board carbon.', 'orders', 'december'],
    ['Demonstration generator', 'Documented', 'The Machine Shop housed the generator supplying the December demonstration.', 'demo'],
    ['Bipolar dynamo and circuit', 'Interpretive', 'The model evokes the tall field coils of the Mary Ann design. The belt drive, lamp fittings, and overhead wiring illustrate how the demonstration worked.', 'dynamo', 'demo'],
  ],
  glass: [
    ['Existence and use', 'Documented', 'The small wooden Glass House, dated 1878 by The Henry Ford, was used by glassblower Ludwig Boehm.', 'glass', 'expansion'],
    ['Glassblower tables', 'Documented', 'Kruesi ordered four additional glassblower tables with bellows on 2 December.', 'orders'],
    ['Relative position', 'Approximate', 'The Glass House appears between the laboratory and Machine Shop in the 1880 photograph.', 'photo'],
    ['Footprint and exact positions', 'Interpretive', 'The footprint, entrance, stem and blowing benches are reconstructed. Specific tool and worker positions are uncertain.', 'photo', 'glass'],
  ],
  office: [
    ['Ground-floor office', 'Documented', 'Staff used the ground floor for accounting, bookkeeping and patent applications.', 'office', 'expansion'],
    ['Laboratory recordkeeping', 'Documented', 'Experiment notebooks were kept at the laboratory benches. The expanded office recorded daily events, project costs and employee time in 1880.', 'operations'],
    ['Relative position', 'Approximate', 'The Office stands at the Christie Street and Woodbridge Avenue corner in the later composite.', 'map', 'photo', 'sketch'],
    ['Footprint and exact positions', 'Interpretive', 'Dimensions, stair, entrance and records desk are reconstructed.', 'map', 'office'],
  ],
  library: [
    ['Technical library', 'Documented', 'The upstairs library held about 500 books and journals for staff reference.', 'office', 'expansion'],
    ['Dimensions and exact positions', 'Interpretive', 'The floor, stairs, shelving and reading table are arranged for this visit.', 'office'],
  ],
  carbon: [
    ['Material supply and clue', 'Documented', 'Lampblack collected from kerosene-lamp chimneys was used for telephone transmitters. Edison recognized that it could be rolled like wire and coiled like platinum, prompting renewed carbon-filament trials.', 'expansion', 'october'],
    ['Dimensions, relative and exact position', 'Interpretive', 'The small footprint and display are reconstructed. The December 1879 footprint and placement are uncertain.', 'expansion'],
  ],
  carpenter: [
    ['Use', 'Documented', 'The carpentry shop made models, miscellaneous components and casting patterns; gas-making machinery supplied laboratory Bunsen burners and compound lighting before electric light.', 'carpenter'],
    ['Lamp-production role', 'Interpretive', 'No reviewed source assigns a specific December 1879 lamp part to this shed. Its tools are displayed for context; the bulb recipe does not require them.', 'carpenter'],
    ['Dimensions, relative and exact position', 'Interpretive', 'The footprint and tool display are reconstructed.', 'expansion'],
  ],
  smith: [
    ['Existence', 'Documented', 'Rutgers records a blacksmith shop during the expansion.', 'expansion'],
    ['Possible work', 'Approximate', 'A 1930 local recollection mentions a blacksmith working on an unidentified copper item. It gives no date or connection to an electric lamp.', 'blacksmith'],
    ['Lamp-production role', 'Interpretive', 'No reviewed source supports a required 1879 lamp part or tool made in this shed.', 'expansion'],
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
  ['“Busted in putting in”', 'The December notebook records a cardboard lamp breaking during fitting.', 'rutgers-december-resistance'],
] as const

export const PROP_NOTES = {
  galvanometer: { label: 'Galvanometer', confidence: 'Interpretive', note: 'Historical reading · A straight-carbon specimen gave a 43° deflection on nine Condit & Hanson cells. During free experiments the dial shows simulated current.', sources: ['rutgers-batchelor-1830-results'] },
  battery: { label: 'Cell box', confidence: 'Interpretive', note: 'Charles Batchelor recorded the use of 18 carbon cells during the October thread experiment. This box stands in for the battery bank; the bench voltage is simulated.', sources: ['rutgers-batchelor-1831'] },
  batteryRack: { label: 'Upstairs battery rack', confidence: 'Approximate', note: 'An early description of the laboratory placed a rack of batteries upstairs. Batchelor’s October 1879 record gives the trial’s cell count. This rack’s position and appearance are reconstructed.', sources: ['rutgers-batchelor-1831'] },
  spent: { label: 'Failed lamps', confidence: 'Documented', note: 'Batchelor recorded the breakages that set back the team’s work.', sources: [] },
  watch: { label: 'Pocket watch', confidence: 'Interpretive', note: 'The October test began at 1:30 a.m. and ran on 18 cells until 3 p.m. Batchelor recorded the time. This watch illustrates the test.', sources: ['rutgers-batchelor-1831'] },
  match: { label: 'Light references', confidence: 'Interpretive', note: 'Batchelor described the cotton-thread test at roughly ½ candle and its higher setting at three gas jets. A separate cardboard lamp was compared with one gas jet. The display illustrates those relative benchmarks.', sources: ['rutgers-batchelor-1831'] },
  soot: { label: 'Soot collection jars', confidence: 'Interpretive', note: 'Menlo Park collected lampblack from kerosene lamp chimneys for telephone transmitters. Edison recognized it could be rolled like wire and coiled like platinum. The jars and their placement are reconstructed; the clue came from the material’s formability, not simply its availability.', sources: ['rutgers-carbon-filament', 'rutgers-menlo-park-expansion'] },
  glass: { label: 'The glassblower’s bench', confidence: 'Documented', note: 'Ludwig Böhm was Menlo Park’s master glassblower. On December 6 the team recorded thinner inside glass on four lamps, Nos. 137–140. The tools and their placement are reconstructed.', sources: ['rutgers-december-muffle', 'rutgers-menlo-park-expansion'] },
  basket: { label: 'Mackenzie’s beard hair', confidence: 'Documented recollection', note: 'In a recollection published in 1930, Edison said he tried a hair from Mackenzie’s red beard. The account gives no date or measured burn time.', sources: ['cosmopolitan-beard-recollection'] },
} as const

export type MenloProp = keyof typeof PROP_NOTES
