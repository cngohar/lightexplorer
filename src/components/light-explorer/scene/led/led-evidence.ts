import type { LedClaim } from '@/data/led-era'
import type { LedFocus, LedRoom } from './led-layout'

export const LED_EVIDENCE: Record<LedRoom, LedClaim[]> = {
  yard: [
    {
      title: 'Interpretive research campus (491 Oka, Anan, Tokushima)',
      text: 'Nichia’s headquarters and Tokushima Research Center are located at 491 Oka, Kaminaka-cho, Anan-shi, Tokushima Prefecture, where the company built its pre-1989 phosphor business and later installed MOCVD equipment in 1989. Because no dated 1990s laboratory architectural floor plan was recovered, the multi-building campus blockout and courtyard geometry are interpretive reconstructions.',
      flag: 'interpretation',
      sourceRefs: ['nichia-history', 'nichia-info'],
    },
    {
      title: 'Directional optics & outdoor/signal applications',
      text: 'LEDs emit directionally from compact packages, enabling roadway, display, and traffic-signal fixtures (expanded by 1994–1995 blue-green and pure-green LEDs). Fixture placement and courtyard beam patterns are simulated.',
      flag: 'simulated',
      sourceRefs: ['nichia-history', 'doe-led-basics'],
    },
  ],
  origin: [
    {
      title: '1962 visible red & 1969–1973 early GaN devices',
      text: 'Holonyak and Bevacqua reported visible red GaAsP emission in 1962. Maruska, Pankove, and colleagues reported GaN blue electroluminescence in 1971 and the first Mg-doped blue/violet GaN MIS LED in 1973—low-efficiency research devices rather than general room lamps.',
      flag: 'historical',
      sourceRefs: ['holonyak-bevacqua-1962', 'national-academies-ssl-ch3', 'nobel-akasaki-rmp-2015', 'sarnoff-gan-1972'],
    },
    {
      title: '1989 SiC indicator & overlapping lighting eras',
      text: 'Cree commercialized a low-output SiC blue indicator in 1989—a different material path from bright nitride LEDs. Meanwhile HID and CFL systems continued developing; LEDs did not abruptly replace earlier lamps.',
      flag: 'historical',
      sourceRefs: ['cree-history-1989', 'doe-bto-commercialization-2017', 'pnnl-cfl-america'],
    },
    {
      title: 'Illustrative scale comparison',
      text: 'Gallery placement and relative visual glow between 1962, 1971–73, 1989, and 1993 emitters are interpretive teaching scales, not historical photometric tests.',
      flag: 'interpretation',
      sourceRefs: ['holonyak-bevacqua-1962', 'cree-history-1989'],
    },
  ],
  research: [
    {
      title: 'Shared blue-LED materials & device breakthrough',
      text: 'Isamu Akasaki and Hiroshi Amano developed high-quality GaN via a low-temperature AlN buffer and p-type GaN advances; Shuji Nakamura at Nichia achieved key MOCVD process and device breakthroughs leading to the 29 November 1993 bright nitride blue LED.',
      flag: 'historical',
      sourceRefs: ['jst-akasaki-2016', 'nobel-nakamura-bio', 'nobel-akasaki-rmp-2015', 'nichia-history'],
    },
    {
      title: '1995–1997 phosphor-converted white LEDs',
      text: 'Nichia commercialized its blue InGaN + yellow YAG phosphor white LED in 1996. Fraunhofer IAF developed a single-chip phosphor-converted white LED in parallel (1997 Fraunhofer Prize). RGB color mixing is a separate white-light method.',
      flag: 'historical',
      sourceRefs: ['nichia-history', 'fraunhofer-iaf-1997', 'nobel-akasaki-rmp-2015', 'doe-led-basics'],
    },
    {
      title: 'Simulated epitaxy stack, spectra & 1996 package cutaway',
      text: 'No dated 1996 package drawing was recovered for an exploded 3D specimen. The 5-layer GaN cutaway, explanatory white-light spectra, and representative 1996 emitter package are labeled reconstructions and simulations.',
      flag: 'simulated',
      approximate: true,
      sourceRefs: ['nichia-history', 'doe-led-lamps', 'doe-led-basics'],
    },
  ],
  annex: [
    {
      title: '2000–2013 U.S. DOE programs (separate from Nichia)',
      text: 'The 2000 packaged white-LED push, Quality Advocates / Lighting Facts (dated Dec 2008 in 2010/2013 DOE reports and 2009 on the current DOE page), and the 2008–2013 L Prize were U.S. public-private programs exhibited here separately from Nichia’s Anan research.',
      flag: 'historical',
      sourceRefs: ['doe-ssl-overview-2013', 'doe-lighting-facts-2010', 'doe-ssl-roadmap-2013', 'doe-lighting-facts-web', 'doe-bto-commercialization-2017'],
    },
    {
      title: 'Separate 2011 entry & 2012 retail lamp records',
      text: '200 pre-production entry lamps averaged 910 lm, 9.7 W, 93.4 lm/W, 2727 K, CRI 93 (7,000 h at Aug 2011 award; 25,000 h passed Apr 2013). The separate 2012 Philips retail lamp listed 940 lm, 10 W, 94 lm/W, 2727 K (rounded 2700 K in FAQ), CRI 92, and 30,000-hour rated average life.',
      flag: 'historical',
      sourceRefs: ['doe-lprize-jan2012-entry', 'doe-lprize-may2012-update', 'doe-lprize-jan2012-prod', 'doe-lprize-jan2012-faq', 'doe-lprize-july2013-update'],
    },
    {
      title: 'Instant-on & simulated dimming / thermal readouts',
      text: 'LEDs turn on immediately without HID warm-up or hot-restrike delay. Dimming slider outputs and junction thermal estimates are simulated and do not alter the historical specification cards.',
      flag: 'simulated',
      sourceRefs: ['doe-led-basics', 'doe-led-lamps'],
    },
  ],
}

