import type { Claim } from './regulator-era'
import type { Source } from './types'

export const COTTON_ID = 'cotton-thread-1879'
export const COTTON_SUMMARY = 'Documented (primary) · At Menlo Park on 22 October 1879, a straight carbonized cotton thread gave about half a candle on 18 carbon cells for 13½ hours. After the team raised the input, the glass cracked about an hour later.'

// Recorded quantities have a separate home from the adjustable teaching model.
export const OCTOBER_RECORD = {
  cells: 18, initialOhms: 113, laterOhms: 140, riseHours: 0.5, steadyHours: 13.5,
  startMinutes: 90, boostHours: 1, gasJets: 3, comparisonCells: 9, comparisonDegrees: 43,
  schedule: ['165 °F · 1 h', '220 °F · ½ h', '320 °F · 1 h', 'Full flame'],
} as const

const primary = 'Documented (primary)'
const batchelor = 'rutgers-batchelor-1831', spirals = 'rutgers-batchelor-1830'
const upton = 'upton-october-resistance', volume = 'regulator-papers'
function claim(tag: Claim['tag'], text: string, ...refs: string[]): Claim { return { tag, text, refs } }

export const COTTON_CLAIMS = {
  lab: claim(primary, 'The white wooden Main Laboratory measured 25 × 100 feet. The office, library and model room lay below a full-length upstairs laboratory.', 'regulator-building', 'regulator-timber'),
  expansion: claim('Approximate', 'The brick machine shop and two-story brick office and library were begun in fall 1878 and finished in early 1879. The old rear shop became experimental space.', 'rutgers-menlo-park-expansion', 'menlo-brick-shop'),
  yard: claim('Approximate', 'The circa-1880 site map and exterior photograph place the Glass House between the Main Laboratory and the brick shop. Walking distances are reconstructed.', 'menlo-site-map-1880', 'menlo-site-photo-1880'),
  glassblower: claim(primary, 'The Glass House was a wooden building. Master glassblower Ludwig Böhm worked there and lodged in the attic.', 'henry-ford-glass-house', 'henry-ford-glass-building'),
  house: claim('Approximate', 'Böhm joined around 20 August. The Henry Ford traces the building to a photographic and drafting studio. Rutgers describes a house built for the glassblower.', 'henry-ford-glass-house', 'rutgers-menlo-park-expansion', volume),
  bellows: claim(primary, 'On 2 December Kruesi ordered bellows tables “same as the wooden one in use.”', 'rutgers-december-shop-orders'),
  layout: claim('Interpretive', 'The stairs, bench positions, chamber fixture and bellows table are reconstructed.', 'regulator-building', 'rutgers-december-shop-orders'),
  posts: claim(primary, 'For telegraph binding posts, Pope recommended a close loop around the stem, a nut and lock-nut, and soldered connections.', 'pope-1872-binding-posts'),
  hookup: claim('Interpretive', 'These two copper leads connect the external battery circuit. The October hookup and the effect of winding direction are reconstructed from Pope’s 1872 practice.', 'pope-1872-binding-posts'),
  thread: claim(primary, 'Batchelor fastened straight, uncoated J. & P. Coats No. 24 six-cord cotton thread, about 0.013 in. thick, directly to two platinum lead-in wires.', batchelor),
  threadNumber: claim(primary, 'The lamp list reads “20s Coats 6 cord.” The Edison Papers editors say Batchelor probably meant No. 24, the number given in his opening line.', batchelor),
  chamber: claim(primary, 'The mounted cotton thread was carbonized in a closed chamber.', batchelor),
  cottonSchedule: claim('Interpretive', 'The cotton bake borrows the staged heating schedule from the preceding straight-carbon experiment.', spirals, batchelor),
  oil: claim(primary, 'At low heat a straight carbon specimen released yellow oil, which Batchelor thought might be benzole. White smoke filled the closed glass tube and the carbon parted.', spirals),
  oilSpeed: claim('Interpretive', '“Unstaged bake” names the replay. Batchelor described the oil release without assigning a heating-speed cause.', spirals),
  tar: claim(primary, 'A tar-and-lampblack spiral broke at the junction of carbon and platinum.', spirals),
  paper: claim(primary, 'The paper core contracted during heating and broke the spiral.', spirals),
  clay: claim(primary, 'Clay insulation made the spiral crack more readily during heating.', spirals),
  staged: claim(primary, 'A separate straight carbon went through 165 °F for an hour, 220 °F for half an hour, 320 °F for an hour, then full flame in a closed glass tube. In an evacuated bulb on nine Condit & Hanson cells it gave 43° of galvanometer deflection.', 'rutgers-batchelor-1830-results'),
  pump: claim(primary, 'Menlo Park combined Geissler roughing with Sprengel mercury pumping. The Geissler stage removed air quickly and the falling mercury drew a higher vacuum. Heating during exhaustion helped drive out occluded gas.', 'rutgers-october-pump', 'rutgers-platinum-filament', 'us-227229'),
  neck: claim('Interpretive', 'The jig holds the globe while the platinum wires are sealed through the glass. The exhaust tubulation stays open to the pumps.', 'rutgers-platinum-filament'),
  run: claim(primary, 'At 1:30 AM the straight thread measured 113 Ω on 18 carbon cells. Upton recorded about 140 Ω within the first half hour. Batchelor wrote “probably due to vibration.”', batchelor, upton),
  cells: claim('Approximate', 'Condit & Hanson is a possible make for the eighteen cells. Batchelor names the maker only for the nine-cell comparison.', batchelor, 'rutgers-batchelor-1830-results'),
  fracture: claim(primary, 'At 3:00 PM, after 13½ hours at about half a candle, the team added cells until the light equalled three gas jets. The globe cracked about an hour later, at roughly 14½ hours total life.', batchelor, 'rutgers-carbon-filament'),
  mirror: claim('Approximate', 'The moving light spot represents a Thomson reflecting galvanometer of the kind recalled at Menlo Park.', 'regulator-mirror'),
  trace: claim('Interpretive', 'Modern diagnostic trace. Blondel’s oscillograph dates to 1893 and Duddell’s to 1897–98.', 'regulator-blondel', 'regulator-duddell'),
  model: claim('Simulated', 'Bake holds, pump rates and Torr targets, post jitter, spot travel, the resistance curve between readings, playback speeds and trial thresholds are teaching values.'),
}

