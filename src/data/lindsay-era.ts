import type { Source } from './types'

export const LINDSAY_REFERENCES: Source[] = [
  { id: 'fahie-1899-lindsay', organization: 'Internet Archive', title: 'J. J. Fahie, A History of Wireless Telegraphy (1899), pp. 13–21', url: 'https://archive.org/details/historyofwireles00fahiuoft', notes: 'Reprints the April 1834 class notice, Lindsay’s retrospective manuscript and his letter signed 28 October 1835. P. 19 dates the first press notice to 31 July.' },
  { id: 'dnb-1901-lindsay', organization: 'Dictionary of National Biography · Wikisource', title: 'A. H. Millar, “Lindsay, James Bowman” (1901 supplement)', url: 'https://en.wikisource.org/wiki/Dictionary_of_National_Biography,_1901_supplement/Lindsay,_James_Bowman', notes: 'Biographical account of the Dundee manuscripts, the 1835 notices and Lindsay’s later work.' },
  { id: 'mactutor-lindsay', organization: 'University of St Andrews · MacTutor', title: 'James Bowman Lindsay', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Lindsay/', notes: 'Quotes the January 1847 plate-size letter from Millar (1925) and discusses the Watt Institution and the multilingual dictionary.' },
  { id: 'abertay-watt-inst', organization: 'Abertay Historical Society', title: 'J. V. Smith, The Watt Institution Dundee 1824–49 (1977)', url: 'https://abertay.org.uk/wp-content/uploads/2017/11/Watt_Institution_Dundee_reduced.pdf', notes: 'Institutional history of the school where Lindsay taught.' },
  { id: 'hes-thistle-hall', organization: 'Historic Environment Scotland', title: '9–19 (odd nos) Union Street, Dundee · LB25578', url: 'https://portal.historicenvironment.scot/designation/LB25578', notes: 'The Category B listing identifies David Neave’s 1828 building. James MacLaren and Sons remodelled it in 1892. This record documents the building fabric.' },
  { id: 'os-dundee-1857', organization: 'Ordnance Survey · National Library of Scotland', title: 'Dundee town plan, 1857–58, 1:500', url: 'https://mapseries-tilesets.s3.amazonaws.com/towns/dundee1857/openlayers.html', notes: 'Georeferenced town sheets show Thistle Hall on Union Street, its five front bays, assembly floor, rear openings, compartments and stairs before the 1892 alterations.' },
  { id: 'os-dundee-1870', organization: 'Ordnance Survey · National Library of Scotland', title: 'Dundee town plan, 1870, 1:500', url: 'https://mapseries-tilesets.s3.amazonaws.com/towns/dundee1870/openlayers.html', notes: 'Second pre-remodelling survey showing the hall arrangement at the same site.' },
  { id: 'norrie-dundee', organization: 'Internet Archive', title: 'William Norrie, Dundee Celebrities of the Nineteenth Century, “James Bowman Lindsay”', url: 'https://archive.org/details/dundeecelebritienorr', notes: 'Records the January 1836 lecture and the April 1837 repeat. Its weekday for 15 January is inconsistent with the calendar.' },
  { id: 'dundee-listed-outline', organization: 'Dundee City Council', title: 'Dundee Listed Building Outlines, feature 99 · 9–19 Union Street', url: 'https://services.arcgis.com/GlZ1P6ksdiXNYhvC/arcgis/rest/services/Dundee_Listed_Building_Outlines_view/FeatureServer/7/99', notes: 'Modern designation polygon in British National Grid. The frontage between its end vertices measures about 14.9 m. The pre-hotel town plan supplies the playable footprint.' },
  { id: 'fdca-lindsay', organization: 'Friends of Dundee City Archives', title: 'Bill Dow, James Bowman Lindsay', url: 'https://www.fdca.org.uk/James_Bowman_Lindsay.html', notes: 'Secondary account of the Thistle Hall lectures. Its weekday for 15 January 1836 conflicts with the calendar.' },
]
export const LINDSAY_SOURCES = [...LINDSAY_REFERENCES.map(({ id }) => id), 'hist-lindsay-1835']
export const LINDSAY_SUMMARY = 'Documented · In his October 1835 letter James Bowman Lindsay described writing at six or eight inches and reading a book a foot and a half from a small electric light in Dundee.'

type EvidenceLabel = 'Documented' | 'Documented (secondary)' | 'Archival gap' | 'Reconstructed hypothesis' | 'Reconstructed assumption' | 'Simulated' | 'Curatorial interpretation'
export interface LindsayRecord {
  label: EvidenceLabel
  title: string
  text: string
  quotes?: string[]
  sources: string[]
}
export const LINDSAY_RECORDS: LindsayRecord[] = [
  {
    label: 'Documented', title: '11 April 1834 · Classes in South Tay Street',
    text: 'Lindsay announced the return of his Dundee classes on 14 April. The date in Fahie’s reprint is 1834.',
    quotes: ['The battery, already powerful, is undergoing daily augmentation. The light obtained from it is intensely bright, and the number of lights may be increased without limit.', 'Houses and towns will in a short time be lighted by electricity instead of gas, and heated by it instead of coal; and machinery will be worked by it instead of steam — all at a trifling expense.'],
    sources: ['fahie-1899-lindsay'],
  },
  {
    label: 'Documented', title: '25 July 1835 · The experiment',
    text: 'Lindsay gave this date in autobiographical notes later kept at the Albert Institute. The newspaper notice six days after the experiment independently names the Saturday.',
    quotes: ['Several years were spent in experiments, and I obtained a constant stream of light on July 25, 1835.'],
    sources: ['fahie-1899-lindsay', 'dnb-1901-lindsay'],
  },
  {
    label: 'Documented', title: '31 July 1835 · The Dundee, Perth & Cupar Advertiser',
    text: 'The first press announcement described an electric light for flax houses and spinning mills. The performance and safety claims below are the newspaper’s account.',
    quotes: ['Mr. Lindsay, a teacher in town, formerly lecturer to the Watt Institute, succeeded on the evening of Saturday, July 25, in obtaining a constant electric light…', 'in beauty surpasses all others, has no smell, emits no smoke, is incapable of explosion, and not requiring air for combustion can be kept in sealed glass jars. It ignites without the aid of a taper, and seems peculiarly calculated for flax houses, spinning mills, and other places containing combustible materials. It can be sent to any convenient distance, and the apparatus for producing it may be contained in a common chest.'],
    sources: ['fahie-1899-lindsay', 'dnb-1901-lindsay'],
  },
  {
    label: 'Documented', title: '28 October 1835 · Letter to the Dundee Advertiser',
    text: 'Published on 30 October 1835. Fahie reprints the letter on pp. 19–20 with Lindsay’s signature and the 1835 date.',
    quotes: [
      'Electric Light.',
      'Sir,—As a notice of my electric light has been extensively circulated, some persons may be anxious to know its present state, and my views respecting it.',
      'The apparatus that I have at present is merely a small model. It has already cost a great deal of labour, and will yet cost a good deal more before my room is sufficiently lighted. Had circumstances permitted, it would have been perfected two years ago, as my plans were formed then. I am writing this letter by means of it, at 6 inches or 8 inches distant; and, at the present moment, can read a book at the distance of 1 ½ foot. From the same apparatus I can get two or three lights, each of which is fit for reading with. I can make it burn in the open air, or in a glass tube without air, and neither wind nor water is capable of extinguishing it. It does not inflame paper nor any other combustible. These are facts.',
      'As I intend in a short time to give a lecture on the subject, my views on the further progress will be unfolded then. A few of these, however, may be mentioned just now.',
      'Brilliant illumination will be obtained by a light incapable of combustion; and, on its introduction to spinning mills, conflagrations there will be unheard of. Its beauty will recommend it to the fashionable; and the producing apparatus, framed, may stand side by side with the piano in the drawing-room. Requiring no air for combustion, and emitting no offensive smell, it will not deteriorate the atmosphere in the thronged hall. Exposed to the open day, it will blaze with undiminished lustre amidst tempests of wind and rain; and, being capable of surpassing all lights in splendour, it will be used in lighthouses and for telegraphs. The present generation may yet have it burning in their houses and enlightening their streets. Nor are these predictions the offshoots of an exuberant fancy or disordered imagination. They are the anticipated results of laborious research and of countless experiments. Electricity, moreover, is destined for mightier feats than even universal illumination.',
      'J. B. Lindsay. Dundee, Oct. 28, 1835.',
    ],
    sources: ['fahie-1899-lindsay'],
  },
  {
    label: 'Documented (secondary)', title: '1836–37 · The Thistle Hall lectures',
    text: 'Friends of Dundee City Archives dates the public lectures to 15 January 1836 and 21 April 1837 at Thistle Hall, 9–19 Union Street, Dundee. Both dates fell on a Friday. The account prints Thursday for the first. Its “about 10 inches” remains an untraced secondary reading distance. The original lecture reports have yet to be traced. Historic Environment Scotland dates David Neave’s building to 1828 and its remodelling to 1892. The later Ordnance Survey Name Book gives 1840. The listing establishes the building history independently of the lecture dates.',
    sources: ['fdca-lindsay', 'norrie-dundee', 'hes-thistle-hall'],
  },
  {
    label: 'Documented', title: 'The building on Union Street',
    text: 'Historic Environment Scotland attributes Thistle Hall to David Neave in 1828. The listing describes a five-bay sandstone elevation, central round-headed doorway, Ionic pilasters and a central tripartite window. It records the 1892 incorporation into the Royal Hotel and says “INTERIOR: not seen”. The 1857–58 and 1870 town plans both show the assembly floor, four openings in its transverse wall, a rear passage, compartments and stair banks beside Malthouse Close.',
    sources: ['os-dundee-1857', 'os-dundee-1870', 'hes-thistle-hall'],
  },
  {
    label: 'Archival gap', title: 'From a surveyed plan to a walkable hall',
    text: 'The first town plan gives a frontage of about 21.4 m and depths of about 16.0 m and 19.6 m at the rear return. These are readings from the map, made two decades after the lectures. The 1836 room heights, roof profile and connections between floors remain unverified. The exhibit uses a single walking level and cuts the walls off above the visitor. The listed doorway and lower façade details provide the street reference. The numbered worktables and their placement belong to the visitor route.',
    sources: ['os-dundee-1857', 'os-dundee-1870', 'hes-thistle-hall', 'dundee-listed-outline'],
  },
  {
    label: 'Documented', title: '26 January 1847 · One inch square',
    text: 'Twelve years later Lindsay gave the dimensions of the plates in his model battery.',
    quotes: ['The Electric Light I have obtained, being from a model, is necessarily small, the plates being only one inch square; but by enlarging them, a light could be got far surpassing gas in brilliance.'],
    sources: ['mactutor-lindsay'],
  },
  {
    label: 'Archival gap', title: 'What was inside the tube?',
    text: 'The letters leave the emitter’s material, dimensions and shape open. They also leave unanswered how the glass tube was evacuated and sealed, and which metals and liquid Lindsay used in his battery.',
    sources: ['fahie-1899-lindsay', 'mactutor-lindsay'],
  },
  {
    label: 'Reconstructed hypothesis', title: 'Three specimens on a model bench',
    text: 'The wire bridge and stand illustrate a possible incandescent platinum emitter. A charcoal sliver offers a second hypothesis. Fine copper serves as an experimental control. The worktables display the three candidates as exhibit apparatus.',
    sources: ['fdca-lindsay', 'fahie-1899-lindsay'],
  },
  {
    label: 'Reconstructed assumption', title: 'Inside the pine chest',
    text: 'The exhibit uses six single-fluid copper–zinc cells with dilute acid. Becquerel had shown a two-fluid cell in 1829. The Daniell cell came in 1836 and the Bunsen cell in 1841. Lindsay’s later telegraph batteries belong to a different experiment.',
    sources: ['mactutor-lindsay', 'fahie-1899-lindsay'],
  },
  {
    label: 'Simulated', title: 'Reading the instruments',
    text: 'Temperature, light output, electrical readings, polarization, wear and cooling are teaching estimates. The rail estimates illuminance from one branch by the inverse-square law. Its readability threshold and 36-inch comparison are exhibit choices. Glass slows heat loss and oxidation in residual gas. The paper and candle tests show outcomes in this model.',
    sources: ['fahie-1899-lindsay'],
  },
  {
    label: 'Documented (secondary)', title: 'Teaching and later work',
    text: 'MacTutor dates Lindsay’s Watt Institution teaching to October 1828. Fahie and the DNB give 1829. From 1841 to 1858 he taught at Dundee Prison for £50 a year. He patented his water-telegraph system on 5 June 1854 and received a £100 Civil List pension in July 1858. He worked on a dictionary of fifty languages (53 in MacTutor’s account) and published his Chrono-Astrolabe in 1858. His electric light remained unpatented. He died on 29 June 1862 and was buried in Dundee’s Western Cemetery.',
    sources: ['abertay-watt-inst', 'mactutor-lindsay', 'dnb-1901-lindsay', 'hist-lindsay-1835'],
  },
  {
    label: 'Curatorial interpretation', title: 'From a model to a roomful of light',
    text: 'Primary batteries and residual oxygen help explain the difficulty of scaling a model lamp. Grove described enclosing a platinum helix in air around 1840–41. The later attribution of a vacuum coil to De la Rue is unattested. The Sprengel pump of 1865 and dynamo generation later helped make sustained carbon-filament lighting practical at Menlo Park in 1879.',
    sources: ['grove-philmag-1845', 'dilaura-2009', 'rutgers-carbon-filament', 'fahie-1899-lindsay'],
  },
]

export const INCH_M = 0.0254
export const PLATE_SIDE_M = INCH_M
export const CELL_COUNT = 6
export const RAIL_STOPS = [
  { inches: 6, label: '6 in', evidence: 'Documented', task: 'Writing' },
  { inches: 8, label: '8 in', evidence: 'Documented', task: 'Writing' },
  { inches: 18, label: '18 in · 1.5 ft', evidence: 'Documented', task: 'Book reading' },
  { inches: 36, label: '36 in', evidence: 'Simulated', task: 'Far comparison' },
] as const
export type RailDistance = typeof RAIL_STOPS[number]['inches']
export const BURNERS = {
  platinum: { name: 'Thin platinum wire', evidence: 'Reconstructed hypothesis · primary', ohms: 5, thermalK: 1840, area: 0.000018, meltsK: 2041, wear: 0, color: '#c6c4b5' },
  carbon: { name: 'Charcoal sliver', evidence: 'Reconstructed hypothesis · comparison', ohms: 5.6, thermalK: 2250, area: 0.000012, meltsK: Infinity, wear: 0.085, color: '#342921' },
  copper: { name: 'Fine copper wire', evidence: 'Reconstructed control', ohms: 2.1, thermalK: 1480, area: 0.000009, meltsK: 1358, wear: 0.035, color: '#c27d52' },
} as const
export type Burner = keyof typeof BURNERS