export const LED_TOUR: { focus: LedFocus; title: string; text: string; sourceRefs: string[] }[] = [
  {
    focus: 'origin',
    title: 'From 1962 red indicators to 1989 SiC blue',
    text: 'Holonyak and Bevacqua reported visible red GaAsP LEDs in 1962, Maruska and Pankove demonstrated early GaN blue/violet devices in 1971–1973, and Cree sold a low-output SiC blue indicator in 1989—decades before white general lighting.',
    sourceRefs: ['holonyak-bevacqua-1962', 'national-academies-ssl-ch3', 'cree-history-1989'],
  },
  {
    focus: 'nitride',
    title: 'Making a bright nitride blue emitter (1985–1993)',
    text: 'Akasaki and Amano’s low-temperature AlN buffer and p-GaN work, paired with Nakamura’s MOCVD and device advances at Nichia, yielded the 29 November 1993 bright nitride blue LED—built by multiple researchers rather than a single inventor.',
    sourceRefs: ['jst-akasaki-2016', 'nobel-nakamura-bio', 'nichia-history'],
  },
  {
    focus: 'whitelight',
    title: 'Phosphor conversion & RGB white light (1995–1997)',
    text: 'Nichia commercialized a blue InGaN + YAG phosphor white LED in 1996, while Fraunhofer IAF developed a single-chip phosphor-converted white LED in parallel. Compare blue-only, blue+YAG, and separate RGB color mixing.',
    sourceRefs: ['nichia-history', 'fraunhofer-iaf-1997', 'doe-led-basics'],
  },
  {
    focus: 'package',
    title: 'A chip alone is not a lighting system',
    text: 'DOE defines a general-lighting LED lamp as a complete system: source/array, phosphor optics, board, AC-to-DC driver, thermal path/heat sink, and base. LEDs still produce junction heat that must be conducted away.',
    sourceRefs: ['doe-led-lamps', 'doe-led-basics', 'nobel-round-1907'],
  },
  {
    focus: 'photometry',
    title: 'U.S. DOE L Prize & separate product records (2008–2013)',
    text: 'This off-site annex keeps the 2011 tested entry (910 lm, 9.7 W, CRI 93) separate from the 2012 Philips retail lamp (940 lm, 10 W, CRI 92, 30,000 h rated life), and tracks the 25,000-hour test completed in April 2013.',
    sourceRefs: ['doe-lprize-jan2012-entry', 'doe-lprize-may2012-update', 'doe-lprize-july2013-update'],
  },
  {
    focus: 'yardDemo',
    title: 'Directional optics & lab-to-market reality',
    text: 'Compact LEDs direct light cleanly onto targets, traffic signals, and roadways. Broad adoption required solving efficacy, color quality, optical distribution, driver dimming compatibility, thermal design, cost, and verification.',
    sourceRefs: ['nichia-history', 'doe-led-basics', 'doe-ssl-overview-2013'],
  },
]

export function ledEvidenceLabel({ flag, approximate }: LedClaim) {
  if (approximate) return 'Approximate'
  return { historical: 'Historical', simulated: 'Simulated', interpretation: 'Interpretation' }[flag]
}
