import type { LampComponent } from './types'

/**
 * Modular components of the 1879 Edison-style lamp.
 * Based on the Smithsonian record of the "New Year's Eve" demonstration lamp.
 * CRITICAL RULE: this lamp has NO modern screw base.
 */
export const LAMP_COMPONENTS: LampComponent[] = [
  {
    id: 'glass-envelope',
    name: 'Glass Envelope',
    historicalRole: 'Contains the vacuum around the filament',
    material: 'Hand-blown glass',
    description:
      'A hand-blown glass bulb. With the air pumped out, the oxygen needed for burning is removed, so the carbon filament can glow white-hot instead of catching fire.',
    fact: 'The 1879 lamp has a pear-shaped envelope with a narrow bottom neck — no screw base.',
    sources: ['si-nmah-995925', 'si-nmah-705033'],
    explodeOffset: 0.62,
  },
  {
    id: 'glass-tip',
    name: 'Glass Tip',
    historicalRole: 'Connection point for the vacuum pump',
    material: 'Glass',
    description:
      'The small tip at the top of the envelope is where the bulb was connected to the vacuum pump during manufacture. Once the air was removed, the tip was heated and sealed shut.',
    fact: 'The top tip is not decoration — the Smithsonian specifically documents it as the vacuum-pump connection point.',
    sources: ['si-nmah-995925'],
    explodeOffset: 0.86,
  },
  {
    id: 'glass-stem',
    name: 'Glass Stem',
    historicalRole: 'Mounts the filament inside the lamp',
    material: 'Glass',
    description:
      'A glass stem blown around the lead wires supports the filament at the centre of the envelope. It is the internal skeleton of the lamp.',
    fact: 'The stem was formed by melting glass around the wires, sealing them into the mount.',
    sources: ['si-nmah-995925', 'nps-handbook'],
    explodeOffset: 0.22,
  },
  {
    id: 'carbon-filament',
    name: 'Carbon Filament',
    historicalRole: 'Produces light by becoming incandescent',
    material: 'Bristol-board carbon (31 December demonstration)',
    description:
      'The depicted New Year’s Eve lamp has a single-arch Bristol-board carbon filament. The earlier 22 October experiment used a separate, straight carbonized cotton thread; the timeline shows that thread when the October event is selected.',
    fact: 'Batchelor’s 22 October notebook records 18 cells, about half candle power, and a starting resistance of 113 Ω for the separate cotton-thread experiment.',
    sources: ['si-nmah-705033', 'rutgers-carbon-filament'],
    explodeOffset: 0.4,
  },
  {
    id: 'platinum-clamps',
    name: 'Platinum Clamps',
    historicalRole: 'Hold the fragile carbon filament in the circuit',
    material: 'Platinum',
    description:
      'Small platinum clamps grip the ends of the horseshoe filament and connect it to the lead wires. Platinum was used because it withstands heat without corroding.',
    fact: 'Platinum clamps are visible on the surviving Smithsonian lamp.',
    sources: ['si-nmah-995925'],
    explodeOffset: 0.33,
  },
  {
    id: 'platinum-wires',
    name: 'Platinum Lead Wires',
    historicalRole: 'Carry current through the glass stem',
    material: 'Platinum',
    description:
      'Two platinum wires pass up through the glass stem to the filament clamps. Platinum expands at a rate close to glass, so the seal around the wires stays airtight.',
    fact: 'Matching the expansion of glass to metal was essential for keeping the vacuum sealed.',
    sources: ['si-nmah-995925'],
    explodeOffset: 0.28,
  },
  {
    id: 'copper-wires',
    name: 'Copper Wires',
    historicalRole: 'Connect the lamp to the external circuit',
    material: 'Copper',
    description:
      'Copper conductors leave the bottom of the lamp and run to the laboratory circuit — to the switch, and onward to the generator.',
    fact: 'Copper carried the current outside the hot glass; platinum handled the hot interior.',
    sources: ['si-nmah-995925', 'nps-handbook'],
    explodeOffset: -0.3,
  },
  {
    id: 'contact-plate-a',
    name: 'Contact Plate A',
    historicalRole: 'Supplies current to the lamp',
    material: 'Metal (copper alloy)',
    description:
      'One of two flat metal plates that press against the neck of the lamp. Current enters through one plate and leaves through the other — there is no screw base on this 1879 lamp.',
    fact: 'The 1879 demonstration lamp is held and contacted by flat plates around the neck, not a threaded base.',
    sources: ['si-nmah-995925', 'si-nmah-996375'],
    explodeOffset: -0.55,
  },
  {
    id: 'contact-plate-b',
    name: 'Contact Plate B',
    historicalRole: 'Completes the circuit through the lamp',
    material: 'Metal (copper alloy)',
    description:
      'The second flat contact plate, mounted on the opposite side of the neck. Together the two plates deliver current to the platinum lead wires inside.',
    fact: 'Two flat contact plates are documented on the Smithsonian lamp record.',
    sources: ['si-nmah-995925', 'si-nmah-996375'],
    explodeOffset: -0.55,
  },
  {
    id: 'holder-interface',
    name: 'Lamp Holder',
    historicalRole: 'Supports the lamp on the bench',
    material: 'Wood and brass',
    description:
      'A simple laboratory holder grips the lamp by its neck and connects the contact plates to the bench wiring. The screw-base socket came later, in the continuing evolution of the lamp.',
    fact: 'A screw-base style appears around 1881 — it is not part of this 1879 lamp.',
    sources: ['si-nmah-995925', 'si-nmah-996375'],
    explodeOffset: -0.9,
  },
]

export const COMPONENT_MAP: Record<string, LampComponent> = Object.fromEntries(
  LAMP_COMPONENTS.map((c) => [c.id, c]),
)
