import type { Source } from './types'

export const ARC_REFERENCES: Source[] = [
  { id: 'davy-elements-85', organization: 'Wellcome Collection', title: 'Davy, Elements of Chemical Philosophy (1812), p. 85', url: 'https://iiif.wellcomecollection.org/image/b21113944_0099.jp2/full/1100,/0/default.jpg', notes: 'Philadelphia edition. The battery specification, charcoal dimensions, first spark and ascending arch.' },
  { id: 'davy-elements-86', organization: 'Wellcome Collection', title: 'Elements of Chemical Philosophy, p. 86', url: 'https://iiif.wellcomecollection.org/image/b21113944_0100.jp2/full/1100,/0/default.jpg', notes: 'The four-inch discharge in air, refractory materials and purple light in an exhausted receiver.' },
  { id: 'davy-elements-volume', organization: 'Smithsonian Libraries · Internet Archive', title: 'Elements of Chemical Philosophy (1812), London edition', url: 'https://archive.org/details/ElementschemicaVol1Davy', notes: 'Volume I, including the removable copper–zinc assemblies and Plate III, figures 17 and 18.' },
  { id: 'davy-bakerian-1809', organization: 'Royal Society · Internet Archive', title: 'Bakerian Lecture for 1809, Philosophical Transactions 100, pp. 16–74', url: 'https://archive.org/details/philtrans02798000', notes: 'Read 16 November 1809, printed 1810. Davy used 500 and 1,000 double plates. The whole combination had yet to be put into action.' },
  { id: 'davy-battery-1810', organization: 'Royal Society · Internet Archive', title: 'Researches on the oxymuriatic acid, Philosophical Transactions 100, pp. 231–257', url: 'https://archive.org/details/philtrans09261763', notes: 'On 12 July 1810 Davy reported experiments with all 2,000 double plates, including charcoal heated in gas.' },
  { id: 'paris-davy-subscription', organization: 'Wellcome Collection', title: 'J. A. Paris, The Life of Sir Humphry Davy (1831)', url: 'https://wellcomecollection.org/works/jg9ht7gj', notes: 'Transcribes the Managers’ minute of 11 July 1808 directing that a subscription book be opened at the Steward’s office.' },
  { id: 'unwin-davy-subscription', organization: 'British Journal for the History of Science · Warwick', title: 'P. and R. Unwin, “A devotion to the experimental sciences and arts” (2007)', url: 'https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf', notes: 'Subscription ledger, RI Archives Box File IIA, Item 81, and Managers’ Minutes. Documents the sums, Pepys’s supervision, Wedgwood payment and basement research purpose.' },
  { id: 'davy-elements-81', organization: 'Wellcome Collection', title: 'Davy, Elements of Chemical Philosophy (1812), §24, p. 81', url: 'https://iiif.wellcomecollection.org/image/b21113944_0095.jp2/full/1100,/0/default.jpg', notes: 'Describes cemented wooden troughs and copper-slip plate sets that can be lifted from porcelain cells while retaining the fluid.' },
]

