import type { IncandescentClaim } from '@/data/incandescent-era'
import type { IncFocus, IncRoom } from './incandescent-layout'

export const INC_EVIDENCE: Record<IncRoom, IncandescentClaim[]> = {
  yard: [
    {
      title: 'Full-scale composite industrial estate (140 m × 114 m)',
      text: 'Building bay spans (32–46 m) and quadrangle setbacks reflect 1913–1936 factory and Nela Park scale proportions (including a reflecting-pool lawn isolating research from furnace/rail vibration), while uniting GE’s distributed Greater Cleveland works—Cleveland Wire Works (Euclid), New Pitney (1133 E. 152nd St.), Euclid Lamp Works (1814 E. 45th St.), and Nela Park—on one estate as an interpretive composite. Harrison NJ had left lamp manufacture by 1929.',
      flag: 'interpretation',
      sourceRefs: ['cmog-pitney-glass', 'nela-park-nrhp', 'asme-ribbon-machine'],
    },
    {
      title: 'Outdoor argon–nitrogen manifold & rail siding',
      text: 'Period glassworks and lamp plants relied on rail sidings for bulk glass batch and shipping, plus piped hydrogen and inert gas supplies.',
      flag: 'historical',
      approximate: true,
      sourceRefs: ['cmog-pitney-glass', 'patent-us2034540a'],
    },
  ],
  shop: [
    {
      title: 'Non-sag tungsten & two-mandrel coiled-coil winding',
      text: 'Pacz doped tungsten (US 1,410,499) provided sag-resistant wire wound onto primary and secondary molybdenum mandrels to form a compact double helix.',
      flag: 'historical',
      sourceRefs: ['patent-us1410499a', 'patent-us2034540a', 'patent-us2067746a'],
    },
    {
      title: 'Continuous H₂ furnace stabilization & acid dissolution',
      text: 'Smithells (working at British GEC Wembley; US 2,034,540 assigned to GE NY) discloses continuous reducing-atmosphere heating (~1,500–1,600 °C, <1 min) before acid etching removes the molybdenum mandrels. Sylvania filed US 2,067,746 for two-mandrel coiled-coils in Nov. 1934. Exact factory dwell and acid bath geometry are approximate/simplified.',
      flag: 'historical',
      approximate: true,
      sourceRefs: ['patent-us2034540a', 'patent-us2067746a'],
    },
    {
      title: 'Winder and continuous-furnace model',
      text: 'The patent records establish two-mandrel winding and hydrogen heat-setting. The bench-mounted spindle, guards, and furnace casing are generic visual reconstructions; no exact 1936 machine drawings were recovered.',
      flag: 'interpretation',
      sourceRefs: ['patent-us2034540a', 'patent-us2067746a'],
    },
  ],
  glass: [
    {
      title: 'Ribbon-machine A-19 blanks & Pipkin inside frosting',
      text: 'Woods & Gray’s 1926 Corning ribbon machine automated bulb blowing (Ford’s 1928 machine did 10 blanks/sec; later ASME landmarks reached up to 2,000/min; GE New Pitney installed its first in 1933). Marvin Pipkin invented and filed inside frosting June 29, 1925 (granted US 1,687,510 Oct. 16, 1928) using a two-stage acid etch + smoothing wash.',
      flag: 'historical',
      sourceRefs: ['asme-ribbon-machine', 'cmog-pitney-glass', 'patent-us1687510a'],
    },
    {
      title: 'Tipless stem & Dumet lead-in seals',
      text: 'Mitchell & White’s tipless stem construction (US 1,423,956, from pilot work at Nela Park) enclosed the exhaust tube inside the stem flare, while Eldred’s copper-clad nickel–iron Dumet wire (US 1,140,136) matched soda-lime glass expansion.',
      flag: 'historical',
      sourceRefs: ['patent-us1423956a', 'patent-us1140136a'],
    },
  ],
  assembly: [
    {
      title: 'Representative Sealex, Automount & Basing aisle',
      text: 'Commercial lines mounted the etched filament on glass/molybdenum supports with red-phosphorus getter, evacuated and baked the bulb on rotary Sealex turrets, introduced an argon-rich mixture, tipped off internally, and cured the brass Edison screw cap in phenolic cement. No primary 1936 floor plan of Euclid Lamp Works was recovered; the single-hall U-flow is interpretive.',
      flag: 'interpretation',
      sourceRefs: ['patent-us1423956a', 'lamptech-coiled-coil'],
    },
  ],
  lab: [
    {
      title: '1936 integrating-sphere baffle',
      text: 'A 1936 Philips Technical Review drawing places an opaque white screen inside the integrating sphere so the measured field is shielded from direct lamp rays. The scene uses a cutaway to show this baffle.',
      flag: 'historical',
      sourceRefs: ['philips-1936-integrating-sphere'],
    },
    {
      title: 'Single-coil vs. coiled-coil photometry model',
      text: 'Lamptech notes U.S. coiled-coil launches in 50 W, 60 W, and 100 W ratings (with ~10–15% gains depending on rating), and W. Geiss (Philips Technical Review, 1941) analyzed how double coiling reduces Langmuir gas-film heat loss. The visual sphere and relative-output dial are diagrammatic; the needle follows modeled heat, rating, and bulb blackening, not calibrated lumens.',
      flag: 'simulated',
      sourceRefs: ['lamptech-coiled-coil', 'philips-1941-efficacy'],
    },
    {
      title: 'Nela Park institutional brick reference',
      text: 'GE’s Nela Park quadrangle (NRHP #75001365; main buildings 1913–1924; Lighting Institute converted 1933) separated R&D and photometry from heavy ribbon furnaces.',
      flag: 'historical',
      sourceRefs: ['nela-park-nrhp'],
    },
  ],
}

