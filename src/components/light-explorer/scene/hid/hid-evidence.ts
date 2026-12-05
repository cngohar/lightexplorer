import type { HidClaim } from '@/data/hid-era'
import type { HidFocus, HidRoom } from './hid-layout'

export const HID_EVIDENCE: Record<HidRoom, HidClaim[]> = {
  institute: [
    { title: 'Location and date', text: 'The Lighting Institute opened in 1921 on the west side of the quadrangle. Its bell tower faced the circular pool.', flag: 'historical', sourceRefs: ['nela-park-nrhp'] },
    { title: 'Records desk and visitor route', text: 'The records desk and tour start are arranged for this campus visit.', flag: 'interpretation', sourceRefs: ['nela-park-nrhp'] },
  ],
  engineering: [
    { title: 'Location and date', text: 'The 1913 Engineering Building stood at the north end. The nomination also records Large Lamp Engineering (1955) and Lamp Development (1958).', flag: 'historical', sourceRefs: ['nela-park-nrhp'] },
    { title: 'Assembly bench', text: 'The jobs reconstruct electrode fitting, exhaust, dosing, sealing and basing from the lamp constructions. The 1965 Lucalox paper describes sealing an exhaust appendage and evacuating the outer jacket. The fixtures, detailed work sequences and visible dose sizes are interpretive.', flag: 'interpretation', sourceRefs: ['patent-us3234421a', 'patent-us3243635a', 'ies-hps-1965'] },
    { title: 'Exhaust manifold', text: 'GE’s 1958 exhaust machine routed lamp tubing to vacuum conduits through valves. The handwheel, bleed and relative pressure dial are a teaching fixture with an accelerated pump-down.', flag: 'interpretation', sourceRefs: ['patent-us2841179a', 'ies-hps-1965'] },
  ],
  advertising: [
    { title: 'Location and date', text: 'The 1913 Advertising Building stood at the east end of the quadrangle.', flag: 'historical', sourceRefs: ['nela-park-nrhp'] },
    { title: 'Public debut exhibit', text: 'This exhibit brings together the 1962 announcements, 1964 World’s Fair and 1965 Lucalox catalog milestone in a reconstructed room.', flag: 'interpretation', sourceRefs: ['si-hid-timeline'] },
    { title: 'Specimen comparison', text: 'Lamptech’s March–April 1965 Metal-Arc specimen illustrates one Sylvania model. GE’s Multi-Vapor construction is documented separately.', flag: 'interpretation', approximate: true, sourceRefs: ['lamptech-metal-arc', 'patent-us3234421a'] },
  ],
  laboratory: [
    { title: 'Location and date', text: 'The 1914 Lamp Laboratory occupied the south end of the Nela Park quadrangle.', flag: 'historical', sourceRefs: ['nela-park-nrhp'] },
    { title: 'Photometric Test Bay and Endurance Bay', text: 'The room split, instruments, model dimensions and fixture placement are arranged for this visit. The close-ups draw on Reiling’s quartz lamp and the GE niobium-cap design. The dust in the light illustrates scattering.', flag: 'interpretation', sourceRefs: ['nela-park-nrhp', 'patent-us3234421a', 'patent-us3243635a'] },
    { title: 'Published 400 W performance', text: 'The 1965 paper records more than 100 lm/W at the intended operating point and a median life of 3,000–6,000 hours for the design tested.', flag: 'historical', sourceRefs: ['ies-hps-1965'] },
    { title: 'Warm-up, spectrum and hot restrike', text: 'The model accelerates heating and cooling. The color, spectrum sketches, light output and restart timing illustrate the mechanisms on relative scales. The detector uses a point-source inverse-square model for the bench exercise.', flag: 'simulated', sourceRefs: ['patent-us3234421a', 'ies-hps-1965'] },
    { title: 'Comparing colors and light output', text: 'Period CIE work used test colors and a reference light. The matched red, green, blue and neutral targets, paired readings and notebook are teaching tools. Each reading uses its own lamp’s steady output at one meter as a reference.', flag: 'simulated', sourceRefs: ['nickerson-cie-1964', 'ies-hps-1965'] },
    { title: 'Lucalox starting circuit', text: 'The 1965 400 W Lucalox report describes a series inductive ballast and an auxiliary circuit that provides a high-voltage starting pulse. The missing pulse at the lamp illustrates an open lead in a hypothetical diagnostic exercise.', flag: 'interpretation', sourceRefs: ['ies-hps-1965'] },
    { title: 'Benches, lighting and sound', text: 'GE’s 1956 catalog photographs workbenches and instruments in the Nela Park Lamp Development Laboratory. The drawer arrangement, work light and conduit are reconstructed. The synthesized hum illustrates a sound associated with magnetic ballasts.', flag: 'interpretation', sourceRefs: ['ge-nela-catalog-1956', 'patent-us2562693a'] },
    { title: 'Reservoir and seal variants', text: 'The 1965 paper describes an exhaust-appendage reservoir. A c.1965 Lamptech specimen held amalgam in its tube. Accounts differ on the dates and sequence of later revisions.', flag: 'interpretation', approximate: true, sourceRefs: ['ies-hps-1965', 'lamptech-lucalox-prototype', 'si-hid-history', 'si-hid-timeline'] },
  ],
  research: [
    { title: 'A separate GE research site', text: 'GE’s ceramics group moved to Niskayuna, New York, in 1954. Burke and Coble’s work on alumina there informed the lamp work at Nela Park, Ohio.', flag: 'historical', sourceRefs: ['ge-burke-memorial', 'si-louden-schmidt', 'patent-us3026210a'] },
    { title: 'Annex and transfer path', text: 'The off-site exhibit pairs the two research locations through a short map route. Its room and equipment are reconstructed.', flag: 'interpretation', sourceRefs: ['ge-burke-memorial'] },
    { title: 'Ceramic samples', text: 'The bench accelerates firing and compares how pressed and sintered alumina transmit backlight. Coble’s patent documents magnesia-assisted sintering and high-temperature firing.', flag: 'simulated', sourceRefs: ['patent-us3026210a'] },
  ],
  yard: [
    { title: 'Quadrangle and pool', text: 'The historic nomination identifies the quadrangle and the circular pool facing the Institute.', flag: 'historical', sourceRefs: ['nela-park-nrhp'] },
    { title: 'Pool size', text: 'A preservation account reports about 144 feet across. The rendered pool and surrounding distances are scaled for walking.', flag: 'interpretation', approximate: true, sourceRefs: ['nela-park-pool'] },
    { title: 'Test yard layout', text: 'The footpaths, floodlight location and layout are arranged for this visit.', flag: 'interpretation', sourceRefs: ['nela-park-nrhp'] },
    { title: 'Floodlight output', text: 'The campus floodlight mirrors the color and relative output at the Photometric Test Bay.', flag: 'simulated', sourceRefs: ['ies-hps-1965', 'patent-us3234421a'] },
  ],
}

