import type { Source } from './types'

export const MELTING_POINTS = { tag: 'Documented (primary)', platinumC: 1773.5, iridiumC: 2454, refs: ['regulator-papers', 'regulator-alloys'] } as const
export const REGULATOR_ID = 'copper-leads-1879'
export const REGULATOR_SUMMARY = 'Documented (primary) · At Menlo Park, Edison tried to keep metal spirals incandescent. Two April 1879 patents used expanding wire or heated air to divert the current before the spiral fused.'

const papers = 'The Thomas A. Edison Papers'
const volume = 'https://muse.jhu.edu/book/23823'
const reminiscences = 'https://archive.org/details/menlo-park-reminiscences-vol-1-of-3-by-francis-jehl'
const source = (id: string, organization: string, title: string, url: string, notes: string): Source =>
  ({ id, organization, title, url, notes })

export const REGULATOR_SOURCES = [
  source('regulator-subdivision', papers, 'Subdivision of electric light · 10 September 1878', 'https://edison.sas.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1426_ELSubdivision_9-10-78_linked.pdf', 'Doc. 1426 describes a platinum spiral and expanding zinc rod.'),
  source('regulator-patent-record', papers, 'Patent record · US 214,637', 'https://edisondigital.rutgers.edu/patents/document/PAT214637', 'Execution, filing and issue dates.'),
  source('regulator-eight-cells', papers, 'Batchelor · 18 December 1878', 'https://edisondigital.rutgers.edu/document/MBN004010', 'Comparison of the small Gramme dynamo with eight large Condit & Hanson cells.'),
  source('regulator-resistance', papers, 'Batchelor · resistance tables, 14 January 1879', 'https://edisondigital.rutgers.edu/document/NS79AAD', 'Resistance and battery observations.'),
  source('regulator-papers', papers, 'Research to Development at Menlo Park', volume, 'January resistance tests, dated lamp experiments, later battery counts and the editorial chronology.'),
  source('regulator-vacuum-model', papers, 'Batchelor · 22 February 1879', 'https://edisondigital.rutgers.edu/document/MBN003099C', 'Early vacuum-lamp work.'),
  source('regulator-january', papers, 'January–March 1879 chronology', 'https://muse.jhu.edu/books/9781421412856/9781421412856-6.pdf', 'January experiments on heated wires.'),
  source('regulator-governor', papers, 'April–June 1879', 'https://muse.jhu.edu/books/9781421412856/9781421412856-11.pdf', 'The early May change to a motor-driven governor.'),
  source('regulator-alloys', papers, 'The Wizard of Menlo Park · 1878', 'https://muse.jhu.edu/pub/1/oa_monograph/chapter/974261', 'Edison compared platinum with iridium and platinum–iridium alloys.'),
  source('regulator-building', papers, 'Building the Lab · 1878 description', 'https://edison.sas.rutgers.edu/life-of-edison/biographical-essays/factory/building-the-lab', 'The white two-story laboratory, its measurements and its ground-floor rooms.'),
  source('regulator-timber', 'Center for Land Use Interpretation', 'Edison’s Menlo Park Lab', 'https://www.clui.org/newsletter/summer-2004/edison%E2%80%99s-menlo-park-lab', 'Later description of the wooden laboratory.'),
  source('regulator-jehl', 'Francis Jehl', 'Menlo Park Reminiscences, vol. 1 · Bunsen cells', reminiscences + '?q=Bunsen', 'Jehl recalls Bunsen cells furnishing current for experiments. He wrote the memoir decades later.'),
  source('regulator-mirror', 'Francis Jehl', 'Menlo Park Reminiscences, vol. 1 · Thomson reflecting galvanometer', reminiscences + '?q=Thomson+reflecting', 'Jehl quotes Upton on setting up the reflecting instrument and standardizing it with Daniell cells. The surviving recollection does not locate this particular trial bench.'),
  source('regulator-blondel', 'Ginoux & Lozi', 'Blondel et les oscillations auto-entretenues', 'https://arxiv.org/pdf/1409.2895', 'Blondel’s bifilar oscillograph dates to 1893.'),
  source('regulator-duddell', 'Whipple Museum', 'Duddell oscillograph · object 9966', 'https://collections.whipplemuseum.cam.ac.uk/objects/9966', 'A later instrument for displaying electrical oscillations.'),
]

