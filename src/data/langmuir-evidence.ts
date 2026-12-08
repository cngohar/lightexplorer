import { getSources } from './sources'

export const LANGMUIR_PATENT = 'https://patents.google.com/patent/US1180159A/en'
const COOLIDGE = 'https://patents.google.com/patent/US1082933A/en'
const PANORAMA = 'https://www.loc.gov/item/2007661113/'
const SANBORN = 'https://www.loc.gov/item/sanborn06246_005/'
const SANBORN_SHEETS = 'https://tile.loc.gov/image-services/iiif/service:gmd:gmd380m:g3804m:g3804sm:g3804sm_g062461914:06246_1914-'
const NPS = 'https://npgallery.nps.gov/AssetDetail/NRIS/75001227'
const NPS_BUILDING_32 = 'https://parks.ny.gov/documents/shpo/national-register/GEBuilding32SchenectadySchenectadyCounty.pdf#page=12'
export const MAZDA_C_SPECIMEN = 'https://americanhistory.si.edu/collections/object/nmah_995747'

type Claim = {
  title: string
  evidence: 'Documented' | 'Approximate' | 'Missing / gap' | 'Photo-proportioned reconstruction'
  text: string
  refs: [label: string, href: string][]
}

export const SCHENECTADY_SITE: Claim[] = [
  {
    title: '1913 · Schenectady Works',
    evidence: 'Photo-proportioned reconstruction',
    text: 'The 1907 panorama guides the brick industrial skyline and railway setting. The reconstructed wings, dimensions, paths, room placement, and outdoor display are teaching choices.',
    refs: [['Library of Congress · 1907 panorama', PANORAMA]],
  },
  {
    title: '1913 · The research rooms',
    evidence: 'Missing / gap',
    text: 'The 1914 Sanborn key map gives the main GE compound no numbered sheet coverage. Sheet 7 details an engineering laboratory near Dock Street. The 1913 research building number, its footprint, and the room plan remain unknown.',
    refs: [['1914 Sanborn atlas', SANBORN], ['Key map', SANBORN_SHEETS + '0000/full/1300,/0/default.jpg'], ['Sheet 7', SANBORN_SHEETS + '0007/full/1300,/0/default.jpg'], ['NPS · Building 32 nomination', NPS_BUILDING_32]],
  },
  {
    title: '1913 · Research and commercial production',
    evidence: 'Documented',
    text: 'Schenectady was the setting for laboratory experiments and prototype lamp work. Commercial lamp production was associated with Edison Lamp Works in Harrison, New Jersey, and GE’s Nela Park lighting operations in Cleveland.',
    refs: [['GE · Nela Park', 'https://www.ge.com/news/press-releases/ge-lighting-celebrates-100-years-innovation-nela-park-headquarters'], ['Bright · The Electric-Lamp Industry', 'https://homepages.hass.rpi.edu/simonk/pdf/bright1949.pdf']],
  },
]

