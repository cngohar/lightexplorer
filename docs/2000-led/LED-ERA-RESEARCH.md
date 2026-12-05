# LED General Lighting Era Research and Implementation Brief

**Research updated:** 4 December 2026  
**Timeline marker:** 2000  
**In-game history span:** 1962–2012, with the main campaign focused on 1989–2012  
**Proposed title:** LED General Lighting  
**Proposed setting:** an interpretive solid-state-lighting research and test campus centered on the documented Nichia blue-to-white LED story in Tokushima  
**Site-plan status:** Sources identify Nichia and its research milestones, but this research pass did not find a dated floor plan for the relevant LED laboratory. The campus layout must be presented as a reconstruction, not Nichia’s recovered floor plan.

## Recommendation

Keep the gateway date at **2000** and name the entry **LED General Lighting**. The date marks the beginning of the general-lighting push: the U.S. Department of Energy describes 2000–2012 as the LED general-lighting phase and dates its public-private effort to develop high-efficiency packaged white LEDs to 2000. Keep the **1962 visible-red LED** as the opening event in the game’s history. The gateway currently presents one primary year, while the in-game chronology can show the broader 1962–2012 span. [DOE solid-state lighting timeline](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4)

This is a distinction between two milestones, not a claim that LEDs began in 2000. Visible red LEDs appeared in 1962, lower-output blue LEDs reached commercial use in 1989, Nichia announced a bright blue LED in 1993, and a blue LED plus yellow phosphor produced white light by 1996. Broad general-lighting development followed. [DOE lighting history](https://www.energy.gov/articles/history-light-bulb), [Cree LED history](https://www.cree-led.com/company/about-cree-led-es/), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html)

LED development also overlaps with fluorescent and HID lighting. The game should show the progression from indicator light to useful white light to general-lighting products without implying that CFLs or HID lamps disappeared when LEDs advanced. U.S. CFL market-entry dates vary between DOE sources, so the LED story should not depend on a single asserted CFL launch year. [DOE/PNNL CFL report](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/cfl_lessons_learned_web.pdf#page=12), [DOE lighting history](https://www.energy.gov/articles/history-light-bulb)

Use the **1879 Menlo Park UI** for a source-backed, step-by-step campaign with dated chapters, work objectives, results, and retryable interactions. Use the **HID campus UI** for a walkable map, dedicated rooms and benches, Campus Records, guided tour stops, photometric instruments, and persistent test state. The LED era should be one continuous campus with both patterns, not a Free Lab scene swap.

## Evidence rules

Track evidence at the level of each claim, not only each room:

| Label | Use it for | LED example |
| --- | --- | --- |
| **Historical** | A dated paper, patent, product sheet, institutional record, or company record directly supports the claim. | Holonyak and Bevacqua’s 1962 paper reports visible red emission from gallium-arsenide-phosphide junctions. |
| **Approximate** | A source supports the broad date, shape, or relationship but not the exact product revision or measurement. | A product display reconstructed from a general Nichia history rather than a dated specimen drawing. |
| **Interpretation** | The room, route, fixture placement, or assembly choreography is supplied for the game. | The proposed research-campus plan and the placement of a test bay beside a packaging bench. |
| **Simulated** | A value, animation, or outcome is an educational model rather than a measured historical test. | A live spectrum graph, blue-to-white phosphor animation, or compressed lifetime challenge. |

These labels follow the existing [`DataFlag`](../../src/data/types.ts) values (`historical`, `simulated`, `interpretation`) and the room-level evidence patterns in [`menlo-evidence.ts`](../../src/components/light-explorer/scene/menlo/menlo-evidence.ts) and [`hid-evidence.ts`](../../src/components/light-explorer/scene/hid/hid-evidence.ts). A product specification is historical only for the named product, date, and test source. A simulated visual should not be described as a measured spectrum or laboratory result.

## Historical chronology

The dates separate semiconductor demonstrations, product announcements, white-light development, public programs, and retail introduction. Those are different events.

| Date | Milestone | What it establishes | In-game treatment |
| --- | --- | --- | --- |
| **1907 · precursor** | H. J. Round reported electrically generated light from a silicon-carbide device. | Electroluminescence research predates modern indicator LEDs; this is context, not a commercially useful general-lighting lamp. [Nobel Prize background](https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf#page=1) | Optional one-panel prehistory in Records. Do not use 1907 as the era marker. |
| **1962 · visible red LED** | Nick Holonyak Jr. and S. F. Bevacqua reported visible red light from GaAsP junctions at GE. | An early visible-light LED milestone. It emitted colored indicator light; it did not yet provide practical white room lighting. [Original paper](https://ieeemilestones.ethw.org/w/images/3/3c/Holonyak_CoherentVisibleLightEmissionFromGaAsPJunctions_APL1p82_1962.pdf#page=2), [DOE history](https://www.energy.gov/articles/history-light-bulb) | Start the in-game chronology with a small red indicator beside later lighting products. Explain that the LED and HID stories overlap from this point. |
| **1985–1989 · nitride materials** | Akasaki and Amano’s group developed high-quality GaN using a low-temperature AlN buffer. Work on p-type GaN and device structures helped make efficient blue emission practical. Nichia installed MOCVD equipment and began GaN LED research in 1989. | The blue-light problem was materials and device engineering; the breakthrough involved several researchers and research paths. [Japan Science and Technology Agency](https://www.jst.go.jp/EN/achievements/research/isamu_akasaki2016.html), [Nobel history](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Use a research chapter that explains crystal growth, conductivity, and the active layer with a simplified cross-section. Avoid presenting one person as the sole inventor. |
| **1989 · low-output blue LED** | Cree commercialized a silicon-carbide blue LED used as an indicator. | Blue output existed before Nichia’s bright nitride LED, but this SiC product was a different material path and served indicator applications. [Cree company history](https://www.cree-led.com/company/about-cree-led-es/), [DOE commercialization report](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=43) | Include as a short comparison in the origin exhibit. Do not label 1993 as the first blue LED without the qualifier “bright, high-luminance nitride blue LED.” |
| **29 November 1993 · bright blue LED** | Nichia announced a bright blue LED. Its Nobel-recognized research built on earlier GaN work by Akasaki and Amano and on Nakamura’s separate device and process advances. | A commercially important high-brightness milestone, not the first observation of blue electroluminescence. [Nobel biography](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/), [Nobel lecture review](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Main research breakthrough chapter: inspect a blue emitter, then compare its output with the earlier red and SiC examples. Any live output values are simulated. |
| **1994–1995 · colors and applications** | High-luminance blue-green and pure-green products expanded traffic-signal and display applications. | Early adoption included signals and displays as well as research toward white lighting. [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Optional exhibit or tour stop. Keep it secondary to the white-light story. |
| **1996 · white LED** | Nichia developed a white LED by combining a blue LED with yellow YAG phosphor. RGB mixing is another method of making white light. | White light opened the path to general lighting, but the first white LEDs were not yet the efficient, affordable household replacement products of the 2000s. [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html), [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics) | Core hands-on chapter: compare blue-only, blue-plus-phosphor, and RGB modes. Label the spectrum plot as an explanatory simulation unless using a measured spectrum for a named package. |
| **2000 · general-lighting push** | DOE and private industry began a concerted effort to improve packaged white LEDs for general illumination. | The milestone is system development and market preparation, not invention of the LED. [DOE SSL timeline](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4) | Use as the gateway marker and the transition from emitter research to integrated lamp engineering. |
| **2007–2009 · performance verification** | DOE’s LED Lighting Facts program was created in 2009 as LED products reached the market with uneven quality and limited verified data. DOE-supported test procedures helped make product performance more comparable. | Adoption depended on measurable light output and color quality as well as claimed efficiency. [DOE LED Lighting Facts](https://www.energy.gov/cmei/ssl/led-lighting-facts) | Photometry chapter: compare a claim card with a measured product record. Do not invent a historical “failure” unless tied to an identified product. |
| **2008–2012 · L Prize** | DOE launched the L Prize in 2008. Philips submitted a 60-watt-replacement lamp in 2009, won in 2011, and introduced it to retail in 2012. | A public competition tested whether a high-quality LED product could replace a common incandescent form factor and meet performance requirements. [DOE commercialization report](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=47) | Campaign finale: measure the named Philips entry and compare it with its 60 W incandescent-equivalent target. Keep the L Prize as a later historical exhibit, not as a Nichia product or a Nichia-campus event. |

### Timeline and wording rules

- Use **1962** for the early visible-red LED milestone. Do not imply this began general LED lighting.
- Use **1989** for Cree’s low-output commercial SiC blue indicator LED. It is a separate path from the bright GaN/InGaN blue breakthrough.
- Use **1993** for Nichia’s high-brightness blue LED announcement. Avoid “first blue LED” without qualification.
- Use **1996** for the Nichia blue-plus-YAG-phosphor white LED development.
- Keep **2000** as the timeline marker for the general-lighting era. The current gateway card displays `era.year`; the game chronology carries the earlier origin events.
- Credit **Isamu Akasaki, Hiroshi Amano, and Shuji Nakamura** for the efficient blue LED breakthrough. Earlier researchers and parallel product paths remain part of the history.
- Describe CFL, HID, and LED development as overlapping. Do not make the timeline imply an abrupt replacement date.
- “LED general lighting” refers to a market and product-system transition. The LED device itself predates this phase by decades.

## Technical background for the interactive model

An LED emits light when current passes through a semiconductor junction. The semiconductor composition controls the emitted color. A white LED may use a phosphor to convert part of a blue or violet emitter’s light into longer-wavelength light, or combine red, green, and blue emitters. The 1996 Nichia device used a blue emitter and yellow YAG phosphor. [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html)

A general-lighting LED product is a system. DOE identifies the LED source or array, driver, standard base, optics, thermal design, mechanical components, and electrical components. LED packages are small and directional; optics can direct light efficiently. The driver and thermal path still matter, and product efficacy, color quality, optical distribution, cost, and lifetime depend on the complete lamp or luminaire rather than the chip alone. [DOE LED lamp overview](https://www.energy.gov/cmei/buildings/light-emitting-diode-lamps), [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics), [DOE solid-state lighting overview](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4)

Compared with fluorescent sources, LED products use a semiconductor light source and do not need a mercury discharge tube. White LEDs can turn on immediately and are inherently controllable; dimming compatibility still depends on the lamp driver and the external dimmer. Do not tell visitors that LED lamps produce no heat: heat management remains part of the package and fixture design. [Nobel Prize background](https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf#page=1), [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics), [DOE LED lamp overview](https://www.energy.gov/cmei/buildings/light-emitting-diode-lamps)

### A named 2012 benchmark

Use one specific product record for the final bench: the Philips L Prize A19 replacement lamp. DOE’s January 2012 FAQ lists 940 lumens, 10 W, approximately 94 lm/W, 2700 K, and CRI 92. A later DOE commercialization report says the winning product used less than 10 W, passed 25,000 hours of testing, and reached retail in 2012; that report lists 97 lm/W. Keep the 2012 FAQ values together for one reference card and note the later report’s efficacy value as a separate source figure rather than blending the two. [DOE 2012 L Prize FAQ](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/faqs_lprizewebinar_jan2012.pdf#page=2), [DOE commercialization report](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=47)

| Measure | 2012 FAQ reference value | How the game should present it |
| --- | ---: | --- |
| Product | Philips L Prize A19 replacement | Name the product and year. |
| Target | 60 W incandescent replacement | “60 W equivalent” is a light-output comparison; the LED lamp does not draw 60 W. |
| LED input | 10 W | Product-specific source value. |
| Light output | 940 lm | Product-specific source value. |
| Efficacy | About 94 lm/W | The 2012 FAQ value; do not substitute the later report’s 97 lm/W in this same row. |
| Color | 2700 K, CRI 92 | Color quality is part of the product achievement, not just an efficiency number. |
| Lifetime test | More than 25,000 hours | DOE’s later report describes the test result. Do not run a literal 25,000-hour simulation. |

The game can compare the 10 W LED figure to the 60 W incandescent target and show the arithmetic as an illustration. It should not generalize the comparison to all CFLs or all LED lamps. A CFL comparison requires a named, period-specific lamp and matching lumen/color data.

## Site and spatial evidence

Nichia’s official history documents its 1989 GaN LED research, 1993 high-luminance blue LED, and 1996 white LED. The Nobel biography places Nakamura’s work at Nichia in Tokushima. These sources support a research story associated with the company and region; they do not establish the exact 1990s laboratory building, room arrangement, workbench locations, or public access route. [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html), [Nobel biography](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/)

Use a compact **interpretive research campus** with stations chosen for the visitor path. Give it a clear Records note that room geometry and adjacency are reconstructed. Keep the later DOE L Prize event in the chronology or an off-site exhibit panel; it was a U.S. public-private competition and should not appear to have happened at Nichia.

| Proposed location | Visitor purpose | Evidence treatment |
| --- | --- | --- |
| **Arrival and origin gallery** | Show the 1962 visible red LED, 1989 SiC blue indicator, and the difference between colored indicator light and general illumination. | Historical dates; gallery and object placement are interpretive. |
| **Nitride research room** | Explain GaN crystal quality, p-type material, device layers, and the bright-blue milestone. | Milestones historical; simplified cutaway and interactive layer visualization simulated. Exact Nichia room is unverified. |
| **White-light bench** | Compare blue-only, blue-plus-phosphor, and RGB white-light approaches. | White conversion method documented; live spectra and visible blend are simulated unless tied to measured device data. |
| **Package and systems workshop** | Inspect the LED package, board, driver, thermal path, optics, diffuser, and base as a complete lighting product. | Generic LED lamp components documented by DOE; assembly order and room layout are interpretive. Keep the 1996 package separate from the 2012 A19 lamp. |
| **Photometric test bay** | Read input watts, lumens, efficacy, color temperature, and CRI for one named product. Record the result in a notebook. | L Prize product values documented; any interactive instrument, animation, and interpolation are simulated. |
| **Application yard** | Demonstrate directed light on a small target and show an optional roadway or display example. | Application class documented; fixture placement and illumination pattern are interpretive/simulated. |

Do not copy the Nela Park quadrangle, the 1879 Menlo Park building arrangement, or the Philips Terneuzen factory plan into this scene. Their architecture belongs to different sites and periods. Reuse the navigation and records behavior, while designing a visibly distinct modern research campus.

## Visitor flow and interaction design

The visitor enters from the gateway’s **2000 · LED General Lighting** card and sees an in-game chronology spanning **1962–2012**. The opening gallery establishes that visible LEDs existed by 1962; the campaign then follows the transition from colored indicator devices to bright blue, white, and general-lighting products.

### Campaign chapters

| Chapter | Objective | Interaction and result |
| --- | --- | --- |
| **1. From indicator to illumination** | Distinguish the 1962 red LED and 1989 low-output SiC blue LED from later high-brightness white-light products. | Inspect the dated exhibits and compare the illustrative output. Explain that this exhibit is a scale/story comparison, not a historical photometric test. |
| **2. Make a bright blue emitter** | Understand why high-quality GaN, p-type material, and device structure mattered. | Inspect or arrange the layers in a simplified cross-section, then reveal the 1993 bright-blue milestone. Do not ask visitors to reproduce proprietary or highly detailed crystal-growth conditions without a period source. |
| **3. Make white light** | Turn a monochromatic blue emitter into white-appearing light. | Select phosphor conversion or RGB mixing; compare color and an illustrative spectrum. The blue-plus-YAG path is the 1996 Nichia story. |
| **4. Package a lighting product** | See why a chip alone is not a lamp. | Assemble or inspect a representative package with emitter, phosphor, board, driver, thermal path, optics, and diffuser. Label the exact order as a simplified reconstruction. Use a separate 2012 A19 specimen model for the L Prize chapter. |
| **5. Test the 60 W replacement** | Evaluate a white LED product against a familiar output target. | Read the 2012 Philips L Prize product card at the photometric bench. Compare the documented 10 W and 940 lm values with the named 60 W incandescent-equivalent target; save a notebook reading. |
| **6. From lab to market** | Explain the transition from research to an acceptable consumer product. | Review the 2000 DOE program, 2008 competition, 2011 award, and 2012 retail introduction in the chronology. Show that output, color, distribution, reliability, cost, and verification all mattered. |

Use the Menlo campaign’s chapter picker, date/brief/result layout, chapter lock/unlock behavior, and source links. Let a visitor replay completed interactions. Do not invent failed historical experiments to make the campaign dramatic; simulated wrong choices can teach a physical principle only when the outcome is clearly labeled simulated.

### Live bench and simulation behavior

- **LED switch:** Light appears immediately in the simulation. Do not copy the HID warm-up or hot-restrike behavior to an LED.
- **Color modes:** Blue-only, blue-plus-phosphor, and RGB are modes for teaching white-light methods. The emitted colors and spectrum curves are illustrative unless a particular measured package spectrum is used.
- **Power and light output:** Use source values for the named L Prize product. If sliders or interpolated readings are added, label them simulated; do not imply that changing a real LED’s drive current preserves the cited 2012 product specification.
- **Thermal path:** Show that an LED package and driver still need thermal management. Do not describe the chip as producing “no heat.”
- **Dimming:** Offer a control as an illustrative feature. If compatibility or flicker is shown, tie it to a named lamp/driver/dimmer test; otherwise label it simulated.
- **Lifetime:** Present the 25,000-hour L Prize result as a documented test milestone. A fast game timer is not a measured aging test. Do not show a generic “LED lasts forever” claim.
- **Notebook:** Record the selected product or mode, timestamp, and documented/simulated status. Keep the saved reading separate from the historical product record.

## UI architecture using the 1879 and HID patterns

### Reuse from Menlo Park

Use [`MenloCampaign.tsx`](../../src/components/light-explorer/scene/menlo/MenloCampaign.tsx) and [`menlo-campaign.ts`](../../src/components/light-explorer/scene/menlo/menlo-campaign.ts) as the pattern for:

- Dated chapters with a title, brief, result, and source references.
- A campaign picker with sequential unlocking and explicit replay.
- A current-chapter HUD that shows the next step, progress, result, and sources.
- Work actions that make a historical process legible rather than hiding the story in free exploration.

For LED, use a small `led-campaign.ts` data file and a `LedCampaign` / `LedChapterHud` UI. The campaign can call into the local scene state for inspection and test actions without adding chip, spectrum, or package state to the shared filament store.

### Reuse from HID

Use [`HidCampus.tsx`](../../src/components/light-explorer/scene/hid/HidCampus.tsx), [`hid-layout.ts`](../../src/components/light-explorer/scene/hid/hid-layout.ts), [`HidHud.tsx`](../../src/components/light-explorer/scene/hid/HidHud.tsx), [`hid-evidence.ts`](../../src/components/light-explorer/scene/hid/hid-evidence.ts), and [`hid-experiments.ts`](../../src/components/light-explorer/scene/hid/hid-experiments.ts) for:

- A custom walkable site with room and station destinations.
- A map with the player’s location, building names, and direct station navigation.
- Campus Records separated by room, with chronology and claim-level evidence labels.
- Guided tours, component inspection, a dedicated measurement bay, and a local notebook.
- A simulation that continues while the visitor walks between rooms and reports its current state in the HUD.

Reuse shared `CampusCanvas`, `CampusHeader`, `CampusJobHud`, `useCampusControls`, and `useCampusJob` where the LED interaction fits those APIs. Keep LED-specific geometry, chapter progress, and lighting measurements local to the LED scene unless a later requirement calls for cross-era persistence.

### Visitor-facing shell

The gateway should keep its existing LED silhouette, tint, and size support. The 2000 marker should remain the large displayed date; the era title should say **LED General Lighting** so the displayed date is not read as the first LED invention. The in-game timeline and Records expose the earlier 1962–2012 history.

The current app already has an `led-era` data entry with the `led` visual and a roadmap state, and the gateway already renders an LED silhouette. The entry is not playable yet because `led` is not a store `EraId`/workshop route and no LED campus is mounted. The smallest implementation should add the route and scene while retaining the existing bulb art and timeline styling.

## Implementation plan

### 1. Add sourced era data

- Extend [`src/data/sources.ts`](../../src/data/sources.ts) with distinct source IDs for the 1962 paper, Cree’s 1989 SiC blue LED, JST/Nobel GaN history, Nichia’s 1993/1996 history, DOE’s general-lighting timeline, DOE LED product/system basics, LED Lighting Facts, and the L Prize sources.
- Keep the existing generic `doe-history` record for broad context; do not rely on it as the only citation for the LED claims.
- Add `src/data/led-era.ts` for typed milestones, chapter copy, part claims, tour stops, product benchmark data, evidence flags, and source references. Follow the compact data pattern in `hid-era.ts`; do not make historical claims directly in JSX.
- Keep the L Prize 2012 FAQ row as one coherent benchmark. Store the later DOE report’s 97 lm/W figure as a separate claim/source if it is displayed.
- Update [`src/data/eras.ts`](../../src/data/eras.ts): retain `id: 'led-era'`, `visual: 'led'`, and `year: 2000`; change the title to **LED General Lighting**, set the proposed period to `1962–2012`, provide a new scene ID, and cite LED-specific source IDs. Keep `status: 'roadmap'` until the new scene is complete; switch it to `available` only after routing and interaction work.

### 2. Add the custom campus route

Create `src/components/light-explorer/scene/led/` with a small, scene-specific split:

- `LedCampus.tsx` — local scene state, focus, campaign state, walking, tour, and overlays.
- `LedFloor.tsx` — room geometry, station targets, interaction points, and accessible names.
- `led-layout.ts` — building footprints, rooms, walkable bounds, doors, stations, and navigation tests.
- `led-evidence.ts` — room-level claims, chronology, tour stops, and `historical` / `interpretation` / `simulated` flags.
- `led-campaign.ts` — dated Menlo-style mission data and chapter progression.
- `led-simulation.ts` — small pure functions for the three white-light modes and benchmark display state.
- `LedPackage.tsx` — one representative white LED package and/or 2012 A19 lamp model. Keep a 1996 emitter model distinct from the later replacement bulb.
- `LedHud.tsx` — map, Records, build/inspection panel, notebook, tour card, and photometric station controls.

Avoid a generic LED simulation framework. The scene needs one blue-to-white explanation, one system/package experience, and one measured-product finale.

### 3. Wire the era into app state

- Add `'led'` to [`src/lib/store/types.ts`](../../src/lib/store/types.ts) `EraId`. `AppView` derives its non-gateway views from that union.
- Add `led: { view: 'led' }` to [`gateway/workshops.ts`](../../src/components/light-explorer/gateway/workshops.ts). `LightExplorerApp.selectEra` already selects by `LightEra.visual`, so the `led` visual is the route key; the public timeline `id` stays `led-era`.
- Add a lazy `LedCampus` import and a `view === 'led'` render branch in [`LightExplorerApp.tsx`](../../src/components/light-explorer/LightExplorerApp.tsx).
- Add the transition title and document title for the LED route. Use wording such as “2000–2012 — LED General Lighting” for the transition; keep 1962 in the in-game chronology, not in the gateway’s single year label.
- Add `'led'` to the `walkable` set in [`store/slices/shell.ts`](../../src/lib/store/slices/shell.ts) so the custom campus enters as a walkable scene rather than launching a Free Lab intro.
- Audit every `view === 'hid'` special case in `LightExplorerApp.tsx`, `Dialogs.tsx`, and the shared UI. Give LED the shared Sources/About dialogs and route LED help/Records through the new local campus UI.
- Add `led` to the exclusion in `CAMPUS_SCENARIOS`’s `Record<Exclude<EraId, ...>>` because this era uses its own campus, not `CampusGame`/`EdisonFactory`.
- Add `led` to the excluded eras in `EraFreeLab`’s type if the component’s generic union would otherwise accept LED as a Free Lab era.
- Decide explicitly whether LED receives CoachMarks. The existing coach maps cover the Free Lab eras; HID uses local help. If LED gets one-time hints, add a small set describing movement, map, campaign, and test bay.

### 4. Keep shared records and capture coherent

- Add a visit entry for `led` to `VISIT_FOR_VIEW` in [`src/lib/achievements.ts`](../../src/lib/achievements.ts) when LED becomes playable. This map drives the “visited all playable eras” record; do not register the visit while the gateway card is still unavailable.
- Add LED-specific capture subtitle/status text in [`src/lib/scene-capture.ts`](../../src/lib/scene-capture.ts). Do not let the generic fallback describe an incandescent filament or the LED circuit as powered when it is off.
- Confirm shared `Dialogs` returns the common Sources/About dialogs in LED view. The LED route should not depend on `CampusGame`’s `CampusScenario` for its content.
- `SemanticLayer.tsx` already reads `LIGHT_ERAS`; the new entry will appear there once the source-backed summary and status are updated.
- Keep generic Timeline, day/night, photo mode, graphics quality, reduced-motion handling, fullscreen, clean UI, audio, and return-to-gateway behavior wired through existing shared controls.

### 5. Implement the scene in a short sequence

1. Build the campus blockout and map with locations marked **interpretive**. Confirm each station is walkable and available from both the map and direct movement.
2. Add the origin exhibit and chronological records from 1962, 1989, 1993, and 1996 before implementing detailed interactions.
3. Add the blue/white conversion bench with blue-only, phosphor, and RGB modes; use a clearly labeled explanatory spectrum.
4. Add a package/system inspection with components supported by DOE product descriptions. Keep the 1996 conversion package distinct from the 2012 L Prize A19 lamp.
5. Add the named L Prize reading at a photometric bench, an accessible results panel, and a local notebook. Keep source values and simulated values visually distinct.
6. Add the Menlo-style chapter picker/HUD and the HID-style tour/records/map. Preserve chapter progress while moving between rooms.
7. Add app route, shell state, local dialogs, capture captions, visit tracking, and all era-key branches. Then mark the gateway entry available.

## Code touchpoints

| Area | Current files | LED change |
| --- | --- | --- |
| Era facts and sources | [`src/data/eras.ts`](../../src/data/eras.ts), [`src/data/sources.ts`](../../src/data/sources.ts), [`src/data/types.ts`](../../src/data/types.ts) | Add LED-specific source entries and content; preserve existing `led` visual type. |
| Gateway routing | [`gateway/workshops.ts`](../../src/components/light-explorer/gateway/workshops.ts), [`gateway/TimelineGateway.tsx`](../../src/components/light-explorer/gateway/TimelineGateway.tsx), [`gateway/BulbSilhouette.tsx`](../../src/components/light-explorer/gateway/BulbSilhouette.tsx) | Register view `led`. Bulb silhouette, color tint, and size already support the `led` visual; avoid rebuilding them without a design need. |
| App and state | [`LightExplorerApp.tsx`](../../src/components/light-explorer/LightExplorerApp.tsx), [`store/types.ts`](../../src/lib/store/types.ts), [`store/slices/shell.ts`](../../src/lib/store/slices/shell.ts) | Add the route, walkable shell state, transition/title copy, and scene dispatch. |
| Campus UI | [`scene/hid/HidCampus.tsx`](../../src/components/light-explorer/scene/hid/HidCampus.tsx), [`scene/hid/HidHud.tsx`](../../src/components/light-explorer/scene/hid/HidHud.tsx), [`scene/menlo/MenloCampaign.tsx`](../../src/components/light-explorer/scene/menlo/MenloCampaign.tsx) | Reuse shared campus controls and patterns; keep all LED-specific content and simulation in `scene/led/`. |
| Exhaustive scenario maps | [`scene/edison/campus-scenarios.ts`](../../src/components/light-explorer/scene/edison/campus-scenarios.ts), [`ui/EraFreeLab.tsx`](../../src/components/light-explorer/ui/EraFreeLab.tsx) | Exclude `led` from the generic factory scenario and Free Lab type because it owns a custom campus. |
| Dialogs and guidance | [`ui/Dialogs.tsx`](../../src/components/light-explorer/ui/Dialogs.tsx), [`ui/CoachMarks.tsx`](../../src/components/light-explorer/ui/CoachMarks.tsx) | Ensure shared sources/about are mounted; use campus-local help or add LED hints deliberately. |
| Captures and achievements | [`src/lib/scene-capture.ts`](../../src/lib/scene-capture.ts), [`src/lib/achievements.ts`](../../src/lib/achievements.ts) | Add LED scene captions and visit tracking when the era becomes playable. |
| Accessible history | [`seo/SemanticLayer.tsx`](../../src/components/light-explorer/seo/SemanticLayer.tsx) | Data-driven era list updates from `LIGHT_ERAS`; add the in-game chronology and controls with readable labels. |

## Acceptance checks for the later implementation

- [ ] The gateway continues to display **2000** and **LED General Lighting**; the in-game chronology begins with the 1962 red LED milestone.
- [ ] The chronology distinguishes 1962 visible red, 1989 low-output SiC blue, 1993 bright nitride blue, 1996 white LED, 2000 general-lighting effort, and the 2008–2012 L Prize sequence.
- [ ] Credits include Akasaki, Amano, and Nakamura with earlier and parallel contributions; “first blue LED” is not used for the 1993 event without qualification.
- [ ] The 1996 white LED and the 2012 Philips A19 replacement are modeled as different devices and dates.
- [ ] Campus records label documented historical facts, interpretive room placement, and simulated performance separately, with working source links.
- [ ] The visitor can walk between the origin gallery, research room, white-light bench, packaging workshop, and photometric bay; the map reaches every station.
- [ ] LED state remains coherent while walking. The switch is instant-on in the simulation; no HID warm-up or restrike behavior is applied.
- [ ] The 2012 L Prize benchmark consistently uses the 2012 FAQ’s 940 lm, 10 W, about 94 lm/W, 2700 K, and CRI 92 values. The separate 97 lm/W DOE report value remains source-labeled if shown.
- [ ] A simulated spectrum, dynamic color blend, interpolated measurement, or accelerated test is identified as simulated and does not overwrite the historical source card.
- [ ] Timeline entry, lazy route, transition, tab title, dialogs, scene capture, map, keyboard/pointer/touch movement, photo mode, and return-to-timeline work with LED.
- [ ] Visit tracking and the all-eras-visited record include LED only once it is playable.
- [ ] The existing Edison, HID, and Free Lab routes continue to use their current screens and state.

The implementation should include a small assert-based test for the pure LED mode/benchmark functions and a small layout test for reachable stations when those modules are added. Run the project’s normal lint/build and manual desktop/phone walkthrough during implementation.

## Sources

### Origins and blue-light development

- [H. J. Round background, Nobel Prize popular-science document](https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf#page=1) — early solid-state electroluminescence reported in 1907; precursor context.
- [Holonyak and Bevacqua, “Coherent (Visible) Light Emission from Ga(As1−xPx) Junctions,” 1962](https://ieeemilestones.ethw.org/w/images/3/3c/Holonyak_CoherentVisibleLightEmissionFromGaAsPJunctions_APL1p82_1962.pdf#page=2) — contemporary paper reporting visible red emission.
- [U.S. DOE, “The History of the Light Bulb”](https://www.energy.gov/articles/history-light-bulb) — broad lighting chronology and the 1962 visible red LED milestone.
- [Cree LED corporate history](https://www.cree-led.com/company/about-cree-led-es/) — company account of its 1989 silicon-carbide blue LED milestone.
- [DOE, “R&D to Market Success: BTO-Supported Technologies Commercialized from 2010–2015”](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=43) — Cree’s 1989 LED was a silicon-carbide indicator product; also describes later LED system improvements.
- [Japan Science and Technology Agency, Akasaki research result](https://www.jst.go.jp/EN/achievements/research/isamu_akasaki2016.html) — high-quality GaN and low-temperature AlN buffer research.
- [Nobel Prize, Shuji Nakamura biography](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/) — the shared blue LED history, key dates, device/process work, 1993 announcement, and white-light development.
- [Nobel lecture review, “Background story of the invention of efficient blue InGaN light emitting diodes”](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139) — technical chronology and references to period papers.
- [Nichia corporate history](https://www.nichia.co.jp/en/about_nichia/history.html) — Nichia’s 1989 GaN research, 1993 high-luminance blue LED, and 1996 white LED account. Use it with Nobel/JST records for a balanced account.

### White LEDs and general-lighting systems

- [U.S. DOE, Solid-State Lighting overview](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4) — separates the early monochrome period from LED general lighting and dates the DOE/private-industry packaged-white-LED initiative to 2000.
- [U.S. DOE, LED Basics](https://stage.energy.gov/cmei/ssl/led-basics) — phosphor-converted and color-mixed white-light approaches, color quality, optical directionality, lifetime conventions, and product trade-offs.
- [U.S. DOE, Light-Emitting Diode Lamps](https://www.energy.gov/cmei/buildings/light-emitting-diode-lamps) — LED source, driver, base, optical, thermal, mechanical, and electrical product components.
- [U.S. DOE, LED Lighting Facts](https://www.energy.gov/cmei/ssl/led-lighting-facts) — 2009 product-performance verification program and testing context.

### L Prize product and adoption

- [U.S. DOE, 2012 L Prize A19 FAQ](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/faqs_lprizewebinar_jan2012.pdf#page=2) — Philips product’s 940 lm, 10 W, approximately 94 lm/W, 2700 K, CRI 92, and market-availability details.
- [U.S. DOE, L Prize commercialization report](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=47) — contest launch, 2011 award, 2012 retail timing, 25,000-hour testing, and the later 97 lm/W report figure.
- [U.S. DOE/PNNL, “Compact Fluorescent Lighting in America”](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/cfl_lessons_learned_web.pdf#page=12) — one CFL market-introduction account; its date differs from DOE’s later lighting-history page, so avoid using it to set a precise CFL-to-LED boundary.

## Still unverified

- A dated architectural plan or interior photograph that establishes the exact Nichia laboratory used for the 1989–1996 LED work.
- Exact room names, dimensions, bench positions, and visitor routes for the proposed Tokushima campus.
- A dated 1996 white LED package drawing suitable for an exploded 3D model; the corporate history establishes the blue-plus-yellow-phosphor method, not every package detail.
- A single primary test report reconciling the 2012 FAQ’s approximately 94 lm/W and the later DOE report’s 97 lm/W values for the L Prize lamp. Keep them as separately attributed figures unless that reconciliation is found.
- Rights to reuse historical product photographs or proprietary device imagery. Prefer original schematic-style models unless an image has a clear reuse license.
