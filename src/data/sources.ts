import type { Source } from './types'

/**
 * Source registry — every historical claim in Light Explorer
 * must trace back to one of these entries.
 */
export const SOURCES: Source[] = [
  {
    id: 'rutgers-batchelor-1830', organization: 'Rutgers Edison Papers',
    title: 'Carbon Spirals, 21 October 1879',
    url: 'https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf',
    notes: 'Batchelor records breakage at platinum junctions, oil and smoke, and experiments with staged heating.',
  },
  {
    id: 'rutgers-batchelor-1831', organization: 'Rutgers Edison Papers',
    title: 'Electric Light, 22 October 1879',
    url: 'https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf',
    notes: 'Batchelor’s eleven-candidate list and the record of the 18-cell cotton-thread test.',
  },
  {
    id: 'rutgers-reel-33', organization: 'Rutgers Edison Papers',
    title: 'Menlo Park notebook N-79-07-31, TAEM 33',
    url: 'https://archive.org/details/edisonmicrofilm33/page/n612/mode/1up',
    notes: 'Page 117 lists twenty materials carbonized on 27 October 1879. Pages 119–123, 135 and 207–211 document subsequent lamp work.',
  },
  {
    id: 'rutgers-september-oxides', organization: 'Rutgers Edison Papers',
    title: '24 September oxide trials · N-79-07-31, p. 77',
    url: 'https://archive.org/details/edisonmicrofilm33/page/n593/mode/1up',
    notes: 'Batchelor’s list of oxides for refractory burners. The list supplies no historical burn times.',
  },
  ...([
    ['october-no17', 615, 'October 28 thread No. 17 · N-79-07-31, p. 123', 'Recorded readings fell from 48 Ω at red heat to 35 Ω. The preceding entry on p. 121 records breakage at three gas jets.'],
    ['october-glass', 613, 'October 28 lamp breakages · N-79-07-31, p. 119', 'Nos. 12–13 were marked “Busted by Bohm.”'],
    ['november-no40', 621, 'November 10 card No. 40 · N-79-07-31, p. 135', 'Batchelor noted excessive resistance of 40,000 Ω.'],
    ['december-muffle', 658, 'December 6–8 glass and muffle trials · N-79-07-31, pp. 207–211', 'Böhm blew the inside glass thinner. Separate entries record weighted carbonization and before/after resistance readings.'],
  ] as const).map(([id, frame, title, notes]) => ({
    id: `rutgers-${id}`, organization: 'Rutgers Edison Papers', title, notes,
    url: `https://archive.org/details/edisonmicrofilm33/page/n${frame}/mode/1up`,
  })),
  {
    id: 'rutgers-dynamo', organization: 'Rutgers Edison Papers',
    title: 'Electric Generator',
    url: 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/designing-the-generator',
    notes: 'Edison, Batchelor and Upton investigated generator design. The large bipolar magnets gave the dynamo its nickname.',
  },
  {
    id: 'si-mary-ann', organization: 'Smithsonian Institution',
    title: 'Edison type Z direct-current dynamo',
    url: 'https://www.si.edu/object/nmah_1287625',
    notes: 'The catalogue records both Long-legged and Long-waisted Mary Ann nicknames.',
  },
  {
    id: 'si-screw-1881', organization: 'Smithsonian Institution',
    title: 'Display of incandescent lamp sockets',
    url: 'https://www.americanhistory.si.edu/es/collections/object/nmah_712271',
    notes: 'The display includes an Edison screw lamp socket dated 1881.',
  },
  ...([
    ['214636', 'Improvement in electric lights', 'Thermally operated regulator for incandescent conductors.'],
    ['214637', 'Improvement in electric lights', 'Heat expands a fluid or air against a diaphragm to operate a shunt.'],
    ['219628', 'Improvement in electric lights', 'A refractory incandescent burner with platinum or iridium and metallic oxides.'],
    ['227229', 'Electric light', 'Later patent for treating a platinum conductor to drive out occluded gases.'],
    ['223898', 'Electric lamp', 'A high-resistance carbon filament enclosed in an exhausted glass bulb.'],
  ] as const).map(([number, title, notes]) => ({
    id: `us-${number}`, organization: 'United States Patent Office', title: `U.S. Patent ${number} · ${title}`,
    url: `https://patents.google.com/patent/US${number}A/en`, notes,
  })),
  {
    id: 'si-nmah-995925',
    organization: 'Smithsonian Institution',
    title: 'Edison "New Year\'s Eve" Lamp',
    url: 'https://www.si.edu/object/edison-new-years-eve-lamp:nmah_995925',
    notes:
      'Documents the 1879 demonstration lamp: glass envelope, bottom neck, top glass tip (vacuum-pump connection), no conventional screw base, two flat contact plates around the neck, horseshoe-shaped carbon filament, platinum clamps and wires, glass stem, copper components. Used in the 31 December 1879 Menlo Park public demonstration, one of approximately 70 lamps.',
  },
  {
    id: 'si-nmah-704361',
    organization: 'Smithsonian Institution',
    title: 'Edison "New Year\'s Eve" Lamp (object record nmah_704361)',
    url: 'https://www.si.edu/object/nmah_704361',
    notes:
      'Object record for the surviving documented lamp used in the New Year\'s Eve 1879 demonstration.',
  },
  {
    id: 'si-lighting-revolution',
    organization: 'Smithsonian Institution — Lighting a Revolution',
    title: 'Lighting a Revolution: 19th Century Invention',
    url: 'https://americanhistory.si.edu/lighting/19thcent/invent19.htm',
    notes:
      'Context for 19th-century incandescent lighting development and earlier inventors.',
  },
  {
    id: 'rutgers-carbon-filament',
    organization: 'Rutgers University — The Thomas Edison Papers',
    title: 'The Carbon-Filament Lamp',
    url: 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp',
    notes:
      'Preserves Charles Batchelor’s 22 October 1879 account of a straight carbonized cotton thread on 18 carbon cells: about half candle power, 113 Ω at the start and about 140 Ω later. After 13½ hours the team increased the battery input; the bulb cracked about an hour later. Also documents the 16 November cardboard lamp as the first to answer the team’s purpose and lists many woods and other materials tried.',
  },
  {
    id: 'rutgers-demo',
    title: 'Demonstrating the New Light',
    organization: 'Rutgers Edison Papers',
    url: 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/demonstrating-the-new-light',
    notes: 'Describes the Machine Shop generator, wiring, street poles and the December 1879 public demonstration.',
  },
  {
    id: 'si-nmah-705033',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Demonstration Incandescent Lamp',
    url: 'https://www.americanhistory.si.edu/it/collections/object/nmah_705033',
    notes:
      'Describes a single-arch Bristol-board filament with platinum screw-clamp connectors. The donor reported the lamp as one used at the 31 December 1879 New Year’s Eve demonstration.',
  },
  {
    id: 'si-nmah-996375',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Edison friction-type keyed lamp socket',
    url: 'https://americanhistory.si.edu/collections/object/nmah_996375',
    notes:
      'Documents the neck contact strips, thread binding, and wooden socket associated with the early Edison lamp.',
  },
  {
    id: 'si-columbia-cardboard',
    organization: 'Smithsonian Institution — Lighting a Revolution',
    title: 'S.S. Columbia and the Edison lighting system',
    url: 'https://americanhistory.si.edu/lighting/scripts/s19c.htm',
    notes:
      'Records that the 1880 S.S. Columbia installation used 115 cardboard-filament lamps and that they survived the two-month voyage. The voyage is not a measured continuous burn-time test.',
  },
  {
    id: 'rutgers-chronology-1871-1880',
    organization: 'Rutgers University — The Thomas Edison Papers',
    title: '1871–1880 Chronology',
    url: 'https://edison.rutgers.edu/life-of-edison/chronology/1871-1880',
    notes:
      'Dates the first bamboo-filament lamp tests to 19 July 1880 and the S.S. Columbia installation to late April 1880. Francis Upton joined as a mathematical and experimental assistant in December 1878.',
  },
  {
    id: 'rutgers-platinum-filament',
    organization: 'Rutgers University — The Thomas Edison Papers',
    title: 'The Platinum-Filament Lamp',
    url: 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-platinum-filament-lamp',
    notes:
      'Describes early mechanical hand pumps, later Geissler and Sprengel mercury-pump arrangements, and Ludwig Boehm’s glassblowing and vacuum-pump work at Menlo Park.',
  },
  {
    id: 'rutgers-menlo-park-expansion',
    organization: 'Rutgers University — The Thomas Edison Papers',
    title: 'Expanding the Laboratory',
    url: 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory',
    notes:
      'Documents Menlo Park’s later machine shop, office and library, smaller workshops, carbon shed, glassblower’s workspace, and worker boarding house.',
  },
  {
    id: 'henry-ford-glass-house',
    organization: 'The Henry Ford',
    title: 'Menlo Park Laboratory Glass House, 1878–1886',
    url: 'https://www.thehenryford.org/collections/explore/artifact/353622',
    notes:
      'Identifies the Glass House as Edison’s glassblowing workspace and Ludwig Boehm as its first master glassblower. The 1878–1886 range spans multiple site arrangements.',
  },
  {
    id: 'cosmopolitan-beard-recollection',
    organization: 'Cosmopolitan',
    title: 'Thomas Edison interview, September 1930 (later recollection)',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Cosmopolitan_1930-09.pdf',
    notes:
      'A later recollection attributed to Edison describes asking Mackenzie for red beard hair for lamp filaments. It does not date the experiment or report a lifetime.',
  },
  {
    id: 'nps-handbook',
    organization: 'National Park Service',
    title: 'Edison National Historical Site — Beehives of Invention (Historical Handbook)',
    url: 'https://www.nps.gov/parkhistory/online_books/hh/edis/edisc2.htm',
    notes:
      'Documents the historical lamp manufacturing sequence: copper wires, platinum sections, glass stem, carbonization, mounting, envelope, evacuation, sealing, life test.',
  },
  {
    id: 'doe-history',
    organization: 'U.S. Department of Energy',
    title: 'The History of the Light Bulb',
    url: 'https://www.energy.gov/articles/history-light-bulb',
    notes:
      'Broader context: incandescent lighting developed through contributions from multiple inventors; Edison made lighting practical and built the surrounding electrical system.',
  },

  // ── 1904 Tungsten era (Just & Hanaman) ──────────────────────
  {
    id: 'si-nmah-1248859',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Non-ductile Tungsten Lamp',
    url: 'https://americanhistory.si.edu/collections/object/nmah_1248859',
    notes:
      'Key evidence for the 1904 era: Just and Hanaman developed early tungsten-filament technology. Tungsten/organic paste was formed through a die, the organic material was baked out, the tungsten was sintered — and the resulting filaments were brittle/non-ductile, requiring multiple filament sections and elaborate mounting.',
  },
  {
    id: 'si-nmah-704238',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Incandescent Lamp with Ductile Tungsten Filament',
    url: 'https://americanhistory.si.edu/collections/object/nmah_704238',
    notes:
      'Used ONLY to distinguish early non-ductile tungsten from the later ductile-tungsten development — never presented as 1904 technology.',
  },
  {
    id: 'si-coolidge-bio',
    organization: 'Smithsonian Institution — Lighting a Revolution',
    title: 'William D. Coolidge — Biography',
    url: 'https://www.americanhistory.si.edu/lighting/bios/coolidge.htm',
    notes:
      'Context for the LATER ductile-tungsten milestone. Coolidge\'s drawn-wire process post-dates the 1904 Just-Hanaman patent and is kept strictly outside the 1904 story.',
  },
  {
    id: 'tungsram-heritage',
    organization: 'Tungsram Heritage',
    title: "Tungsram's Century-Old Leadership Insight — The Tungsten Lamp Story",
    url: 'https://lighting.tungsram.com/en/tungsram-heritage/tungsrams-century-old-leadership-insight-the-tungsten-lamp-story',
    notes:
      'Records the Hungarian patent documentation associated with Just and Hanaman, published 13 December 1904, and the later production development in Újpest — manufacturing technology took years to mature.',
  },
  {
    id: 'patent-us1018502a',
    organization: 'Google Patents — US1018502A',
    title: 'Just & Hanaman — Incandescent Lamp Filament (U.S. patent record)',
    url: 'https://patents.google.com/patent/US1018502A/en',
    notes:
      'Later U.S. patent record containing detailed technical information on Just-Hanaman tungsten filament processes. IMPORTANT: this U.S. filing dates from 1905 and was granted in 1912 — it is NOT the original 1904 Hungarian patent and is never presented as such.',
  },
  {
    id: 'lamptech-tungsram-history',
    organization: 'lamptech.co.uk',
    title: 'Tungsram — Corporate History 1896–1945 (Hungarian patent No. 34541 reproduction)',
    url: 'https://www.lamptech.co.uk/Documents/Companies/Tungsram%20-%20Corporate%20-%20History%201896-1945.pdf',
    notes:
      'Historical material reproducing Hungarian patent No. 34541, published 13 December 1904 — the primary patent anchor of the 1904 era.',
  },
  {
    id: 'aip-langmuir',
    organization: 'AIP — Center for History of Physics',
    title: 'Irving Langmuir — the gas-filled lamp and heat loss from hot wires',
    url: 'https://www.aip.org/history-programs/niels-bohr-library/ex-bibliographies/langmuir',
    notes:
      'Documents Langmuir\'s GE Research Laboratory work: the 1913 nitrogen-filled incandescent lamp, his heat-loss measurements on filaments in gases, and the evaporation/blackening studies that motivated them. Educational-model calibrations in this era follow the qualitative shape of those findings.',
  },
  {
    id: 'lamptech-gasfilled',
    organization: 'lamptech.co.uk',
    title: 'Gas-filled Tungsten Lamps — development history',
    url: 'https://www.lamptech.co.uk/Documents/IN%20Gasfilled.htm',
    notes:
      'History of gas-filled incandescent lamps: nitrogen fills from 1913, argon fills and the coiled-coil as LATER refinements (1920s–1930s), and the role of drawn ductile tungsten (Coolidge 1910) in making coiled filaments possible.',
  },
  {
    id: 'nobel-langmuir',
    organization: 'The Nobel Prize',
    title: 'Irving Langmuir — Nobel Prize in Chemistry 1932',
    url: 'https://www.nobelprize.org/prizes/chemistry/1932/summary/',
    notes:
      'Awards Langmuir the 1932 Nobel Prize in Chemistry for discoveries in surface chemistry — the same surface/adsorption science that began with his lamp work. First industrial laboratory scientist so honored.',
  },
  {
    id: 'sci-history-langmuir',
    organization: 'Science History Institute',
    title: 'Irving Langmuir — biography',
    url: 'https://www.sciencehistory.org/stories/scientists/irving-langmuir/',
    notes:
      'Biography of Langmuir\'s career at the GE Research Laboratory (Schenectady, joined 1909): systematic measurement as method, the gas-filled lamp, and surface chemistry.',
  },
  {
    id: 'patent-us2034540a',
    organization: 'United States Patent Office',
    title: 'Colin J. Smithells · Manufacture of coiled-coil filaments (1936)',
    url: 'https://patents.google.com/patent/US2034540A/en',
    notes: 'Describes winding tungsten around a primary mandrel and winding that assembly around a secondary mandrel to form the double helix.',
  },
  {
    id: 'patent-us2049338a',
    organization: 'United States Patent Office',
    title: 'Carl Trope · Electric incandescent lamp (1936)',
    url: 'https://patents.google.com/patent/US2049338A/en',
    notes: 'Discusses lamps with an argon-rich gas fill and a concentrated coiled-coil filament.',
  },
  {
    id: 'patent-us2145105a',
    organization: 'United States Patent Office',
    title: 'Electric incandescent lamp and similar device (filed 1937)',
    url: 'https://patents.google.com/patent/US2145105A/en',
    notes: 'The drawing and description show the glass bulb, stem, lead wires, support wires, and coiled-coil filament in a mixture such as argon and nitrogen.',
  },
  {
    id: 'philips-1941-efficacy',
    organization: 'Philips Technical Review',
    title: 'W. Elenbaas · The efficiency of incandescent lamps (1941)',
    url: 'https://pearl-hifi.com/06_Lit_Archive/02_PEARL_Arch/Vol_16/Sec_53/Philips_Tech_Review_1936_thru_1986/PTechReview-06-1941-334.pdf',
    notes: 'Compares argon-filled single- and double-coil lamps and reports initial efficacy gains that varied by rating. The Free Lab uses an educational model in that range.',
  },
  {
    id: 'inman-1938-fluorescent',
    organization: 'Illuminating Engineering Society',
    title: 'George E. Inman · Characteristics of Fluorescent Lamps',
    url: 'https://www.brikbase.org/sites/default/files/ies_045.pdf',
    notes: 'Presented August 1938 and printed January 1939. Table I gives the commercial tube ratings and initial output. Figure 2 shows the thermal starter and choke circuit.',
  },
  {
    id: 'smithsonian-1936-fluorescent',
    organization: 'Smithsonian National Museum of American History',
    title: 'GE demonstration fluorescent lamp (1936)',
    url: 'https://www.si.edu/object/nmah_703139',
    notes: 'Surviving experimental tube made at Nela Park in 1936. The object record also documents the 1939 world’s fair displays by GE and Westinghouse.',
  },
  {
    id: 'aiee-1938-fluorescent',
    organization: 'American Institute of Electrical Engineers',
    title: 'George E. Inman and Richard N. Thayer · Low-Voltage Fluorescent Lamps (1938)',
    url: 'https://ethw-images.s3.us-east-va.perf.cloud.ovh.us/ethw/a/a4/AIEE_Summer_Convention%2C_Jun_20-24%2C_1938.pdf',
    notes: 'The original June 1938 convention program credits Inman and Thayer at General Electric for technical paper 38-93.',
  },
  {
    id: 'smithsonian-mazda-f-kit',
    organization: 'Smithsonian National Museum of American History',
    title: 'GE Mazda F demonstration sales kit (ca. 1937)',
    url: 'https://americanhistory.si.edu/collections/object/nmah_751099',
    notes: 'Surviving sales samples document the straight glass tube, end contacts and the 18-inch by 1-inch format.',
  },
  {
    id: 'inman-1954-fluorescent',
    organization: 'General Electric Review',
    title: 'George E. Inman · Fluorescent Lamps—Past, Present, and Future (1954)',
    url: 'https://www.worldradiohistory.com/Archive-Company-Publications/General-Electric-Review/General-Electric-Review-1954-07.pdf#page=37',
    notes: 'Inman’s retrospective dates the GE commercial announcement to April 21, 1938. A photograph and caption show tubes coated with a phosphor suspension in the 1930s.',
  },
  {
    id: 'patent-us2259040a',
    organization: 'United States Patent Office',
    title: 'George E. Inman · Electric discharge lamp',
    url: 'https://patents.google.com/patent/US2259040A/en',
    notes: 'Filed as a division in 1938 from an April 1936 application and granted in 1941. Describes the coating, heated electrodes, exhaust, argon and mercury.',
  },
  {
    id: 'patent-us2182732a',
    organization: 'United States Patent Office',
    title: 'Meyer, Spanner and Germer · Metal vapor lamp',
    url: 'https://patents.google.com/patent/US2182732A/en',
    notes: 'The family claims German priority from December 1926. The U.S. application was filed in 1927 and granted in 1939.',
  },
  {
    id: 'patent-us2449637a',
    organization: 'United States Patent Office',
    title: 'Harold D. Blake and Wilford J. Winninghoff · Fluorescent lamp manufacture',
    url: 'https://patents.google.com/patent/US2449637A/en',
    notes: 'A later manufacturing record filed in 1946 documents coating, baking out the binder, sealing in the end mounts and exhausting the tube.',
  },

  // ── 1959 Quartzline Tungsten-Halogen era ────────────────────
  {
    id: 'si-halogen-timeline',
    organization: 'Smithsonian Institution — Lighting a Revolution',
    title: 'Tungsten Halogen Lamp timeline (1951–1964)',
    url: 'https://americanhistory.si.edu/lighting/scripts/s20t.htm',
    notes: 'Dates the 1951 quartz heat-lamp program, 1953 Fridrich–Wiley iodine experiments, 1954 Quartzline heaters and Zubler investigation, 1956 pilot production, 1957 aircraft wing-tip markers, 1959 500-watt Quartzline general-lighting announcement, and 1964 Philips bromine introduction.',
  },
  {
    id: 'si-halogen-invent20',
    organization: 'Smithsonian Institution — Lighting a Revolution',
    title: 'Working in a Modern Industrial Laboratory',
    url: 'https://americanhistory.si.edu/lighting/20thcent/invent20.htm',
    notes: 'Documents the Nela Park team (Alton Foote, Elmer Fridrich, Emmett Wiley, Edward Zubler, Frederick Mosby), the impurity/repeatability work, and the niche fixture needs of the early Quartzline lamp.',
  },
  {
    id: 'si-halogen-cycle',
    organization: 'Smithsonian Institution — Lighting a Revolution',
    title: 'About the Halogen Cycle',
    url: 'https://americanhistory.si.edu/lighting/webnotes/webnote7.htm',
    notes: 'Explains that the regenerative cycle prevents wall blackening by returning evaporated tungsten elsewhere on the filament, while higher temperature raises efficacy and higher fill pressure extends life.',
  },
  {
    id: 'patent-us2883571a',
    organization: 'United States Patent Office',
    title: 'Elmer G. Fridrich and Emmett H. Wiley · Electric Incandescent Lamp (1959)',
    url: 'https://patents.google.com/patent/US2883571A/en',
    notes: 'Published April 21, 1959. Describes a compact fused-silica/quartz tube with an axial coiled tungsten filament, leads sealed at opposite ends, inert fill gas, and a controlled iodine cycle.',
  },
  {
    id: 'patent-us3208812a',
    organization: 'United States Patent Office',
    title: 'Process and Apparatus for Dosing Electrical Devices (1965)',
    url: 'https://patents.google.com/patent/US3208812A/en',
    notes: 'A later manufacturing patent describing metering iodine and inert gas through an exhaust tubulation before tipping off.',
  },
  {
    id: 'ge-1960-quartzline',
    organization: 'General Electric Lamp Division',
    title: 'GE Quartzline Lamp Catalog (1960, pp. 36–37)',
    url: 'https://www.lamptech.co.uk/Documents/Catalogues/GE%20-%20Catalogue%20-%201960%20US.pdf',
    notes: 'Lists the 500T3Q/CL (500 W, 120 V, T-3 quartz envelope, C-8 filament, recessed single-contact base, 4⅝ in. overall length, ≈2,000 h average life, 21 lm/W) alongside the conventional 500 W PS-40 incandescent lamp (17.5 lm/W).',
  },
]

export const SOURCE_MAP: Record<string, Source> = Object.fromEntries(
  SOURCES.map((s) => [s.id, s]),
)

export function getSources(ids: string[]): Source[] {
  return ids.map((id) => SOURCE_MAP[id]).filter(Boolean)
}
