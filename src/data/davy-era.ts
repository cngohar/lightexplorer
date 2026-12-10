import type { Source } from './types'

function journalPage(image: number) {
  return 'https://iiif.wellcomecollection.org/image/b21299031_' + String(image).padStart(4, '0') + '.jp2/full/1100,/0/default.jpg'
}

export const DAVY_REFERENCES: Source[] = [
  { id: 'davy-battery-1802', organization: 'Royal Institution · Wellcome Collection', title: 'H. Davy, theatre experiments, vol. I, p. 165 (1802)', url: journalPage(189), notes: '150 copper–zinc and 50 silver–zinc pairs. Davy describes four-inch-square plates cemented into four wooden boxes. The fluid was water with about one hundredth of its weight of nitric acid.' },
  { id: 'davy-specimens-1802', organization: 'Royal Institution · Wellcome Collection', title: 'H. Davy, theatre experiments, p. 166', url: journalPage(190), notes: 'Davy describes the platinum slips, steel wire, copper leaf, brass contacts and the white charcoal contact spark.' },
  { id: 'davy-large-plates', organization: 'Royal Institution · Wellcome Collection', title: 'H. Davy, laboratory experiments, p. 209', url: journalPage(233), notes: 'A separate trough with 20 pairs of thirteen-inch plates brought three inches of fine iron wire to white heat.' },
  { id: 'rumford-theatre', organization: 'Royal Institution · Wellcome Collection', title: 'Count Rumford, report of 26 April 1802, p. 113', url: journalPage(137), notes: 'Semicircular theatre, rectangular extension, eleven lower rows, three gallery rows and a covered passage eight feet wide.' },
  { id: 'rumford-rooms', organization: 'Royal Institution · Wellcome Collection', title: 'Count Rumford, building report, p. 114', url: journalPage(138), notes: 'Four entrances, green moreen cushions, roof lantern, apparatus-room door, repository dimensions and the laboratory furnaces.' },
  { id: 'rumford-reading', organization: 'Royal Institution · Wellcome Collection', title: 'Count Rumford, building report, p. 116', url: journalPage(140), notes: 'The principal reading room measured 26 by 24 feet. Two green-cloth tables each measured 11 feet by 3 feet 10 inches.' },
  { id: 'ri-theatre-drawings', organization: 'Royal Institution', title: 'Building a home for science · the original theatre', url: 'https://www.rigb.org/explore-science/explore/blog/building-home-science-history-ri-theatre', notes: 'Thomas Webster’s theatre was completed in 1800. Surviving sketches include a cross section and an earlier temporary library seating plan.' },
  { id: 'webster-gallery-stair', organization: 'H. Bence Jones · Project Gutenberg', title: 'The Royal Institution, Its Founder and First Professors (1871)', url: 'https://www.gutenberg.org/ebooks/46869', notes: 'Webster recalled a flat ceiling and a separate stone stair from the street to the gallery.' },
  { id: 'ri-albemarle-street', organization: 'Royal Institution', title: 'No. 21 Albemarle Street and its later façade', url: 'https://www.rigb.org/about-us/our-history', notes: 'The Institution bought No. 21 in 1799. Vulliamy’s new façade was completed in 1837. The Georgian street elevation shown here is interpretive.' },
  { id: 'davy-petrov-arcs', organization: 'IEEE Transactions on Plasma Science', title: 'A. Anders, Early continuous discharges (2003)', url: 'https://www.osti.gov/servlets/purl/823202', notes: 'Petrov produced continuous arcs in 1802 and published in 1803, predating Davy’s later arc experiments.' },
]
export const DAVY_SOURCES = DAVY_REFERENCES.map((source) => source.id)

export const SPECIMENS = {
  platinum: { name: 'Platinum slip', lookFor: 'Watch the thin slip brighten and its ends draw apart.', observation: 'The thin slip became white-hot, fused and scintillated at its edges. Davy left the question of oxidation unresolved.', color: '#c8c4bc' },
  steel: { name: 'Steel wire', lookFor: 'Compare the light at the connection with the colour along the wire.', observation: 'Four inches of steel wire glowed red along its length and burned intensely white at the connection.', color: '#879097' },
  copper: { name: 'Copper leaf', lookFor: 'Compare the colour of the leaf with the light at its edges.', observation: 'The leaf became red-hot. Its edges flared green and scattered vivid sparks.', color: '#bb6746' },
  charcoal: { name: 'Charcoal contacts', lookFor: 'Watch the instant the tips touch, then follow the glow as they separate.', observation: 'Touching pieces of well-burned charcoal gave a vivid white spark. Red embers persisted after contact.', color: '#35302b' },
} as const

export type Specimen = keyof typeof SPECIMENS
export const SPECIMEN_IDS = Object.keys(SPECIMENS) as Specimen[]
export const INSPECTIONS = ['Assembly', 'Cutaway', 'Disassemble', 'Thermal view'] as const
export type Inspection = typeof INSPECTIONS[number]
export const DAVY_INTERPRETATION = 'Current can heat an exposed conductor until it emits light. The specimen, its dimensions, the battery and heat losses determine what happens next. Later lamp makers also had to control the atmosphere around their filaments.'
