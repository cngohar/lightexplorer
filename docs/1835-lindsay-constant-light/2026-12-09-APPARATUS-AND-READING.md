# Lindsay’s constant light — 9 December 2026

This update covers the battery chest, burner bench and reading rail in the Dundee workshop. The historical anchors are Lindsay’s October 1835 letter and his later description of the size of his model plates.

## What changed for the visitor

1. At **Battery**, select the cells to fit the plate pairs, select them again to charge them, and choose series or parallel. A charged chest can also be agitated directly. The rack rocks briefly and the bubbles rise from the plates to the liquid surface. Agitation reduces the polarization in the existing circuit model.
2. At **Burner**, fit a sample, operate the contact and try the glass cover. The reconstructed emitter has a cooler region at each post, a hotter middle, thermal sag and visible thinning or failure where the selected material permits it. The glass lifts clear of the posts before moving aside. The lamp casts light as its simulated output changes. Cutaway and X-Ray expose the main and branch current and illustrative heat-flow tracers. The two- and three-light settings use the calculated branch load for each lamp.
3. Operate the leather bellows or the water sprayer. The bellows folds contract, the plunger moves and droplets fly from the nozzle. In open air the spray crosses the emitter. With the glass in place droplets hit its outside and drain downward. The candle has a moving flame, a bright inner region and wax drips on the higher settings.
4. At **Reading rail**, select an inch mark or its labelled control to move the page carriage. Its rollers turn through the distance travelled. Select the physical page or **Inspect page** to read it. The page brightness and legibility follow the simulated illuminance at the selected distance.
5. **Historical discovery.** Make the page legible at six or eight inches and inspect it. **Read on in Lindsay’s letter** reveals his prediction that electric light “will be used in lighthouses and for telegraphs.” The exhibit links directly to the printed passage in Fahie’s reprint. [Fahie, p. 20](https://archive.org/details/historyofwireles00fahiuoft/page/20/mode/1up)

## Evidence and reconstruction

- In a letter signed at Dundee on 28 October 1835 and published on 30 October, Lindsay wrote of writing at six or eight inches, reading at a foot and a half and getting two or three lights from the same apparatus. He reported operation in open air or in a glass tube without air, and described its response to wind and water. Fahie reprinted the letter in 1899. Local facsimiles support inspection in the workshop. [Fahie, p. 19](https://archive.org/details/historyofwireles00fahiuoft/page/19/mode/1up) · [p. 20](https://archive.org/details/historyofwireles00fahiuoft/page/20/mode/1up) · [local p. 19](../../public/lindsay/thistle-fahie-page-19.webp) · [local p. 20](../../public/lindsay/thistle-fahie-page-20.webp)
- Lindsay gave one inch square as the size of his small model’s plates in a letter of January 1847. The game labels that later evidence at the chest. The 1835 letter leaves the electrode metals, charging solution, exact emitter and glass shape unspecified. The six-cell copper–zinc chest, alternative platinum/carbon/copper samples, tools, shaped cover, carriage and numbered rail are reconstructions. The later Davy battery recipe has no evidential basis for inclusion in Lindsay’s workshop. [University of St Andrews, James Bowman Lindsay](https://mathshistory.st-andrews.ac.uk/Biographies/Lindsay/) · [Fahie, pp. 19–20](https://archive.org/details/historyofwireles00fahiuoft/page/19/mode/1up)
- The model computes the brightness, temperature, material degradation and current split. Arrows and gas tracers make their direction legible. The bead counts, heat gradients, agitation interval and droplet trajectories are exhibit-scale visualizations. The lighthouse and telegraph passage records Lindsay’s own prediction. [Fahie, p. 20](https://archive.org/details/historyofwireles00fahiuoft/page/20/mode/1up)

## Graphics and motion

- **Low.** A 12-segment emitter still shows the temperature gradient, sag and hot or failed state. Ten-sided turned parts, two bellows folds, four static mist drops and two bubbles per active cell keep the physical trial legible. Current markers hold still. The cover, contact and bare carriage take their new positions directly.
- **Medium.** The emitter has 26 segments and turned fittings use 20 sides. The cover moves, current and thermal tracers travel, the candle flickers and droplets run down the glass. Three bellows folds, two carriage rollers, sixteen mist drops and six bubbles per active cell add moving detail.
- **High.** The emitter has 44 segments. Turned parts have 36 sides, with brushed brass relief, an extra pair of rollers, five bellows folds, denser tracers, thirty-six mist drops and fourteen bubbles per active cell. The fully active six-cell chest shows 84 instanced bubbles.
- The scene responds to the system’s reduced-motion preference during play. Current and thermal markers, droplets, bubbles and the flame hold still. Switches, the glass cover, readings and the optional letter still respond to the visitor.

## Files changed

- Station-aware model picking, graphics tier, live motion preference and access to the apparatus on the reading bench. [lindsay/LindsayCampus.tsx](../../src/components/light-explorer/scene/lindsay/LindsayCampus.tsx)
- Clickable cells, immersed plates, agitation, liquid and bubbles in the battery chest. [lindsay/LindsayBattery.tsx](../../src/components/light-explorer/scene/lindsay/LindsayBattery.tsx)
- Interactive burner contact, glass, atomizer, bellows, card and candle, with tier-specific moving parts. [lindsay/LindsayBurner.tsx](../../src/components/light-explorer/scene/lindsay/LindsayBurner.tsx)
- Emitter shader, moving glass, glow, branch lamps, current paths and thermal tracers. [lindsay/LindsayLamp.tsx](../../src/components/light-explorer/scene/lindsay/LindsayLamp.tsx)
- Instanced droplets and tier-dependent spray density. [lindsay/WaterMist.tsx](../../src/components/light-explorer/scene/lindsay/WaterMist.tsx)
- Gravity-curved flight, first intersection with glass and drainage. [lindsay/mist-physics.ts](../../src/components/light-explorer/scene/lindsay/mist-physics.ts)
- Clickable inch scale and page, moving carriage and rotating rollers. [lindsay/LindsayReadingRail.tsx](../../src/components/light-explorer/scene/lindsay/LindsayReadingRail.tsx)
- Tool guidance, current legend and the conditional 1835 letter passage. [lindsay/LindsayHud.tsx](../../src/components/light-explorer/scene/lindsay/LindsayHud.tsx)
- Reading-panel typography and focusable source disclosure. [lindsay/LindsayStudy.module.css](../../src/components/light-explorer/scene/lindsay/LindsayStudy.module.css)
- Timed agitation and its relationship to cell polarization and activity. [lindsay/lindsay-simulation.ts](../../src/components/light-explorer/scene/lindsay/lindsay-simulation.ts)
- Regression coverage for spray interception, descent on the glass and brief agitation. [lindsay/lindsay.test.ts](../../src/components/light-explorer/scene/lindsay/lindsay.test.ts)
- Shared mesh and particle budgets. [voltaic/apparatus-detail.ts](../../src/components/light-explorer/scene/voltaic/apparatus-detail.ts)
- Turned and slotted terminals, contact response and soft glow. [voltaic/VoltaicParts.tsx](../../src/components/light-explorer/scene/voltaic/VoltaicParts.tsx)
- Instanced lead-current arrows and electrode bubbles. [voltaic/VoltaicParticles.tsx](../../src/components/light-explorer/scene/voltaic/VoltaicParticles.tsx)
- Live system motion preference for WebGL components. [src/lib/motion-preference.ts](../../src/lib/motion-preference.ts)
- Battery and reading-rail actions in the text guide. [seo/SemanticLayer.tsx](../../src/components/light-explorer/seo/SemanticLayer.tsx)

The lamp and burner also reuse the existing brushed-metal and radial-glow generators. The change to the shared texture file in this release adds a charcoal tile used by the Davy chapters. [src/lib/scene-textures.ts](../../src/lib/scene-textures.ts)

## Verification

The tests cover droplet flight with and without glass, cell recovery, enclosed and exposed emitters, branch loads and the reading-distance model. A desktop Chromium playthrough used the 3D cells, operated a lamp and sprayer, changed Low → Medium → High, opened the circuit, selected the eight-inch mark and followed the letter disclosure to its facsimile. Toggling the system motion preference held the current and thermal markers still and restored their motion on release.

Project-wide, `bun test src` passed 125 tests in 17 files. The production build passed TypeScript checking. ESLint reported 16 existing warnings in other files and zero errors.
