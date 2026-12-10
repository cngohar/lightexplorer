# Davy’s carbon arc — 9 December 2026

This update covers the subscription battery in the sunk laboratory and the carbon-arc bench. The chapter spans the 1808 subscription and Davy’s July 1810 report of using the full battery. The detailed description of the arc appeared in 1812. [Unwin and Unwin, subscription history](https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf) · [Davy, 1810 paper](https://archive.org/details/philtrans09261763)

## What changed for the visitor

1. At the subscription battery, the porcelain cells and jug start empty. A loose ten-pair carrier rests on the shelf at each rack. Select it or **Lower plates** to seat the rack’s plate sets. Select the fitted front handle or **Lift** to withdraw them. Lifting opens that bank’s link and interrupts the circuit. The liquid stays in the cells. Reseat the plates and close the link to use the bank again.
2. Use the three supplied measures to prepare the charging fluid, fill the jug from the basin and pour into a bank. The porcelain cells accept liquid before or after the plates go in. A pour can be paused and redirected. Each bank requires its own quantity of liquid and a closed link. Cutaway exposes the successive cells and bridging copper slips.
3. At the bench, fit the charcoal points, close the contact, touch them and withdraw them to strike an ascending arch. The gap wheel and controls adjust the span. The two roots follow the actual electrode faces, and the arc width responds to current. The points wear and cool. **Trace current** shows the direction along the battery leads and the holders. Switching atmospheres enables the purple receiver discharge.
4. **Historical discovery.** With an arc burning in **Exhausted receiver**, select the platinum probe on its guide, or **Insert platinum probe**. A bead falls to the pump plate. **Examine the globule on the pump plate** opens Davy’s observation of platinum wire fusing with brilliant scintillations and falling in large globules. [Davy, 1812, p. 86](https://iiif.wellcomecollection.org/image/b21113944_0100.jp2/full/1100,/0/default.jpg)

## Evidence and reconstruction

- Davy describes opposite metals fastened by copper slips for introduction into porcelain cells. They could be taken out while the liquid remained, separately or together on a piece of baked wood. This supports removable sets and charging an empty porcelain trough. [Davy, 1812, §24, p. 81](https://iiif.wellcomecollection.org/image/b21113944_0095.jp2/full/1100,/0/default.jpg)
- Davy gives 200 porcelain instruments, ten double plates per instrument and 32 square inches per single plate. His fluid contained 60 parts water and one part each of nitric and sulphuric acid. The passage identifies the proportions without specifying weight or volume. It describes charging the apparatus with those ingredients and gives no account of making the acids on site. [Davy, 1812, §27, p. 85](https://iiif.wellcomecollection.org/image/b21113944_0099.jp2/full/1100,/0/default.jpg)
- The four racks of fifty instruments, one representative loose carrier per rack, whole-rack handling, four jugfuls, shelf, basin and guided probe are exhibit design choices. One jugful represents the fluid for fifty instruments. The wooden carrier has a period precedent, while its dimensions and suspension on this bench are reconstructed. The gap-dependent current, erosion, temperature, spark trajectories and core/sheath rendering illustrate Davy’s observations of a bright rising arch in air and a longer purple discharge in the receiver. [Davy, pp. 85](https://iiif.wellcomecollection.org/image/b21113944_0099.jp2/full/1100,/0/default.jpg) [and 86](https://iiif.wellcomecollection.org/image/b21113944_0100.jp2/full/1100,/0/default.jpg)

## Graphics and motion

- **Low.** The core and sheath form a steady 12-segment arch. Contacts, carriers and the probe take their operated positions immediately. Current direction, immersed plates, liquid level, warm tips and the landed globule remain visible. There are two still bubbles per active site.
- **Medium.** A 26-segment arch moves between anchored ends. Carriers slide, measures tip, contacts ease, bubbles rise and current arrows travel. Sixty-four-pixel charcoal grain, six bubbles per site and up to eight incandescent particles per emitter support close inspection. The probe bead falls under gravity.
- **High.** A 44-segment arch adds two thin filaments. The bench adds a helical screw thread, turned and slotted fittings, wood and metal relief, and 128-pixel charcoal grain. Springs settle the contacts. There are fourteen bubbles per site and up to twenty hot particles per emitter. Air ejecta and the brief receiver-probe scintillations occur at their respective sources.
- The system’s reduced-motion setting settles the plasma, carriers, probe, current and bubbles. The bead takes its landed position. Changes to the gap, erosion, discharge state and discoveries still follow the simulation.

## Files changed

- Section 24 scan, removable-plate evidence and folio entry. [src/data/davy-arc-era.ts](../../src/data/davy-arc-era.ts)
- Bank readiness, charging and lifting transitions, interruption and current shared by meters and visuals. [davy-arc/davy-arc-simulation.ts](../../src/components/light-explorer/scene/davy-arc/davy-arc-simulation.ts)
- Directions for fitting, measuring, drawing the jug and bringing the four banks online. [davy-arc/davy-arc-objectives.ts](../../src/components/light-explorer/scene/davy-arc/davy-arc-objectives.ts)
- Station dispatch, graphics settings, live motion preference and current-trace control. [davy-arc/DavyArcCampus.tsx](../../src/components/light-explorer/scene/davy-arc/DavyArcCampus.tsx)
- Bank controls, staged carriers, cross-cell slips, fluid level, representative bubbles, pouring vessels and series leads. [davy-arc/DavyArcBattery.tsx](../../src/components/light-explorer/scene/davy-arc/DavyArcBattery.tsx)
- Screw wheel, threaded spindle, textured points, receiver, probe guide and falling globule. [davy-arc/DavyArcBench.tsx](../../src/components/light-explorer/scene/davy-arc/DavyArcBench.tsx)
- Gap- and current-driven plasma geometry, core, sheath, further filaments and air ejecta. [davy-arc/ArcColumn.tsx](../../src/components/light-explorer/scene/davy-arc/ArcColumn.tsx)
- Accessible rack actions, current legend and the receiver discovery with its source link. [davy-arc/DavyArcHud.tsx](../../src/components/light-explorer/scene/davy-arc/DavyArcHud.tsx)
- Typography and controls for the optional source passage. [davy-arc/DavyArc.module.css](../../src/components/light-explorer/scene/davy-arc/DavyArc.module.css)
- Coverage for filling before installation, lifting a running bank, retained liquid, reseating, striking and sustained observations. [davy-arc/davy-arc.test.ts](../../src/components/light-explorer/scene/davy-arc/davy-arc.test.ts)
- Conserved fluid, ingredients, manual draws and the porcelain charging rules. [voltaic/battery-charge.ts](../../src/components/light-explorer/scene/voltaic/battery-charge.ts)
- Shared keyboard controls, jug readout and source link. [voltaic/ChargePanel.tsx](../../src/components/light-explorer/scene/voltaic/ChargePanel.tsx)
- Reconstructed jug, supply measures, stoppers, pouring animation and basin surface. [voltaic/ChargingVessels.tsx](../../src/components/light-explorer/scene/voltaic/ChargingVessels.tsx)
- Quality budgets and ballistic motion. [voltaic/apparatus-detail.ts](../../src/components/light-explorer/scene/voltaic/apparatus-detail.ts)
- Glow, timber, turned posts and moving contacts. [voltaic/VoltaicParts.tsx](../../src/components/light-explorer/scene/voltaic/VoltaicParts.tsx)
- Instanced arrows, bubbles and incandescent particles. [voltaic/VoltaicParticles.tsx](../../src/components/light-explorer/scene/voltaic/VoltaicParticles.tsx)
- Charcoal grain used by the electrodes. [src/lib/scene-textures.ts](../../src/lib/scene-textures.ts)
- Scene subscription to changes in the system motion setting. [src/lib/motion-preference.ts](../../src/lib/motion-preference.ts)
- Basement setup and removable-carrier directions in the text guide. [seo/SemanticLayer.tsx](../../src/components/light-explorer/seo/SemanticLayer.tsx)

## Verification

The automated tests cover fluid conservation, filling with plates withdrawn, interruption and recovery, electrode consumption, arc blowout and the receiver span. A desktop Chromium playthrough covered all four banks, 3D carrier handling, open-air and receiver operation, all three graphics settings, 3D probe insertion and the printed discovery. Opening the main contact removed the arc. Enabling reduced motion during a live High-quality discharge stopped the plasma and arrows. A separate run selected the three 3D measures, jug and empty bank, then used the battery panel in a 390 × 844 portrait viewport.

Project-wide, `bun test src` passed 125 tests in 17 files. The production build passed TypeScript checking. ESLint reported 16 existing warnings in other files and zero errors.