export const HID_TOUR: { focus: HidFocus; title: string; text: string; sourceRefs: string[] }[] = [
  { focus: 'institute', title: 'Lighting Institute', text: 'Start on the west side of the quadrangle. The 1921 Institute faced the circular pool. Use the records desk to trace how the two lamps reached the market.', sourceRefs: ['nela-park-nrhp'] },
  { focus: 'research', title: 'A ceramic from Niskayuna', text: 'At GE’s separate New York research site, Burke and Coble developed translucent alumina. The material could withstand hot sodium vapor in a compact arc tube.', sourceRefs: ['ge-burke-memorial', 'patent-us3026210a', 'ies-hps-1965'] },
  { focus: 'assembly', title: 'Two ways to seal an arc', text: 'Multi-Vapor used quartz and sealed electrical leads. Lucalox paired its ceramic tube with metal end caps, including niobium designs with a close thermal-expansion match.', sourceRefs: ['patent-us3234421a', 'patent-us3243635a'] },
  { focus: 'exhibit', title: 'From announcement to catalog', text: 'GE announced both lamps in 1962. Multi-Vapor was seen at the 1964 World’s Fair, and the 400 W Lucalox reached GE’s catalog in 1965.', sourceRefs: ['si-hid-timeline'] },
  { focus: 'test', title: 'The discharge changes as it warms', text: 'A ballast limits the current. As the tube heats, the mercury and halide fill or the sodium amalgam changes the color and raises light output.', sourceRefs: ['patent-us3234421a', 'ies-hps-1965'] },
  { focus: 'endurance', title: 'Restarting a hot arc', text: 'Interrupt the circuit at the Endurance Bay and watch the simulated restart wait for the arc tube to cool.', sourceRefs: ['ies-hps-1965'] },
  { focus: 'yard', title: 'See the light outside', text: 'The yard’s floodlight follows the same simulation as the Photometric Test Bay. Watch Multi-Vapor turn near white or Lucalox turn golden white as the discharge stabilizes.', sourceRefs: ['si-hid-history', 'ies-hps-1965'] },
]

export function evidenceLabel({ flag, approximate }: HidClaim) {
  if (approximate) return 'Approximate'
  return { historical: 'Documented', simulated: 'Simulated', interpretation: 'Interpretive' }[flag]
}
