import type { CflClaim } from '@/data/cfl-era'
import type { CflFocus, CflRoom } from './cfl-layout'

export const CFL_EVIDENCE: Record<CflRoom, CflClaim[]> = {
  yard: [
    {
      title: 'Haarmanweg twin-courtyard campus',
      text: 'The Philips plant at Mr. F.J. Haarmanweg 25 opened in 1964, added a third hall in 1971, and opened an energy-saving-lamp warehouse in 1985. Dutch BAG/Kadaster records show connected 1964–1976 production wings wrapping inner courtyards (binnentuinen) west of Haarmanweg, with a gatehouse at the east drive.',
      flag: 'historical',
      sourceRefs: ['zeeland-philips-terneuzen', 'propertynl-terneuzen', 'pdok-bag-terneuzen'],
    },
    {
      title: 'Cadastral blockout and 1978 material cart',
      text: 'Building placement follows Kadaster BAG footprints (omitting post-2008 infill) at playable campus scale. A 1978 Terneuzen drawing documents a material/powder cart rather than a floor plan; exact interior room divisions and 1985 warehouse bay siting remain interpretive reconstructions.',
      flag: 'interpretation',
      sourceRefs: ['sob-terneuzen-cart-1978', 'pdok-bag-terneuzen'],
    },
  ],
  hall: [
    {
      title: 'Representative production hall',
      text: 'No dated 1980s Terneuzen architectural floor plan or SL-18 line layout was recovered. Room geometry, station positions, and the simplified worker assembly sequence are interpretive reconstructions.',
      flag: 'interpretation',
      sourceRefs: ['zeeland-philips-terneuzen', 'philips-sl18-1980-uk'],
    },
    {
      title: 'PL-line engineering station (1986 thesis)',
      text: 'J.H.C. Reinders’ 1986 TU/e thesis preserves machine-plan schematics for mechanized pin-based PL production and notes a November 1985 Terneuzen visit. It is shown here as PL-line engineering, distinct from integral SL-18 assembly.',
      flag: 'historical',
      sourceRefs: ['tue-reinders-1986'],
    },
    {
      title: 'Eindhoven phosphor work vs Terneuzen production',
      text: 'Philips’ rare-earth aluminate phosphors and Jan Hasker’s 1976 SL1000 prototype are documented in Eindhoven. A local Terneuzen history, citing De Stem of 29 March 1980, states the first energy-saving lamp was developed there that March; both accounts are attributed separately.',
      flag: 'historical',
      sourceRefs: ['philips-tech-review-1977', 'patent-gb1517883a', 'lamptech-sl1000', 'zeeland-philips-terneuzen'],
    },
    {
      title: 'Compact-lamp design paths',
      text: 'Philips’ folded integral SL-18 (1980), Westinghouse’s modular Econ-Nova hook (1981), and GE Edward Hammer’s shelved spiral prototype (c. 1976–1977) represent separate compact-lamp architectures.',
      flag: 'historical',
      approximate: true,
      sourceRefs: ['philips-sl18-1980-uk', 'si-nmah-751318', 'si-nmah-751188'],
    },
  ],
  testbay: [
    {
      title: '1980 UK SL-18 manufacturer specifications',
      text: 'Philips’ 1980 UK sheet lists 18 W total (vs 75 W GLS), 900 lm prismatic / 750 lm opal at 100 hours (vs 940 lm GLS), 5,000-hour life, CRI Ra 80, ignition within 2 s on 240 V, 160 × 72 mm size, and 520 g weight.',
      flag: 'historical',
      sourceRefs: ['philips-sl18-1980-uk'],
    },
    {
      title: 'Model, market, and year variants',
      text: 'A 1985 North American catalog lists an electronic 7,500-hour SL*18; the 1989 UK catalog lists 8,000 hours for the SL family and separates 18 W SL*D from 20 W electronic SL*DE; a March 1989 SL*18D specimen is date-coded Terneuzen.',
      flag: 'historical',
      sourceRefs: ['philips-1985-us', 'philips-1989-uk', 'streetlightonline-sl18d'],
    },
    {
      title: 'Simulated run-up and 100 Hz modulation',
      text: 'The bench accelerates warm-up as a simplified simulation of collector observations (~3–4 minutes to full output on a 1983 magnetic SL*18, with 100 Hz light modulation on 50 Hz mains). It is not a laboratory photometric measurement.',
      flag: 'simulated',
      sourceRefs: ['zelandeth-sl18', 'philips-flicker-guide', 'philips-sl18-1980-uk'],
    },
  ],
  warehouse: [
    {
      title: '1985 warehouse & adoption barriers',
      text: 'Terneuzen added an energy-saving-lamp warehouse in 1985. Initial 1980 European retail deliveries were limited, and price, bulk, and early performance kept U.S. CFL share at 1% of bulb sales volume in 1991 before spirals (1995) and post-2001 promotion.',
      flag: 'historical',
      sourceRefs: ['zeeland-philips-terneuzen', 'elpais-sl-1980', 'pnnl-cfl-america'],
    },
  ],
}

