import { HID_LAMPS, type HidLamp } from '@/data/hid-era'
import { SOURCE_MAP } from '@/data/sources'
import type { CampusJobScenario } from '../edison/campus-scenarios'
import { PARTS, STATIONS, type Order } from '../edison/factory-work'

export function hidScenario(lamp: HidLamp): CampusJobScenario {
  const { name, tube, patent } = HID_LAMPS[lamp]
  const sodium = lamp === 'hps'
  const vacuum: Order[] = sodium ? [{
    kind: 'work', phase: 'Outer jacket', slot: 'hidJacketJig', effect: 'pump',
    label: 'Evacuate and close the outer jacket', description: 'The 1965 design used a vacuum around the arc tube to reduce heat loss.',
  }] : []
  return {
    era: 'hid', year: 1962, place: 'Nela Park', date: '1962–1965',
    finish: `${name} is ready for photometry`,
    result: 'The ballast circuit is closed. Follow the lamp’s warm-up at the Photometric Test Bay or watch its light in the yard.',
    artifact: SOURCE_MAP[patent].url,
    stations: {
      ...STATIONS,
      stores: { ...STATIONS.stores, name: 'Arc Lamp Parts' },
      assembly: { ...STATIONS.assembly, name: 'Lamp Assembly Bench', building: 'shop' },
      test: { ...STATIONS.test, name: 'Photometric Test Bay' },
    },
    names: { ...PARTS, hidTube: `${tube} tube`, hidSeals: sodium ? 'Niobium end seals' : 'Quartz feedthrough electrodes', lamp: `${name} lamp` },
    toolName: '', toolTrial: null, practices: [],
    initial: { index: 0, held: null, inventory: { hidTube: 'hidTubeStock', hidSeals: 'hidSealStock', hidJacket: 'hidJacketStock', hidCap: 'hidCapStock' } },
    orders: [
      { kind: 'move', phase: 'Arc tube', part: 'hidTube', destination: 'hidTubeJig', placement: `Set the ${tube.toLowerCase()} tube in the jig` },
      { kind: 'move', phase: 'Arc tube', part: 'hidSeals', destination: 'hidSealJig', placement: sodium ? 'Bring the niobium end seals to the jig' : 'Bring the electrodes to the quartz jig' },
      { kind: 'work', phase: 'Arc tube', slot: 'hidTubeJig', effect: 'fit', label: sodium ? 'Seat the niobium end caps' : 'Align the electrodes and quartz feedthroughs',
        description: sodium ? 'The metal caps and sealing layer join the electrode leads to the ceramic tube. The exhaust path stays open.'
          : 'Set the two main electrodes and the smaller starting electrode into the quartz assembly. The exhaust path stays open.',
        remove: ['hidSeals'] },
      { kind: 'work', phase: 'Arc tube', slot: 'hidTubeJig', effect: 'pump', label: 'Exhaust the arc tube',
        description: 'The pump removes air through the exhaust path before the chamber receives its working fill.' },
      { kind: 'work', phase: 'Arc tube', slot: 'hidTubeJig', effect: 'dose', label: sodium ? 'Dose the sodium–mercury amalgam' : 'Dose the mercury and metal iodides',
        description: sodium ? 'The sodium in the amalgam supplies the light-producing vapor after the tube heats.'
          : 'The mercury discharge heats the tube. The metal iodides then contribute their own visible emission.' },
      { kind: 'work', phase: 'Arc tube', slot: 'hidTubeJig', effect: 'fill', label: sodium ? 'Admit the xenon starting gas' : 'Admit the noble starting gas',
        description: sodium ? 'Xenon carries the first discharge while the sodium is still condensed.' : 'The noble gas supports the first discharge while the mercury and salts are still cold.' },
      { kind: 'work', phase: 'Arc tube', slot: 'hidTubeJig', effect: 'seal', label: sodium ? 'Seal the exhaust appendage' : 'Tip off the quartz exhaust',
        description: sodium ? 'The 1965 design used the closed exhaust appendage as its amalgam reservoir.' : 'Closing the quartz exhaust traps the charge and starting gas inside the arc tube.',
        remove: ['hidTube'], output: { hidBurner: 'hidTubeJig' } },
      { kind: 'move', phase: 'Support frame', part: 'hidBurner', destination: 'hidSealJig', placement: 'Set the burner in the support cradle' },
      { kind: 'work', phase: 'Support frame', slot: 'hidSealJig', effect: 'mount', label: 'Connect the leads to the support frame',
        description: 'The frame holds the arc tube clear of the outer glass and carries current from the base.' },
      { kind: 'move', phase: 'Outer jacket', part: 'hidJacket', destination: 'hidJacketJig', placement: 'Bring the outer glass jacket to the bench' },
      { kind: 'work', phase: 'Outer jacket', slot: 'hidJacketJig', effect: 'seal', label: 'Seat the glass jacket on the stem',
        description: sodium ? 'The jacket encloses the burner and support frame before it is evacuated.' : 'The outer glass holds the mount and filters ultraviolet from the discharge.',
        remove: ['hidBurner', 'hidJacket'], output: { lamp: 'hidJacketJig' } },
      ...vacuum,
      { kind: 'move', phase: 'Screw base', part: 'hidCap', destination: 'hidCapJig', placement: 'Bring the screw base to the finishing jig' },
      { kind: 'work', phase: 'Screw base', slot: 'hidJacketJig', effect: 'solder', label: 'Connect the base terminals',
        description: 'Attach the lead-ins to the screw shell and insulated center contact so the fixture can supply the arc circuit.',
        remove: ['hidCap'] },
      { kind: 'move', phase: 'First light', part: 'lamp', destination: 'hidTestHolder', placement: 'Fit the finished lamp in the test socket' },
      { kind: 'work', phase: 'First light', slot: 'hidTestSwitch', effect: 'fit', label: 'Check the test contacts',
        description: 'Verify that the cap and center contact are seated in the fixture before energizing the circuit.' },
      { kind: 'work', phase: 'First light', slot: 'hidTestSwitch', effect: 'light', label: 'Close the ballast circuit', description: 'Start the discharge. The ballast limits current as the lamp warms up.' },
    ],
  }
}
