import type { Source } from './types'
import { CELL_BANKS, PRESSURE, THERMAL, fahrenheit } from './delarue-era'

export { CELL_BANKS, THERMAL, fahrenheit }
export const GLOBE = { air: PRESSURE.air, floor: PRESSURE.piston, leak: PRESSURE.leak, blackout: 0.98 } as const
export const BATTERIES = { membrane: 'Silk / bladder cell', napier: 'Napier’s Grove variant' } as const
export const POWDERS = {
  boxwood: { name: 'Boxwood charcoal', resistance: 1, oxidation: 1 },
  plumbago: { name: 'Plumbago', resistance: 0.94, oxidation: 0.78 },
} as const

export const DEMOLEYNS_SUMMARY = 'Documented (primary) · On 21 August 1841, Frederick de Moleyns of Cheltenham received British Patent No. 9053. His lamp used finely pulverized boxwood charcoal or plumbago.'

export const DEMOLEYNS_SOURCES: Source[] = [
  { id: 'ceaj-1841-patent', organization: 'The Civil Engineer and Architect’s Journal', title: 'Patent grants, 1841, vol. IV', url: 'https://archive.org/details/usmodernist-CEAJ-1841', notes: 'Contemporary notice of the seal, the Cheltenham residence and the grant for electricity, illumination and motion.' },
  { id: 'mullins-philmag-1836-caoutchouc', organization: 'Philosophical Magazine', title: 'F. W. Mullins, On the use of caoutchouc for insulation (1836), pp. 120–121', url: 'https://doi.org/10.1080/14786443608648961', notes: 'Mullins’s August account of magneto-electrical machines and rubber insulation in voltaic batteries.' },
  { id: 'mullins-philmag-1836', organization: 'Philosophical Magazine', title: 'F. W. Mullins, Observations on the construction of voltaic batteries (1836), pp. 283–286', url: 'https://doi.org/10.1080/14786443608648996', notes: 'The October paper describes the sustaining battery exhibited at the Royal Institution on 3 June.' },
  { id: 'dib-demoleyns', organization: 'Dictionary of Irish Biography', title: 'Mullins, Frederick William Beaufort', url: 'https://doi.org/10.3318/dib.006045.v1', notes: 'Biographical account of his Kerry origins, family name and electrical work.' },
  { id: 'hist-parliament-mullins', organization: 'History of Parliament', title: 'Stephen Farrell, Mullins, Frederick William (1804–1854)', url: 'https://www.historyofparliamentonline.org/volume/1820-1832/member/mullins-frederick-1804-1854', notes: 'Kerry parliamentary career, royal licence in 1841 and death in Newgate.' },
  { id: 'napier-electrometallurgy-battery', organization: 'James Napier', title: 'A Manual of Electro-Metallurgy, 1852 edition for comparison', url: 'https://archive.org/details/manualofelectrom00napiuoft', notes: 'Edition check. The quoted ammonium-salt recipe has yet to be located by edition and page. This scan does not establish the chemistry of BP 9053.' },
  { id: 'schroeder-1923-history', organization: 'Smithsonian Institution', title: 'Henry Schroeder, History of Electric Light (1923), pp. 13–14', url: 'https://www.gutenberg.org/ebooks/68326', notes: 'Describes the spherical globe, feeding tube, platinum coils and blackening. The later Roberts lamp appears separately.' },
  { id: 'us-159-465-mckeesport', organization: 'United States Reports · Library of Congress', title: 'The Incandescent Lamp Patent, 159 U.S. 465, 476 (1895)', url: 'https://tile.loc.gov/storage-services/service/ll/usrep/usrep159/usrep159465/usrep159465.pdf#page=12', notes: 'The majority quotes the powder materials while examining the breadth of the Sawyer–Man claims.' },
  { id: 'glos-cheltenham-maps', organization: 'Gloucestershire Archives · Know Your Place', title: 'Cheltenham town plans, Merrett (1834/39) and Dangerfield (1855–57)', url: 'https://maps.bristol.gov.uk/kyp/?edition=glos', notes: 'Merrett at 1:3,960 and the Old Town Survey at 1:528 (CBR/B2/9/5/1) supply the townscape context.' },
]