export const INC_TOUR: { focus: IncFocus; title: string; text: string; sourceRefs: string[] }[] = [
  {
    focus: 'winding',
    title: 'Two-pass winding & H₂ stabilization',
    text: 'Pacz non-sag tungsten wire is coiled around a fine primary molybdenum mandrel, re-coiled around a wider secondary mandrel, and heat-set in hydrogen (Smithells US 2,034,540; Sylvania US 2,067,746).',
    sourceRefs: ['patent-us1410499a', 'patent-us2034540a', 'patent-us2067746a'],
  },
  {
    focus: 'acid',
    title: 'Dissolving the molybdenum mandrels',
    text: 'An acid bath selectively dissolves the molybdenum cores inside the double helix without attacking the tungsten, freeing the delicate coiled-coil spring.',
    sourceRefs: ['patent-us2034540a'],
  },
  {
    focus: 'frosting',
    title: 'Ribbon-machine blanks & Pipkin inside frost',
    text: 'Automated ribbon machines (like GE’s New Pitney 1933 line) blew A-19 glass blanks at high speed. Pipkin’s 1925 two-step acid etch softened glare on the inside wall without making the glass brittle.',
    sourceRefs: ['cmog-pitney-glass', 'asme-ribbon-machine', 'patent-us1687510a'],
  },
  {
    focus: 'stem',
    title: 'Dumet seals & tipless flare stems',
    text: 'Mitchell & White’s tipless stem places a central exhaust tube between copper-clad Dumet lead-in wires (Eldred US 1,140,136), leaving the top of the glass dome completely smooth.',
    sourceRefs: ['patent-us1423956a', 'patent-us1140136a'],
  },
  {
    focus: 'assembly',
    title: 'Automount, Rotary Sealex & Basing',
    text: 'The etched coiled-coil is clamped onto molybdenum support hooks with getter, sealed into the frosted bulb on a rotary Sealex turret, filled with an argon-rich mixture, tipped off inside the stem, and baked into a brass screw base.',
    sourceRefs: ['patent-us1423956a', 'lamptech-coiled-coil'],
  },
  {
    focus: 'test',
    title: 'Single-coil vs. coiled-coil photometry',
    text: 'Hold gas fill and voltage constant across 50 W, 60 W, or 100 W nominal benches: concentrating the helix cuts Langmuir gas-conduction loss and raises luminous efficacy (~10–15% in period accounts).',
    sourceRefs: ['lamptech-coiled-coil', 'philips-1941-efficacy'],
  },
]

export function incEvidenceLabel({ flag, approximate }: IncandescentClaim) {
  if (approximate) return 'Approximate'
  return { historical: 'Documented', simulated: 'Simulated', interpretation: 'Interpretation' }[flag]
}