export const SCHENECTADY_ARCHIVE: Claim[] = [
  {
    title: '1900–1901 · Steinmetz’s carriage barn',
    evidence: 'Documented',
    text: 'GE opened its research laboratory at 233 Liberty Street in Schenectady. The barn burned in February 1901 and research moved to the GE Works.',
    refs: [['miSci / GE · Founding laboratory photograph', 'https://artsandculture.google.com/asset/first-ge-research-laboratory-1900-general-electric-company-and-charles-steinmetz/WQEHNBRGZEzD7Q'], ['NPS · Research laboratory history', NPS]],
  },
  {
    title: '1909–1913 · Langmuir and drawn tungsten',
    evidence: 'Documented',
    text: 'Willis Whitney hired Irving Langmuir in 1909. William D. Coolidge’s hot-swaging and die-drawing process supplied flexible tungsten wire for coiling. His patent was filed June 19, 1912 and granted December 30, 1913.',
    refs: [['Science History Institute · Langmuir', 'https://www.sciencehistory.org/stories/scientists/irving-langmuir/'], ['US 1,082,933 · Coolidge', COOLIDGE]],
  },
  {
    title: '1914 · A new brick laboratory',
    evidence: 'Documented',
    text: 'GE’s 1945 account dates the move to a new brick laboratory to 1914.',
    refs: [['GE · 1945 laboratory history', 'https://iiif.library.cmu.edu/file/CTM_1945_010_001_10001945/CTM_1945_010_001_10001945.pdf#page=52']],
  },
  {
    title: 'Building 5 · Identification and appearance',
    evidence: 'Approximate',
    text: 'The NPS identifies Building 5 as the oldest extant research laboratory building. Its link to the 1914 move is plausible. The circa-1965 photograph gives only broad proportions. The original bay dimensions and room plan remain unknown.',
    refs: [['NPS · National Register #75001227 and property photographs', NPS]],
  },
  {
    title: '1913–c. 1918 · From nitrogen to argon mixtures',
    evidence: 'Documented',
    text: 'The first nitrogen-filled Mazda C lamps were 750 W and 1,000 W. Smaller nitrogen-filled lamps followed, including a 100 W lamp in 1917. The 1913 patent disclosed argon, and the industry history dates wider commercial use of argon–nitrogen mixtures to around 1918.',
    refs: [['US 1,180,159 · Langmuir', LANGMUIR_PATENT], ['Bright · The Electric-Lamp Industry (1949)', 'https://homepages.hass.rpi.edu/simonk/pdf/bright1949.pdf']],
  },
  {
    title: '1922–1950 · Buildings 36 and 37',
    evidence: 'Documented',
    text: 'Building 36 housed WGY radio in 1922. Research occupied Building 37 from 1925 to 1950. Its 36-foot rooftop GE monogram lit up in May 1926.',
    refs: [['NPS · National Register #75001227', NPS]],
  },
  {
    title: '1932 · Nobel Prize in Chemistry',
    evidence: 'Documented',
    text: 'The Nobel Prize recognized Langmuir’s discoveries in surface chemistry.',
    refs: [['Nobel Foundation · 1932 award', 'https://www.nobelprize.org/prizes/chemistry/1932/summary/']],
  },
  {
    title: '1936 · Coiled-coil incandescent',
    evidence: 'Documented',
    text: 'In the later coiled-coil design, the primary helix is wound into a second, larger helix. The 1913 campus lamp represents the earlier single helix.',
    refs: [['US 2,034,540 · Smithells', 'https://patents.google.com/patent/US2034540A/en']],
  },
  {
    title: '1950–1955 · Niskayuna',
    evidence: 'Documented',
    text: 'GE dates the opening of the Niskayuna research campus to October 1, 1950. The Edison Tech Center dates the completed move to 1955.',
    refs: [['GE · Campus opening', 'https://www.geaerospace.com/news/articles/ge-aerospace-research-center-celebrates-75-years-innovation'], ['Edison Tech Center · Laboratory history', 'https://edisontechcenter.org/g-eresearch-lab/']],
  },
]

export const SCHENECTADY_APPARATUS: Claim[] = [
  {
    title: 'Wire & Tool Shop',
    evidence: 'Documented',
    text: 'Coolidge’s process supplied ductile drawn wire. The wire-drawing display, winding tools, and bench position are reconstructions.',
    refs: [['US 1,082,933 · Coolidge', COOLIDGE]],
  },
  {
    title: 'Glass & Exhaust Wing',
    evidence: 'Documented',
    text: 'Langmuir reported roughly 0.001 mm Hg after ordinary mechanical pumping, measured with a McLeod gauge. In special exhaust experiments, a liquid-air trap caught condensable vapors before the pump. The patent describes a separate phosphorus pentoxide dryer for nitrogen and heating the bulb during exhaust. The combined display is reconstructed.',
    refs: [['US 1,180,159 · Langmuir', LANGMUIR_PATENT], ['Langmuir · Tungsten Lamps of High Efficiency', 'https://www.sciencedirect.com/science/article/abs/pii/B9781483199108500197']],
  },
  {
    title: 'Research & Photometry',
    evidence: 'Documented',
    text: 'Langmuir and J. A. Orange measured heat loss, blackening, light output, and lamp life. They reported about 0.5 W per mean horizontal candle and service beyond 1,000 hours for high-efficiency lamps. The rack, 100-hour challenge, and live electrical readouts are teaching reconstructions.',
    refs: getSources(['aiee-langmuir-orange']).map(({ title, url }) => [title, url]),
  },
  {
    title: 'Works Yard · Mazda C',
    evidence: 'Documented',
    text: 'The 750 W and 1,000 W Mazda C lamps of 1913 were nitrogen-filled. The display models the early spherical glass globe with a long neck and a single tungsten helix after US 1,180,159 Figure 3; Smithsonian object nmah_995747 (c. 1925 NBS standard tungsten lamp) serves only as a later gas-filled comparator.',
    refs: [['US 1,180,159 · Spherical figure 3', LANGMUIR_PATENT], ['Smithsonian · c. 1925 Standard tungsten lamp (comparator)', MAZDA_C_SPECIMEN]],
  },
]
