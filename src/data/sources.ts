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
    id: 'si-nmah-751122',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Just sintered tungsten filament lamp, c. 1908',
    url: 'https://americanhistory.si.edu/collections/object/nmah_751122',
    notes: 'Four single arches in series, four upper and six lower supports, and a brass screw base with a porcelain-dome insulator.',
  },
  {
    id: 'ujpest-works-1900',
    organization: 'Újpesti Helytörténeti Értesítő',
    title: 'Váci út works and the 1900 building permit',
    url: 'https://ujpest.hu/galeria/intezmenyek/helytorteneti_ertesito/uhe-202009.pdf#page=8',
    notes: 'The permit documents building functions. The local history describes early yellow brick, metal lintels, and parapets.',
  },
  {
    id: 'osram-dpma',
    organization: 'German Patent and Trade Mark Office',
    title: 'OSRAM word mark · 1906',
    url: 'https://www.dpma.de/docs/english/jahresberichte/annualreport2016.pdf#page=33',
    notes: 'Filed 10 March and registered 17 April 1906.',
  },
  {
    id: 'tungsram-brand-history',
    organization: 'Hungarian Electronic Library',
    title: 'Tungsram brand history',
    url: 'https://mek.oszk.hu/21100/21119/21119.pdf#page=9',
    notes: 'Reports 7.5 lumens per watt and 600 hours for the early lamp.',
  },
  {
    id: 'ujpest-tramway',
    organization: 'Hungarian tramway history archive',
    title: 'The Váci út industrial spur',
    url: 'https://villamosok.hu/balazs/teher/ipvgk/izzo/index.html',
    notes: 'Records a 380 m spur by 1902 and dates the surviving photographs and site plans.',
  },
  {
    id: 'si-nmah-751121',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Kuzel sintered tungsten filament lamp',
    url: 'https://americanhistory.si.edu/collections/object/nmah_751121',
    notes: 'A Vienna lamp dated around 1906. The Smithsonian also spells the name Kutzel in a separate object record.',
  },
  {
    id: 'si-nmah-1248859',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Non-ductile Tungsten Lamp',
    url: 'https://americanhistory.si.edu/collections/object/nmah_1248859',
    notes:
      'General Electric made this licensed lamp around 1908. It used five arches in series, five upper and eight lower hooks, a glass base insulator, a Siemens-type press seal, and a cotton insulator. The record describes the paste process.',
  },
  {
    id: 'si-nmah-704238',
    organization: 'Smithsonian Institution — National Museum of American History',
    title: 'Incandescent Lamp with Ductile Tungsten Filament',
    url: 'https://americanhistory.si.edu/collections/object/nmah_704238',
    notes:
      'This c. 1911 Mazda B used drawn tungsten, six upper and five lower copper support hooks, and Needham’s getter.',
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
      'Filed 6 July 1905 and granted 27 February 1912. It describes pressure-forming mixtures of tungsten or its compounds with an organic binder, then carbonizing the shaped filament.',
  },
  {
    id: 'lamptech-tungsram-history',
    organization: 'Hungarian Electronic Library',
    title: 'The History of Tungsram 1896–1945 · Hungarian Patent 34,541',
    url: 'https://mek.oszk.hu/08800/08856/08856.pdf#page=144',
    notes:
      'The reproduced cover shows 13 December 1904 and a stated priority of 7 October 1904. The patent describes depositing tungsten onto heated carbon.',
  },
  {
    id: 'patent-us1180159a',
    organization: 'U.S. Patent Office',
    title: 'Irving Langmuir · Incandescent Electric Lamp, US 1,180,159',
    url: 'https://patents.google.com/patent/US1180159A/en',
    notes: 'Filed April 19, 1913 and granted April 18, 1916. The worked example uses dry, purified nitrogen. The specification also discloses argon.',
  },
  {
    id: 'patent-us1082933a',
    organization: 'U.S. Patent Office',
    title: 'William D. Coolidge · Ductile tungsten, US 1,082,933',
    url: 'https://patents.google.com/patent/US1082933A/en',
    notes: 'Filed June 19, 1912 and granted December 30, 1913. Describes swaging tungsten and drawing it through dies into wire.',
  },
  {
    id: 'aiee-langmuir-orange',
    organization: 'American Institute of Electrical Engineers',
    title: 'Irving Langmuir and J. A. Orange · Tungsten Lamps of High Efficiency',
    url: 'https://www.sciencedirect.com/science/article/abs/pii/B9781483199108500197',
    notes: 'Presented October 1913. Reports gas-filled tungsten test lamps lasting more than 1,000 hours at about 0.5 W per candle.',
  },
  {
    id: 'bright-lamp-industry',
    organization: 'Arthur A. Bright Jr. · 1949 industry history',
    title: 'The Electric-Lamp Industry',
    url: 'https://homepages.hass.rpi.edu/simonk/pdf/bright1949.pdf',
    notes: 'Records the 750 W and 1,000 W nitrogen-filled Mazda C launch, smaller nitrogen-filled lamps, and wider commercial argon availability around 1918.',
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
      'History of gas-filled incandescent lamps from the first nitrogen-filled Mazda C types in 1913 through later refinements.',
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
  {
    id: 'nela-park-nrhp', organization: 'National Register of Historic Places',
    title: 'Nela Park nomination (1975)',
    url: 'https://www.clevelandheights.gov/DocumentCenter/View/12310/NR_NELAPark?bidId=',
    notes: 'Documents the Georgian Revival quadrangle, named buildings, dates, and placement.',
  },
  {
    id: 'nela-park-pool', organization: 'Cleveland Architecture Foundation',
    title: 'Nela Park and the first industrial park',
    url: 'https://www.clevelandarchitecturefoundation.org/pdfs/CAFNewsletterNo3.pdf',
    notes: 'Retrospective account of the campus and reflecting pool.',
  },
  {
    id: 'ge-burke-memorial', organization: 'National Academy of Engineering',
    title: 'Joseph E. Burke memorial',
    url: 'https://www.nationalacademies.org/read/12884/chapter/5',
    notes: 'Describes GE ceramics research and the group’s move to Niskayuna in 1954.',
  },
  {
    id: 'si-hid-timeline', organization: 'Smithsonian National Museum of American History',
    title: 'Metal Halide and High-Pressure Sodium Lamp timelines',
    url: 'https://americanhistory.si.edu/lighting/scripts/s20t.htm',
    notes: 'Dates material development, patent milestones, public announcements, and Lucalox’s appearance in GE’s catalog.',
  },
  {
    id: 'si-hid-history', organization: 'Smithsonian National Museum of American History',
    title: 'Working in a Modern Industrial Laboratory · HID development',
    url: 'https://americanhistory.si.edu/lighting/20thcent/invent20.htm',
    notes: 'Discusses GE’s metal-halide and high-pressure sodium programs, materials, and revisions.',
  },
  {
    id: 'si-reiling', organization: 'Smithsonian National Museum of American History',
    title: 'Gilbert Reiling and the metal-halide lamp',
    url: 'https://americanhistory.si.edu/lighting/bios/reiling.htm',
    notes: 'Covers Reiling’s 1959–1960 trials and the outer jacket’s ultraviolet filtering.',
  },
  {
    id: 'si-louden-schmidt', organization: 'Smithsonian National Museum of American History',
    title: 'Kurt Schmidt and William Louden',
    url: 'https://americanhistory.si.edu/lighting/bios/kswl.htm',
    notes: 'Describes the development of Lucalox and the work at Schenectady and Nela Park.',
  },
  {
    id: 'si-steinmetz', organization: 'Smithsonian National Museum of American History',
    title: 'Charles Steinmetz’s mercury lamp patent',
    url: 'https://americanhistory.si.edu/lighting/history/patents/stein1.htm',
    notes: 'Describes an early use of halide salts in a mercury discharge.',
  },
  {
    id: 'ies-hps-1965', organization: 'Illuminating Engineering Society',
    title: 'Louden and Schmidt · High-Pressure Sodium Discharge Arc Lamps (1965)',
    url: 'https://www.brikbase.org/sites/default/files/ies_049.pdf#page=1',
    notes: 'Reports construction, starting, spectra, operating temperature, efficacy, and median life for the period 400 W design.',
  },
  {
    id: 'ge-nela-catalog-1956', organization: 'General Electric',
    title: 'GE Lamp Catalog · Lamp Development Laboratory at Nela Park (1956)',
    url: 'https://www.lamptech.co.uk/Documents/Catalogues/GE%20-%20Catalogue%20-%201956%20US.pdf#page=6',
    notes: 'Period photograph of Nela Park workbenches, instruments, storage and laboratory lighting.',
  },
  {
    id: 'nickerson-cie-1964', organization: 'Journal of the Optical Society of America',
    title: 'Dorothy Nickerson · 1963 CIE interim color-rendering method (1964)',
    url: 'https://opg.optica.org/josa/abstract.cfm?uri=josa-54-2-279',
    notes: 'Describes a contemporary color-rendering method based on test colors and a reference illuminant.',
  },
  {
    id: 'patent-us2841179a', organization: 'United States Patent Office',
    title: 'General Electric · Exhaust machine (1958)',
    url: 'https://patents.google.com/patent/US2841179A/en',
    notes: 'Figures and description show lamp exhaust tubing connected through valves to vacuum conduits.',
  },
  {
    id: 'patent-us2562693a', organization: 'United States Patent Office',
    title: 'General Electric · Magnetic core (1951)',
    url: 'https://patents.google.com/patent/US2562693A/en',
    notes: 'Documents hum as a consideration in magnetic lighting ballasts.',
  },
  {
    id: 'patent-us3026210a', organization: 'United States Patent Office',
    title: 'Robert Coble · Transparent alumina and method of preparation',
    url: 'https://patents.google.com/patent/US3026210A/en',
    notes: 'Granted March 20, 1962. Documents magnesia-assisted sintering and cites the June 1958 parent filing.',
  },
  {
    id: 'patent-us2971110a', organization: 'United States Patent Office',
    title: 'Kurt Schmidt · Metal vapor lamps',
    url: 'https://patents.google.com/patent/US2971110A/en',
    notes: 'Filed August 26, 1959. Documents early work on metal-vapor lamps.',
  },
  {
    id: 'patent-us3234421a', organization: 'United States Patent Office',
    title: 'Gilbert Reiling · Metallic halide electric discharge lamps',
    url: 'https://patents.google.com/patent/US3234421A/en',
    notes: 'Filed January 23, 1961 and granted February 8, 1966. Describes the arc tube, starting electrode, and halide fills.',
  },
  {
    id: 'patent-us3248590a', organization: 'United States Patent Office',
    title: 'Kurt Schmidt · High pressure sodium vapor lamp',
    url: 'https://patents.google.com/patent/US3248590A/en',
    notes: 'Filed March 1, 1963 and granted April 26, 1966.',
  },
  {
    id: 'patent-us3243635a', organization: 'United States Patent Office',
    title: 'William Louden and Richard Pinter · Ceramic lamp construction',
    url: 'https://patents.google.com/patent/US3243635A/en',
    notes: 'Filed December 27, 1962. Documents the use of niobium caps with translucent alumina.',
  },
  {
    id: 'lamptech-lucalox-prototype', organization: 'Lamptech',
    title: 'GE Lucalox prototype specimen (circa 1965)',
    url: 'https://www.lamptech.co.uk/Spec%20Sheets/D%20SHP%20GE%20LU500.htm',
    notes: 'Specialist account of one prototype with an internal amalgam charge.',
  },
  {
    id: 'lamptech-metal-arc', organization: 'Lamptech',
    title: 'Sylvania Metal-Arc specimen (1965)',
    url: 'https://www.lamptech.co.uk/Spec%20Sheets/D%20MHQ%20Sylvania%20M400.htm',
    notes: 'Specialist account of one early Sylvania specimen.',
  },

  // ── 1980–1989 Philips SL-18 Compact Fluorescent (Terneuzen) ───
  {
    id: 'si-cfl-timeline',
    organization: 'Smithsonian National Museum of American History',
    title: 'Compact Fluorescent Lamp timeline',
    url: 'https://www.americanhistory.si.edu/lighting/scripts/s20t.htm',
    notes: 'Dates the 1977 GE Hammer spiral prototype, 1978 Vrenken phosphor milestone, 1980 Philips SL-18 launch, and 1983 PL-9 modular lamp.',
  },
  {
    id: 'si-vrenken',
    organization: 'Smithsonian National Museum of American History',
    title: 'Louis Vrenken and Johan B.J. van Overveld',
    url: 'https://www.americanhistory.si.edu/lighting/bios/vrenkn.htm',
    notes: 'Documents Eindhoven phosphor development under Vrenken and SL-18 commercial availability.',
  },
  {
    id: 'philips-tech-review-1977',
    organization: 'Philips Technical Review',
    title: 'The behaviour of phosphors with aluminate host lattices (1977)',
    url: 'https://pearl-hifi.com/06_Lit_Archive/02_PEARL_Arch/Vol_16/Sec_53/Philips_Tech_Review/PTechReview-37-1977-221.pdf#page=1',
    notes: 'Describes rare-earth aluminate phosphors developed by Philips Lighting and cites 1974–1975 work.',
  },
  {
    id: 'patent-gb1517883a',
    organization: 'UK Patent Office',
    title: 'Philips · Luminescent material (GB1517883A)',
    url: 'https://patents.google.com/patent/GB1517883A/en',
    notes: 'Rare-earth aluminate phosphor patent with a 1975 priority date and 1978 publication date.',
  },
  {
    id: 'lamptech-sl1000',
    organization: 'Lamptech',
    title: 'Philips SL1000 experimental compact fluorescent (1976)',
    url: 'https://www.lamptech.co.uk/Spec%20Sheets/D%20FLCi%20Philips%20SL1000.htm',
    notes: 'Specialist history describing Jan Hasker’s 1976 Eindhoven prototype and Vrenken’s aluminate phosphors.',
  },
  {
    id: 'lamptech-hammer',
    organization: 'Lamptech',
    title: 'Edward E. Hammer biography',
    url: 'https://www.lamptech.co.uk/Documents/People%20-%20Hammer%20EE.htm',
    notes: 'Secondary historical account dating Philips’ SL press introduction in Amsterdam and New York to 28 March 1980.',
  },
  {
    id: 'elpais-sl-1980',
    organization: 'EFE via El País',
    title: 'SL lamp launch report (1 April 1980)',
    url: 'https://elpais.com/diario/1980/04/01/sociedad/323391603_850215.html',
    notes: 'Contemporary report of Amsterdam and New York presentations the previous weekend and limited European retailer deliveries.',
  },
  {
    id: 'si-cfl-tech',
    organization: 'Smithsonian National Museum of American History',
    title: 'Compact Fluorescent Technology',
    url: 'https://americanhistory.si.edu/lighting/tech/cfl.htm',
    notes: 'Explains folded compact fluorescent tubes and the contrast between integral and modular ballast designs.',
  },
  {
    id: 'si-nmah-751322',
    organization: 'Smithsonian National Museum of American History',
    title: 'Philips SL-18 Electronic demonstration lamp (object record)',
    url: 'https://americanhistory.si.edu/collections/object/nmah_751322',
    notes: 'Preserves a later electronic SL-18 demonstration while documenting the earlier magnetic-ballast SL-18.',
  },
  {
    id: 'si-nmah-751318',
    organization: 'Smithsonian National Museum of American History',
    title: 'Westinghouse Econ-Nova compact fluorescent (1981)',
    url: 'https://www.si.edu/object/nmah_751318',
    notes: 'Records an approximately 18-inch folded arc path in a replaceable tube (“hook”) with a separate ballast capsule.',
  },
  {
    id: 'si-nmah-751188',
    organization: 'Smithsonian National Museum of American History',
    title: 'GE Edward E. Hammer spiral CFL prototype (c. 1976)',
    url: 'https://www.si.edu/object/nmah_751188',
    notes: 'Shelved prototype that required fragile glass bending and costly new manufacturing machinery.',
  },
  {
    id: 'philips-sl18-1980-uk',
    organization: 'Philips Lighting (UK)',
    title: 'SL Low-Energy Replacement for the Filament Lamp (1980 UK datasheet)',
    url: 'https://www.lamptech.co.uk/Documents/Datasheets/Philips%20-%20Datasheet%20-%20FLCi%20SL%20-%201980%20UK.pdf#page=1',
    notes: 'Cutaway and launch ratings for the magnetic SL-18: 18 W total, 900 lm prismatic / 750 lm opal vs 75 W GLS (940 lm), 5,000 h life, CRI Ra 80, <2 s start at 240 V, 160 × 72 mm, 520 g.',
  },
  {
    id: 'philips-1985-us',
    organization: 'North American Philips Lighting',
    title: 'Philips 1985 North American catalog (p. 71)',
    url: 'https://www.lamptech.co.uk/Documents/Catalogues/Philips%20-%20Catalogue%20-%201985%20US.pdf#page=71',
    notes: 'Lists a North American SL*18 with a built-in electronic ballast and 7,500-hour average rated life.',
  },
  {
    id: 'philips-1989-uk',
    organization: 'Philips Lighting (UK)',
    title: 'Philips 1989 UK catalog (p. 61)',
    url: 'https://www.lamptech.co.uk/Documents/Catalogues/Philips%20-%20Catalogue%20-%201989%20UK.pdf#page=61',
    notes: 'Lists an 8,000-hour SL family rating and distinguishes the 18 W decorative SL*D from the 20 W electronic SL*DE.',
  },
  {
    id: 'zelandeth-sl18',
    organization: 'Zelandeth Lamp Collection',
    title: 'Philips SL*18 specimen notes (1983 specimen)',
    url: 'https://zelandeth.org/lamps/cf/philips-sl18/index.htm',
    notes: 'Collector notes reporting roughly 3–4 minutes warm-up to full output and twice-mains flicker on a magnetic SL*18.',
  },
  {
    id: 'philips-flicker-guide',
    organization: 'Philips Lighting',
    title: 'Lighting Hardware · Lamp flicker guide',
    url: 'https://images.philips.com/is/content/PhilipsConsumer/PDFDownloads/Global/ODLI20160609_001-UPD-en_AA-Lighting-Hardware-17122012.pdf#page=69',
    notes: 'Explains 100 Hz / 120 Hz light modulation on 50 Hz / 60 Hz mains.',
  },
  {
    id: 'lamptech-dulux-el',
    organization: 'Lamptech',
    title: 'Osram Dulux EL electronic CFL history',
    url: 'https://www.lamptech.co.uk/Spec%20Sheets/D%20FLCi%20Osram%20DuluxEL15.htm',
    notes: 'Documents the 1982 Philips-Westinghouse SL Electronic alongside Osram’s 1985 mass-produced Dulux EL.',
  },
  {
    id: 'philips-tech-review-1985',
    organization: 'Philips Technical Review',
    title: 'Progress in fluorescent lamps (1985/86)',
    url: 'https://pearl-hifi.com/06_Lit_Archive/02_PEARL_Arch/Vol_16/Sec_53/Philips_Tech_Review/PTechReview-42-1985_86-342.pdf#page=1',
    notes: 'Covers low-pressure mercury discharge physics, rare-earth phosphors, and compact folded-tube engineering.',
  },
  {
    id: 'pnnl-cfl-america',
    organization: 'Pacific Northwest National Laboratory',
    title: 'Compact Fluorescent Lighting in America (PNNL-15730)',
    url: 'https://www.pnnl.gov/main/publications/external/technical_reports/PNNL-15730.pdf',
    notes: 'Documents U.S. market adoption barriers, 1% of U.S. bulb sales volume in 1991, electronic ballast transition, and post-2001 promotion.',
  },
  {
    id: 'zeeland-philips-terneuzen',
    organization: 'Encyclopedie van Zeeland',
    title: 'Philips Terneuzen',
    url: 'https://www.encyclopedievanzeeland.nl/Philips_Terneuzen',
    notes: 'Records the 1964 Haarmanweg opening, 1971 hall addition, 1985 warehouse, 1989 SL-production photo record, 1995 assembly transfer, and local De Stem claim.',
  },
  {
    id: 'streetlightonline-sl18d',
    organization: 'Streetlightonline',
    title: 'Philips CFL specimens · Terneuzen SL*18D',
    url: 'https://www.streetlightonline.co.uk/Collection/Lamps/CFL/Philips/index.htm',
    notes: 'Collector date-code record identifying a decorative SL*18D lamp made at Terneuzen in March 1989.',
  },
  {
    id: 'tue-reinders-1986',
    organization: 'Eindhoven University of Technology',
    title: 'J.H.C. Reinders · Mechanized assembly in PL production (1986 thesis)',
    url: 'https://pure.tue.nl/ws/portalfiles/portal/46844428/436418-2.pdf',
    notes: 'Machine-plan schematics for pin-based PL lamp assembly (including a Terneuzen variant and 1985 visit); distinct from integral SL-18 production.',
  },
  {
    id: 'sob-terneuzen-cart-1978',
    organization: 'SOB Winschoten',
    title: 'Digitized 1978 Philips Terneuzen cart drawing',
    url: 'https://www.sobwinschoten.nl/nieuws/2024-07-22-bouwtekening/',
    notes: 'Period Terneuzen personnel/material/powder cart drawing; does not document a building footprint.',
  },
  {
    id: 'propertynl-terneuzen',
    organization: 'PropertyNL',
    title: 'Former Philips Lighting complex in Terneuzen (2018)',
    url: 'https://propertynl.com/Nieuws/Voormalig-fabriekscomplex-Philips-Lighting-in-Terneuzen-te-koop/f4ee19ee-3f58-42aa-8e9a-3094910cac65',
    notes: 'Later property description noting a roughly seven-hectare multi-building complex with offices, factory halls, yards, and storage.',
  },
]

export const SOURCE_MAP: Record<string, Source> = Object.fromEntries(
  SOURCES.map((s) => [s.id, s]),
)

export function getSources(ids: string[]): Source[] {
  return ids.map((id) => SOURCE_MAP[id]).filter(Boolean)
}