type Evidence = {
  label: 'Documented (primary)' | 'Documented (secondary)' | 'Discrepancy / secondary error' | 'Archival gap' | 'Reconstructed assumption' | 'Simulated' | 'Curatorial interpretation'
  title: string
  text: string
  sources: string[]
}
export const DEMOLEYNS_EVIDENCE: Evidence[] = [
  { label: 'Documented (primary)', title: 'BP 9053 · 21 August 1841',
    text: 'The grant names “Frederick de Moleyns, of Cheltenham, gentleman” and covers “Certain improvements in the production or development of electricity, and the application of electricity for the obtainment of illumination and motion.”',
    sources: ['ceaj-1841-patent', 'pope-1889-incandescent'] },
  { label: 'Documented (secondary)', title: 'The first granted incandescent lamp patent',
    text: 'Schroeder describes a spherical glass globe exhausted “as far as possible.” A wire passed down a charcoal-filled glass tube to a platinum spiral. A second spiral approached from below. Falling grains bridged the small gap and blackened the glass during use.',
    sources: ['schroeder-1923-history', 'eb1911-lighting', 'hist-demoleyns-1841'] },
  { label: 'Documented (primary)', title: 'Mullins’s sustaining battery and caoutchouc',
    text: 'In 1836 Mullins exhibited a sustaining battery at the Royal Institution. He described silk and bladder partitions in October and the use of caoutchouc (India rubber) for electrical insulation in August.',
    sources: ['mullins-philmag-1836', 'mullins-philmag-1836-caoutchouc'] },
  { label: 'Documented (secondary)', title: 'From Kerry to Cheltenham',
    text: 'Born Frederick William Beaufort Mullins on 29 June 1804 in County Kerry, he represented Kerry in Parliament from 1831 to 1837. His family assumed the name de Moleyns by royal licence on 16 February 1841. He died in Newgate Prison on 17 March 1854.',
    sources: ['dib-demoleyns', 'hist-parliament-mullins'] },
  { label: 'Discrepancy / secondary error', title: '9053, 8905 and 8978',
    text: 'The lamp belongs under BP 9053. BP 8905 (29 March 1841) belongs to Alexander Parkes’s electro-deposition work with the Elkingtons. The number 8978 is another secondary miscitation.',
    sources: ['ceaj-1841-patent', 'pope-1889-incandescent'] },
  { label: 'Discrepancy / secondary error', title: 'Cheltenham birthplace and the 1810 date',
    text: 'A 2007 local-history inquiry suggested a Cheltenham birth around 1810. The biographies give 1804 and the Irish account locates his birth in County Kerry. Cheltenham is his residence on the 1841 grant.',
    sources: ['dib-demoleyns', 'hist-parliament-mullins', 'ceaj-1841-patent'] },
  { label: 'Discrepancy / secondary error', title: 'The 1852 stop-cock and the 1845 carbon pencils',
    text: 'The metal cap with a stop-cock pipe belongs to M. J. Roberts’s 1852 lamp. The later attribution of carbon pencils and discs to de Moleyns in 1845 lacks an identified primary grant. The 1845 Starr/King patent, BP 10,919, used solid carbon in a mercury-column vacuum.',
    sources: ['schroeder-1923-history', 'howell-schroeder-1927', 'pope-1889-incandescent'] },
  { label: 'Documented (primary)', title: 'The 1895 McKeesport citation',
    text: 'At 159 U.S. 465, p. 476, the Court quotes “a finely pulverized boxwood charcoal or plumbago” from the English patent. It ruled on the breadth of Sawyer and Man’s claims and expressly left priority undecided.',
    sources: ['us-159-465-mckeesport'] },
  { label: 'Archival gap', title: 'Battery chemistry, glass seals and address',
    text: 'A later account attributed to Napier describes ammonium chloride (NH₄Cl) at the zinc and ammonium nitrate (NH₄NO₃) at the platinum in a porous pot. Its edition and page remain unverified. The enrolled specification and plates would settle the patent’s cell, globe dimensions and motor design. The house requires a census (HO 107) or rate-book identification.',
    sources: ['napier-electrometallurgy-battery', 'ceaj-1841-patent', 'glos-cheltenham-maps'] },
  { label: 'Reconstructed assumption', title: 'Street, fixtures and bench instruments',
    text: 'Merrett’s 1834/39 map and Dangerfield’s 1855–57 Old Town Survey give the Regency street context. The house, passage and workshop are reconstructed at one metre per scene unit. The glass-and-cement neck, hand pump, Fahrenheit dial and banks of four, eight or twelve cells are exhibit fittings.',
    sources: ['glos-cheltenham-maps', 'schroeder-1923-history', 'draper-1847'] },
  { label: 'Simulated', title: 'Pressure, soot and ten seconds of light',
    text: 'The piston has a modeled floor of 0.5 mmHg, with seal leakage toward 8 mmHg. Powder resistance, feed, cell exhaustion and glass transmission set the trial readings. The bright band spans 1750–1980 K. The test requires ten continuous seconds at or above 1800 K before blackout or platinum fusion at 2041 K.',
    sources: ['schroeder-1923-history'] },
  { label: 'Curatorial interpretation', title: 'From a powder bridge to a lasting lamp',
    text: 'Davy heated platinum in open air. Lindsay demonstrated a reading light in 1835. Jobard proposed enclosed carbon in 1838. The earlier De la Rue attribution is disputed, while Grove described a platinum helix. Here loose carbon dirties the glass and primary cells run down. Starr’s solid carbon in 1845, Sprengel’s mercury pump in 1865 and the carbon lamps of Swan (1878) and Edison (1879) show how the emitter, vacuum and supply evolved.',
    sources: ['pope-1889-incandescent', 'grove-philmag-1845', 'schroeder-1923-history', 'hist-swan-1878', 'rutgers-carbon-filament'] },
]
export const LAMP_COMPARISON = [
  { period: '1841 · De Moleyns', emitter: 'A gravity-fed bridge of loose charcoal or plumbago.',
    enclosure: 'A hand-exhausted globe. Stray carbon deposits on the glass.', supply: 'Consumable voltaic cells.',
    sources: ['schroeder-1923-history', 'us-159-465-mckeesport'] },
  { period: '1878–79 · Swan and Edison', emitter: 'A shaped, solid carbon conductor.',
    enclosure: 'Mercury pumps, including the Sprengel pump introduced in 1865, made deeper exhaustion possible.',
    supply: 'Dynamo generation supported a lighting system.', sources: ['schroeder-1923-history', 'hist-swan-1878', 'rutgers-carbon-filament'] },
]
export const DEMOLEYNS_REFS = [...new Set(DEMOLEYNS_EVIDENCE.flatMap(entry => entry.sources))]
