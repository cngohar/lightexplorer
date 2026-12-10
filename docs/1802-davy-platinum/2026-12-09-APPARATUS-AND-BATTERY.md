# Davy’s platinum experiment — 9 December 2026

This update covers the battery rack, specimen tray and lecture bench in the playable 1802 Royal Institution chapter.

## What changed for the visitor

1. The four wooden boxes and the earthenware jug start empty. The 200 metal pairs lie in stacks at the front of the rack. Select a stack, its box or the matching **Cement** button to fix fifty pairs in place. The first three boxes receive copper and zinc. The fourth receives silver and zinc. In Disassemble view the ends of the boxes move aside and the cemented plates stay put.
2. Select **Water** and **Nitric acid** at the rack to prepare the charging fluid from supplied measures. The stoppers come off, the measures tip toward the basin and the liquid appears. Select the jug or **Fill pouring jug**, then select a fitted trough. Its level rises as the jug drains. A second selection pauses the pour. The remainder can go into another trough or back to the first. Drawing another jugful reduces the reserve.
3. Join the three copper links. At the lecture bench, seat a specimen and fasten both clamps. Closing the lever heats the platinum slip more strongly at its centre than at the posts. It sags, separates into two ends at fusion and cools. Cutaway draws conventional-current arrows along the connected leads while current flows. Thermal view and quarter-speed observation also work with the new geometry. Copper leaf has green edge sparks, steel burns at its contact and charcoal gives a short flash and lingering embers.
4. **Historical discovery.** With the four troughs full and all three links joined, select the coated jar at the back of the rack, or **Examine the coated jar**. Davy wrote that his battery readily transferred charge to coated jars and described the effects as less distinct than direct application. The optional note opens his printed page. [Theatre report, p. 166](https://iiif.wellcomecollection.org/image/b21299031_0190.jp2/full/1100,/0/default.jpg)

## Evidence and reconstruction

- Davy specifies 150 copper–zinc pairs, 50 silver–zinc pairs, four-inch-square plates and four wooden boxes. He says the metals were “carefully cemented” in regular order following Cruikshank. The player performs this construction before the experiment. The source identifies the charging fluid as water with about one hundredth of its weight of nitric acid. It supplies no account of manufacturing the acid for this trial. [Theatre report, p. 165](https://iiif.wellcomecollection.org/image/b21299031_0189.jp2/full/1100,/0/default.jpg)
- The equal allocation of pairs, the choice of box IV for silver, the stock piles, dosing vessels, pouring order and one jugful per box are exhibit reconstructions. A jugful is a unit of progress. Davy’s account gives neither a jug capacity nor individual box capacities. Grain, clamps, tongs and hinge details reproduce a usable workbench. Current arrows, temperatures, particle paths, heating times and fused-end shapes illustrate the model. The metal colours and outcomes have a period comparison on the next page. [Theatre report, pp. 165](https://iiif.wellcomecollection.org/image/b21299031_0189.jp2/full/1100,/0/default.jpg) [and 166](https://iiif.wellcomecollection.org/image/b21299031_0190.jp2/full/1100,/0/default.jpg)

## Graphics and motion

- **Low.** The loose and cemented plate positions, fluid levels, intact and fused platinum, cold and hot colours and operated contacts remain visible. Current arrows and bubbles hold still. The plate stacks move to their fitted positions immediately. The renderer omits flying sparks and charcoal pore maps.
- **Medium.** Plate pairs rise from their stacks in sequence. The measure bottles tip, links settle, current arrows travel and bubbles rise to the liquid surface. The apparatus uses 20 radial subdivisions for turned parts, a 64-pixel charcoal grain tile, six bubbles per active emission site and up to eight hot specks per emitter.
- **High.** Turned parts and the platinum strip use 36 subdivisions. Brushed metal, wood relief and a 128-pixel charcoal grain tile are visible at close range. Spring-driven contacts settle after operation. Up to fourteen bubbles per site and twenty cooling specks per emitter share instanced geometry.
- Changing the system’s reduced-motion preference during a visit settles the new motions and suppresses flying sparks. Pouring, heating, fusion and the source discovery remain playable. Render quality changes the illustration density. The same state drives the battery and specimen at all three levels.

## Files changed

Paths are relative to the repository root. Each link points to the implementing file.

- Plate and specimen evidence, including the charging-fluid ratio. [src/data/davy-era.ts](../../src/data/davy-era.ts)
- Initial experiment state, charge transfer, readiness and setup progression. [davy/davy-simulation.ts](../../src/components/light-explorer/scene/davy/davy-simulation.ts)
- Directions and progress for cementing, preparing the fluid, drawing a jug and filling the four boxes. [davy/davy-objectives.ts](../../src/components/light-explorer/scene/davy/davy-objectives.ts)
- Station input, motion preference, graphics tier and coated-jar dialog. [davy/DavyCampus.tsx](../../src/components/light-explorer/scene/davy/DavyCampus.tsx)
- Battery controls, investigation notes, source link and lecture ledger. [davy/DavyHud.tsx](../../src/components/light-explorer/scene/davy/DavyHud.tsx)
- Loose stacks, fixed rows, wood and cement seams, responsive links, raised supply shelf, jug travel, liquid stream, bubbles and inspectable jar. [davy/DavyBattery.tsx](../../src/components/light-explorer/scene/davy/DavyBattery.tsx)
- Connections between the battery and desk, specimen-specific particle origins, glow and slow-motion timing. [davy/DavyApparatus.tsx](../../src/components/light-explorer/scene/davy/DavyApparatus.tsx)
- Screw clamps, turned posts, contact lever and specimen handling at the desk. [davy/DavyBench.tsx](../../src/components/light-explorer/scene/davy/DavyBench.tsx)
- Graded platinum temperature, deformation, fused ends, charcoal texture and tray specimens. [davy/DavySpecimen.tsx](../../src/components/light-explorer/scene/davy/DavySpecimen.tsx)
- Regression coverage for the guided sequence, ingredients, conserved jug transfers, missing links and specimen trials. [davy/davy.test.ts](../../src/components/light-explorer/scene/davy/davy.test.ts)
- Shared battery state, measure order, reserve, manual draws, interruption and bounded transfers. [voltaic/battery-charge.ts](../../src/components/light-explorer/scene/voltaic/battery-charge.ts)
- Shared keyboard-accessible controls, jug level and period recipe link. [voltaic/ChargePanel.tsx](../../src/components/light-explorer/scene/voltaic/ChargePanel.tsx)
- Hollow jug, handle and spout, supply bottles, stoppers, pouring measures and mixing basin. [voltaic/ChargingVessels.tsx](../../src/components/light-explorer/scene/voltaic/ChargingVessels.tsx)
- Quality budgets and drag/gravity motion. [voltaic/apparatus-detail.ts](../../src/components/light-explorer/scene/voltaic/apparatus-detail.ts)
- Turned binding posts, moving hinges, wood surfaces and glow sprites. [voltaic/VoltaicParts.tsx](../../src/components/light-explorer/scene/voltaic/VoltaicParts.tsx)
- Instanced current arrows, surface-limited bubbles and cooling particles. [voltaic/VoltaicParticles.tsx](../../src/components/light-explorer/scene/voltaic/VoltaicParticles.tsx)
- Reusable charcoal pore and fissure texture. [src/lib/scene-textures.ts](../../src/lib/scene-textures.ts)
- Live subscription to the system motion preference. [src/lib/motion-preference.ts](../../src/lib/motion-preference.ts)
- Battery construction and charging directions in the text guide. [seo/SemanticLayer.tsx](../../src/components/light-explorer/seo/SemanticLayer.tsx)

## Verification

The automated tests cover a dry start, premature and repeated actions, fluid conservation across interrupted pours, the full power-up and platinum fusion. A desktop Chromium playthrough selected the actual loose plates, examined the coated jar and checked its page-166 link. It also covered all three links, tray selection, both clamps, the three graphics settings, visible heating with current tracing and fusion.

A second playthrough selected both supply bottles, filled the 3D jug and poured into the first box. It then fitted and charged the second trough from the station controls at 390 × 844. Project-wide, `bun test src` passed 125 tests in 17 files. The production build passed TypeScript checking. ESLint reported 16 existing warnings in other files and zero errors.