type Evidence = 'Documented (primary)' | 'Approximate' | 'Interpretive' | 'Simulated'
export interface Claim { tag: Evidence; text: string; refs: string[] }
const primary = (text: string, ...refs: string[]): Claim => ({ tag: 'Documented (primary)', text, refs })
const approximate = (text: string, ...refs: string[]): Claim => ({ tag: 'Approximate', text, refs })
export const CLAIMS = {
  rooms: primary('The white, two-story laboratory was completed on 25 March 1876 and measured 25 × 100 ft. The office, library, model room and rear machine shop occupied the ground floor. The laboratory ran the length of the upper story.', 'regulator-building'),
  timber: approximate('Later accounts describe the building as wooden.', 'regulator-timber'),
  layout: { tag: 'Interpretive', text: 'The position of the stair, the furnishings and the arrangement of the four benches are reconstructed.', refs: [] },
  posts: primary('In 1872 Franklin Pope described thumb-screws slipping or cutting the wire. He recommended a close loop, nut and lock-nut, and two mounting screws through one washer. The telegraph instrument’s connecting wire was soldered around those screws.', 'pope-1872-binding-posts'),
  winding: { tag: 'Interpretive', text: 'The clockwise and counterclockwise loops let you test how a lead seats as the nut turns. Pope did not specify a winding direction.', refs: [] },
  sounder: primary('Pope separately recommended doubling the sounder tension nut to resist vibration.', 'pope-1872-binding-posts'),
  baseline: primary('Edison described an open-air platinum spiral on clamping posts and damage from occluded gas in August 1879. This is retrospective evidence.', 'rutgers-platinum-spiral-paper'),
  wire: primary('In Fig. 1 current heats wire k. As it elongates, lever f closes on adjustable contact i and shunts the double spiral. Fig. 2 heats k by radiation and responds less rapidly. Concentric tubes could hold an alum-water jacket.', 'us-214636'),
  diaphragm: primary('Air circulates through holes in the partition between the spiral and diaphragm chambers. Expansion pushes the diaphragm outward onto a platinum spring contact. A second contact can complete the shunt if the first fails.', 'us-214637'),
  separated: primary('In Fig. 3 a tube leads to a separate diaphragm chamber and lever. Edison also proposed mercury in the tube and chamber.', 'us-214637'),
  metals: primary('Platinum melts at 1,773.5 °C and iridium at 2,454 °C. Edison reported better hot performance with iridium and platinum–iridium. The diaphragm patent specifies iridium or an equivalent metal.', 'regulator-papers', 'regulator-alloys', 'us-214637'),
  cells: primary('In December 1878 Batchelor compared the small Gramme with eight large Condit & Hanson cells.', 'regulator-eight-cells'),
  laterCells: primary('The nine-cell entry dates to July 1879. On 22 October Batchelor recorded eighteen carbon cells and left their maker unspecified.', 'regulator-papers', 'rutgers-batchelor-1831'),
  bunsen: approximate('Bunsen cells represent the late window, March–April 1879. Francis Jehl joined on 3 March and later accounts associate him with the battery room.', 'regulator-papers', 'regulator-jehl'),
  book: primary('Batchelor and Upton tabulated resistance against the battery supply on 14 January 1879.', 'regulator-resistance', 'regulator-papers'),
  mirror: approximate('The reflected light spot represents a Thomson mirror galvanometer, recalled by Jehl. Upton used a galvanometer in a shunt circuit.', 'regulator-papers', 'regulator-mirror'),
  traces: { tag: 'Interpretive', text: 'Modern diagnostic overlay · Blondel’s bifilar oscillograph dates to 1893 and Duddell’s to 1897–98.', refs: ['regulator-blondel', 'regulator-duddell'] },
  comparison: primary('US 214,637 says regulation was rapid enough that the eye perceived no diminution of the light.', 'us-214637'),
  model: { tag: 'Simulated', text: 'The temperatures, instrument readings, post slips, contact gaps, trial durations and comparative lag come from a two-node thermal model.', refs: [] },
} satisfies Record<string, Claim>

export const CHRONOLOGY = [
  ['10 Sep 1878 · Prelude', 'A platinum spiral heats an expanding zinc rod.', 'regulator-subdivision'],
  ['5–14 Oct 1878', 'Edison signs and files the current-heated shunt specification.', 'us-214636'],
  ['14–18 Nov 1878', 'Edison signs and files the air-expansion regulator specification.', 'regulator-patent-record'],
  ['18 Dec 1878', 'Batchelor compares a small Gramme dynamo with eight large cells.', 'regulator-eight-cells'],
  ['14 Jan 1879', 'Batchelor and Upton record resistance tests on platinum and platinum–iridium.', 'regulator-resistance'],
  ['19 Jan 1879', 'Experiments begin on electrically heated wires and the gas they release.', 'regulator-january'],
  ['22 Feb – 1 Mar 1879', 'A vacuum model and the draft patent in Doc. 1695 trace a parallel line of work.', 'regulator-vacuum-model', 'rutgers-platinum-iridium-coil'],
  ['3 Mar 1879', 'Francis Jehl joins the Menlo Park laboratory.', 'regulator-papers'],
  ['Mid-March 1879', 'The dynamo supplies up to twenty platinum lamps in parallel.', 'regulator-papers'],
  ['6–7 Apr 1879', 'A notebook records forty inches of .005-inch platinum–iridium wire in a spiral.', 'regulator-papers'],
  ['21 Apr 1879', 'Edison files the platinum vacuum-treatment patent.', 'us-227229'],
  ['22 Apr 1879', 'Both thermal regulator patents issue.', 'us-214636', 'us-214637'],
  ['Early May 1879 · Epilogue', 'Edison turns to a motor-driven governor.', 'regulator-governor'],
  ['Aug 1879 · Retrospective evidence', 'Doc. 1796 describes occluded gas and cracks in open-air platinum.', 'rutgers-platinum-spiral-paper'],
] as const

export const REGULATOR_REFS = [...new Set([...Object.values(CLAIMS).flatMap(claim => claim.refs),
  ...CHRONOLOGY.flatMap(([, , ...refs]) => refs)])]