export const ARC_SOURCES = [...ARC_REFERENCES.map((source) => source.id), 'webster-gallery-stair', 'hist-davy-petrov-1802', 'ri-theatre-drawings', 'rutgers-carbon-filament']
export const ARC_SUMMARY = 'The Royal Institution subscribed for a new battery in 1808. Davy reported using all 2,000 double plates in 1810 and first published his four-inch open-air charcoal arc in 1812.'
export const ARC_EVIDENCE = [
  { label: 'Documented', title: 'The subscription and commissioning', text: 'On 30 June 1808 Davy called the old battery “quite worn out.” A spring proposal for 500 pairs gave way to the 11 July subscription. A circular followed on 25 July and books reached the Public Rooms on 1 August. By 26 March 1809, 80 subscribers had pledged £1,012 10s. Of these, 50 paid £573 5s. The 1809 accounts give £578. Unwin and Unwin trace the discrepancy and correct Bence Jones’s later £520 figure. W. H. Pepys supervised construction. The Managers recorded £41 17s. 3d. for Wedgwood on 20 February 1809.', sources: ['paris-davy-subscription', 'webster-gallery-stair', 'unwin-davy-subscription'] },
  { label: 'Documented', title: 'When the whole battery came into use', text: 'On 16 November 1809 Davy described working with 500 and 1,000 double plates. “As yet, the whole combination has not been put into action.” His 12 July 1810 paper reported all 2,000 in use. The first printed account of the four-inch arch appeared in Elements of Chemical Philosophy in 1812.', sources: ['davy-bakerian-1809', 'davy-battery-1810', 'davy-elements-85', 'davy-elements-86'] },
  { label: 'Documented', title: 'Inside the sunk laboratory', text: 'Two hundred porcelain instruments each held ten double plates. Each single plate had 32 square inches of metal surface, each copper–zinc pair 64, and the battery 128,000 in total. Davy specified 60 parts water to one each of nitric and sulphuric acid. A copper slip joined each removable pair.', sources: ['davy-elements-85', 'davy-elements-volume', 'unwin-davy-subscription'] },
  { label: 'Documented', title: 'Lifting the plates', text: 'In section 24 Davy describes introducing the metal pairs separately into the porcelain troughs or carrying several on baked wood. The sets could be taken out while the liquid stayed in the cells. The exhibit groups this handling by rack.', sources: ['davy-elements-81', 'davy-elements-85'] },
  { label: 'Documented', title: 'Two pieces of charcoal', text: 'The rods were about an inch long and a sixth of an inch across. A spark jumped at 1/30 to 1/40 inch. Withdrawing the white-hot points drew “a most brilliant ascending arch of light” at least four inches long. Platinum and several minerals fused in it. At a quarter inch of mercury in a receiver, the spark jumped nearly half an inch and the discharge extended six or seven inches, “producing a most beautiful corruscation of purple light”.', sources: ['davy-elements-85', 'davy-elements-86'] },
  { label: 'Reconstructed', title: 'From the cellar to the lecture bench', text: 'The subscription funded basement laboratory research. Babington suggested glass partitions. Their use here, the four racks, the leads to the main lecture theatre, and the screw-driven brass and glass holders are a reconstruction. The laboratory also had access to a small basement research theatre.', sources: ['unwin-davy-subscription', 'davy-elements-volume', 'ri-theatre-drawings'] },
  { label: 'Simulated', title: 'Reading the instruments', text: 'Touching the points strikes the exhibit arc. Its critical gap, current, voltage, temperature, light output, erosion and probe response are model estimates. Feeding the points compensates for the charcoal consumed during a run.', sources: ['davy-elements-85', 'davy-elements-86'] },
] as const
export const ARC_INTERPRETATION = 'Vasily Petrov sustained a carbon arc in 1802 and published in 1803. The brilliant arc and its rapidly consumed points later suited outdoor street lighting. The enclosed carbon filament at Menlo Park in 1879 offered a gentler light for interiors.'

export const BANK_IDS = ['I', 'II', 'III', 'IV'] as const
export type BankId = typeof BANK_IDS[number]
export const INSTRUMENTS_PER_BANK = 50
export const PAIRS_PER_INSTRUMENT = 10
export const SINGLE_PLATE_AREA_IN2 = 32
export const DOUBLE_PLATE_AREA_IN2 = 2 * SINGLE_PLATE_AREA_IN2
export const TOTAL_PAIRS = BANK_IDS.length * INSTRUMENTS_PER_BANK * PAIRS_PER_INSTRUMENT
export const TOTAL_METAL_AREA_IN2 = TOTAL_PAIRS * DOUBLE_PLATE_AREA_IN2

export const INCH = 0.0254
export const CHARCOAL_LENGTH = INCH
export const CHARCOAL_DIAMETER = INCH / 6
export const ARC_PRESETS = {
  air: { label: 'Open air', observedIn: 4, blowoutIn: 4.25, colour: '#fff1be' },
  receiver: { label: 'Exhausted receiver', observedIn: 6, blowoutIn: 7.15, colour: '#bf9dff' },
} as const
export type Atmosphere = keyof typeof ARC_PRESETS