export const CFL_TOUR: { focus: CflFocus; title: string; text: string; sourceRefs: string[] }[] = [
  {
    focus: 'paths',
    title: 'Three ways to shrink a fluorescent lamp',
    text: 'After the 1973 oil crisis, lamp makers tried to fit fluorescent efficiency into household sockets. Compare Philips’ folded integral SL-18 (1980), Westinghouse’s modular Econ-Nova (1981), and GE Hammer’s shelved spiral prototype (c. 1976–77).',
    sourceRefs: ['doe-history', 'philips-sl18-1980-uk', 'si-nmah-751318', 'si-nmah-751188'],
  },
  {
    focus: 'engineering',
    title: 'PL-line records vs SL-18 hall reconstruction',
    text: 'No 1980s Terneuzen room plan was recovered, so this building layout is a reconstruction. Reinders’ 1986 TU/e thesis documents mechanized assembly for pin-based PL lamps—a separate line from the integral SL-18.',
    sourceRefs: ['tue-reinders-1986', 'zeeland-philips-terneuzen'],
  },
  {
    focus: 'assembly',
    title: 'Inside the integral SL-18',
    text: 'A 1989 archive record points to worker-based SL assembly at Terneuzen. The 1980 SL-18 packed a phosphor-coated folded tube, electrodes, magnetic choke, starter, capacitor, and thermal cut-out behind an outer diffuser and standard cap.',
    sourceRefs: ['zeeland-philips-terneuzen', 'philips-sl18-1980-uk'],
  },
  {
    focus: 'test',
    title: '2-second ignition & slow collector run-up',
    text: 'Philips’ 1980 UK sheet claims starting within 2 s on 240 V and 900 lm (prismatic) at 18 W versus 940 lm for a 75 W GLS. Collector notes report 3–4 minutes to full light and 100 Hz modulation on 50 Hz mains—shown here as a simplified simulation.',
    sourceRefs: ['philips-sl18-1980-uk', 'zelandeth-sl18', 'philips-flicker-guide'],
  },
  {
    focus: 'fit',
    title: 'Weight and clearance check (520 g)',
    text: 'At 160 mm long, 72 mm wide, and 520 g with its iron choke, the 1980 SL-18 needed open space and sturdy support. Test which household fittings clear its envelope and carry its weight.',
    sourceRefs: ['philips-sl18-1980-uk'],
  },
  {
    focus: 'dispatch',
    title: '1985 warehouse & slow adoption',
    text: 'Terneuzen opened a dedicated energy-saving-lamp warehouse in 1985, yet price, size, and early run-up slowed consumer uptake: PNNL records 1% of U.S. bulb sales volume in 1991 before 1995 spirals and post-2001 promotion.',
    sourceRefs: ['zeeland-philips-terneuzen', 'pnnl-cfl-america'],
  },
]

export function cflEvidenceLabel({ flag, approximate }: CflClaim) {
  if (approximate) return 'Approximate'
  return { historical: 'Documented', simulated: 'Simulated', interpretation: 'Interpretation' }[flag]
}