export const COTTON_CHRONOLOGY = [
  { date: 'Fall 1878 – early 1879', evidence: COTTON_CLAIMS.expansion },
  { date: 'Around 20 August 1879', evidence: COTTON_CLAIMS.house },
  { date: '7 October', evidence: claim(primary, 'Molded-carbon spiral experiments begin.', volume) },
  { date: '21 October', evidence: COTTON_CLAIMS.oil },
  { date: '21 October · nine-cell comparison', evidence: COTTON_CLAIMS.staged },
  { date: '21–22 October', evidence: COTTON_CLAIMS.thread },
  { date: '22 October · 1:30 AM – 3:00 PM', evidence: COTTON_CLAIMS.run },
  { date: '22 October · about 4:00 PM', evidence: COTTON_CLAIMS.fracture },
]
export const AFTER_OCTOBER = [
  { date: '27–28 October', evidence: claim(primary, 'Page 117 lists twenty more materials. The 28 October work includes a new carbonizing furnace and the bulbs marked “Busted by Bohm” on p. 119.', 'rutgers-reel-33', 'rutgers-october-glass') },
  { date: '16 November – 31 December', evidence: claim(primary, 'The cardboard lamp of 16 November answered the team’s purpose. Menlo Park opened for the public demonstration on 31 December.', 'rutgers-carbon-filament', 'rutgers-demo', 'si-nmah-995925') },
]
export const COTTON_REFS = [...new Set([...Object.values(COTTON_CLAIMS), ...COTTON_CHRONOLOGY.map(e => e.evidence), ...AFTER_OCTOBER.map(e => e.evidence)].flatMap(e => e.refs))]
export const COTTON_SOURCES: Source[] = [
  { id: upton, organization: 'Rutgers Edison Papers', title: 'Upton’s notebook N-79-08-22, pp. 171–75 · Doc. 1831, note 2',
    url: 'https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf', notes: 'TAEM 35:868–70 places the increase to 140 ohms within the first half hour.' },
  { id: 'menlo-site-map-1880', organization: 'The Henry Ford', title: 'Map Showing Location of Edison Buildings at Menlo Park, N.J., circa 1880',
    url: 'https://www.thehenryford.org/search?search=EI.1929.504', notes: 'Edison Institute Photographs, EI.1929.504. Approximate relative site positions.' },
  { id: 'menlo-site-photo-1880', organization: 'The Henry Ford', title: 'Menlo Park Compound, Original Site, 1880',
    url: 'https://www.thehenryford.org/collections/explore/artifact/361335', notes: 'Exterior building order in the 1880 photograph.' },
  { id: 'menlo-brick-shop', organization: 'Historical Marker Database', title: 'Menlo Park brick machine shop',
    url: 'https://www.hmdb.org/m.asp?m=162435', notes: 'Fall 1878 construction and early 1879 completion.' },
  { id: 'henry-ford-glass-building', organization: 'The Henry Ford', title: 'Menlo Park Glass House · building collection',
    url: 'https://www.thehenryford.org/collections/explore/artifact/20224', notes: 'Wooden glassblowing shop and Böhm’s attic quarters.' },
  { id: 'rutgers-october-pump', organization: 'Rutgers Edison Papers', title: 'Menlo Park vacuum experiments · 2 October 1879',
    url: 'https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1816_VacuumExpts_10-2-79_linked.pdf', notes: 'Dated notebook entry on mercury pumps, Doc. 1816.' },
]
