# Davy Carbon-Arc Demonstration (1808–1810) — Implementation Plan

## Goal & Scope

Implement playable 3D support for the existing tech-tree node `arc-1809` (**Davy Carbon-Arc Demonstration**, `1808–10`, `precursor` branch, `col: 0, row: 2.1`) in `src/data/tech-tree.ts`.

Rather than building a new campus from scratch, reuse the already-constructed, original-scale Royal Institution at 21 Albemarle Street (`src/components/light-explorer/scene/davy/`), shifting the action to the **1808 subscription battery** in the **Sunk Chemical Laboratory (`level: -2`)** and the **continuous carbon-arc rig** on the **Lecture Theatre bench (`level: 0`)**.

---

## Historical Grounding & Evidence Discipline

Following the evidence standard in [PLAN-1802-DAVY-PLATINUM.md](../1802-davy-platinum/PLAN-1802-DAVY-PLATINUM.md) and [PLAN-1879-MENLO-PARK-CAMPUS.md](../1879-menlo-park/PLAN-1879-MENLO-PARK-CAMPUS.md), track claims separately as **Documented** vs. **Reconstructed / Interpretive** vs. **Simulated**:

- **Canonical identifiers & chronology (Documented):**
  - **Naming convention:** Keep the existing `TechNodeId` `arc-1809` in `src/data/tech-tree.ts` (preserving graph edges and existing references) with `yearLabel: '1808–10'` and `EraId: 'davy-1808'`. The `1808–10` span marks the **1808** battery subscription through the **1809–1810** commissioning to 2,000 double plates, while explicitly noting in the ledger that Davy’s **first printed account of the 4-inch open-air arc appeared in 1812** (*Elements of Chemical Philosophy*).
  - Vasily Petrov produced continuous carbon-arc discharges in 1802 and published in 1803 ([Anders, IEEE Trans. Plasma Sci. 2003](https://www.osti.gov/servlets/purl/823202), already tracked via `hist-davy-petrov-1802` in `src/data/sources.ts`).
  - After Davy reported on **30 June 1808** that the older battery was *"quite worn out"* (and following an abandoned spring 1808 plan for 500 pairs of 6-inch double plates), he petitioned the Royal Institution Managers on **11 July 1808** to raise a subscription for a much larger voltaic battery *"in the laboratory of the Royal Institution"*. **Paris (1831, Wellcome `b33521359`)** and **Bence Jones (1871, Gutenberg `#46869`)** print the 11 July 1808 Minute ordering *"a book be opened at the Steward’s office"*; **Unwin & Unwin (2007, [WRAP OA PDF](https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf))** document the **25 July 1808** printed circular, **1 August 1808** placement of subscription books in the Public Rooms, and RI Archives (`Box File IIA, Item 81`): 80 subscribers pledged **£1,012 10s. 0d.** (July 1808 – 26 March 1809), with **£573 5s. 0d.** paid by 50 subscribers (*State of Accounts ... 1809* lists **£578**; Unwin notes Bence Jones’s **£520** figure is incorrect). Construction was supervised by **W. H. Pepys**, with **£41 17s. 3d.** paid to **Messrs Wedgwood & Co.** minuted on **20 February 1809** (`RI MM`).
  - **Commissioning & publications:** In the **Bakerian Lecture for 1809** (read **16 November 1809**, *Phil. Trans.* 100, **1810**, pp. 16–74, [Internet Archive `philtrans02798000`](https://archive.org/details/philtrans02798000)), Davy reported using **500** and **1,000 double plates** of the new battery, noting *"as yet, the whole combination has not been put into action"*—that paper does **not** describe the 4-inch carbon arc. Davy’s first published mention of experiments with all **2,000 double plates** appeared on **12 July 1810** (*Phil. Trans.* 100, **1810**, pp. 231–257, [Internet Archive `philtrans09261763`](https://archive.org/details/philtrans09261763), which also notes igniting charcoal to whiteness in oxymuriatic/muriatic gas and discharges from platinum wires). The full specification of the 2,000-double-plate bank and **4-inch open-air carbon arc** appeared in *Elements of Chemical Philosophy* (**1812**). (Secondary survey M. Luckiesh, *Artificial Light*, 1920, also quotes shorter 1809/notebook arcs of ½–1¼ in and ~3 in before the 1812 4-inch report; treat those as unverified secondary context unless primary notebook citations are checked.)
- **2,000-double-plate battery (Documented vs. Reconstructed):**
  - *Documented* ([Davy, *Elements of Chemical Philosophy*, 1812, Wellcome `b21113944_0099.jp2`, p. 85](https://iiif.wellcomecollection.org/image/b21113944_0099.jp2/full/1100,/0/default.jpg); [Unwin & Unwin, 2007](https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf)): **200 instruments** connected in regular order, each of **10 double plates** arranged in **cells of porcelain** (payments to **Wedgwood & Co.** minuted **20 Feb 1809**), containing **32 square inches per single metal plate** (**64 sq in per Cu–Zn double plate**; `2,000 × 2 × 32 = 128,000 square inches` total metal surface), erected in the **basement Laboratory of the Royal Institution** and charged with **60 parts of water mixed with 1 part of nitric acid and 1 part of sulphuric acid** (Bence Jones’s 1871 summary omits sulphuric acid; the 1812 primary text specifies 60:1:1 water/nitric/sulphuric). Davy (§24, `Plate III. fig. 17.`) describes copper-and-zinc plates fastened by a copper slip that could be introduced into and lifted from porcelain troughs; Children (24 Nov 1808) separately advocated moveable plates joined by leaden straps.
  - *Reconstructed:* **Glass trough partitions** (recommended by William Babington and reported by Children 1808; Unwin notes Babington’s suggestion was *"probably"* followed, and Children spoke of Wedgwood’s queen’s ware whereas Davy wrote porcelain), exact spatial arrangement inside the `44 × 33 ft` Chemical Laboratory (`level: -2` in `src/components/light-explorer/scene/davy/davy-layout.ts`), grouping the 200 porcelain troughs into **4 multi-trough rack banks** (50 instruments / 500 double plates per bank via `InstancedMesh` so frame rate holds on `low` quality) with **4 bank-level pour & link interactions** instead of 200 repetitive clicks, removable plate assemblies in Disassembly view, and heavy copper bus leads routed up to `level: 0`. Note also that Unwin (p. 185, citing Chilton & Coley 1980) emphasizes the subscription targeted **basement Laboratory research** (which had an adjacent small basement research theatre from 1803–1804), so routing leads up to the main `level: 0` Lecture Theatre (vs. an optional basement test bench on `level: -2`) is explicitly **Reconstructed**.
- **Carbon-arc electrodes & discharge (Documented vs. Simulated):**
  - *Documented* ([Davy, 1812, Wellcome `b21113944_0099.jp2`, p. 85](https://iiif.wellcomecollection.org/image/b21113944_0099.jp2/full/1100,/0/default.jpg) and [`b21113944_0100.jp2`, p. 86](https://iiif.wellcomecollection.org/image/b21113944_0100.jp2/full/1100,/0/default.jpg)): Two pieces of charcoal **~1 inch long × 1/6 inch diameter** (`0.0254 m × 0.0042 m`) brought within **1/30 to 1/40 inch** (`~0.6–0.85 mm`) produced a bright spark and ignited more than half the charcoal to whiteness; **withdrawing the points** sustained a continuous discharge through heated air across **at least 4 inches (`~0.1016 m`)**, forming *"a most brilliant ascending arch of light, broad, and conical in form in the middle"* (`Plate III. fig. 18.`), capable of fusing platinum, quartz, sapphire, magnesia, and lime, and evaporating diamond, charcoal, and plumbago. Inside an **exhausted air-pump receiver** at **1/4 inch of mercury** on the barometrical gauge, sparks jumped nearly **1/2 inch**, and withdrawing the points sustained the discharge across **6 or 7 inches (`~0.15–0.18 m`)** — letter-exact from the 1812 page scan (`b21113944_0100.jp2`, p. 86): *"producing a most beautiful corruscation of purple light"*, melting attached platinum wire into globules on the pump plate.
  - *Simulated / Reconstructed:* Insulated brass/glass-pillar electrode holders with a **rack-and-pinion / thumbscrew gap mechanism**, interactive strike-then-draw physics (approach within `~1/30 in` / contact → strike → draw apart up to ~4 in in open air, extinguishing above a critical blowout gap, and ~6–7 in in the optional exhausted receiver with purple-tinted discharge), buoyant upward-bowed **arch spline** geometry, convective shimmer & spark motes (scaled by `EffectiveQuality` and disabled under `reduced` motion), tip erosion/cratering, and simulated meters (gap in `in` / `mm`, arc current `A`, arc drop `V`, estimated plasma/tip temperature `K`, luminous output `lm`, charcoal wear `%`).

### Verified Primary & Secondary Sources

| Source | Claim supported | Verification status |
| --- | --- | --- |
| [Davy, *Elements of Chemical Philosophy* (1812, Phila. ed.), pp. 85–86 (`b21113944_0099.jp2`, `0100.jp2`)](https://iiif.wellcomecollection.org/image/b21113944_0099.jp2/full/1100,/0/default.jpg) | 200 instruments × 10 double plates, porcelain cells, 32 sq in/single plate (128,000 sq in total), 60:1:1 water/nitric/sulphuric acid, §24 removable plates, 1 × 1/6 in charcoal, 1/30–1/40 in strike, 4-in ascending arch, 1/4 in Hg / 6–7 in *"most beautiful corruscation of purple light"* | Checked live `HTTP 200` + visual page-image inspection (9 Dec 2026) |
| [Internet Archive · *Elements of Chemical Philosophy* Vol. I (1812, London ed.)](https://archive.org/details/ElementschemicaVol1Davy) | Full digitized Smithsonian Libraries volume | Checked live `HTTP 200` (9 Dec 2026) |
| [H. Bence Jones, *The Royal Institution* (1871), Gutenberg #46869](https://www.gutenberg.org/ebooks/46869) | 11 July 1808 subscription proposal & Steward’s Office Minute (note: Bence Jones’s £520 sum and 15 Nov lecture date are superseded by Unwin 2007 and *Phil. Trans.* 1810) | Checked live `HTTP 200` + full text search (9 Dec 2026) |
| [Davy, Bakerian Lecture for 1809 (*Phil. Trans.* 100, 1810, pp. 16–74, IA `philtrans02798000`)](https://archive.org/details/philtrans02798000) | Read **16 Nov 1809**, published 1810 (`doi:10.1098/rstl.1810.0004`); confirms 500 & 1,000 double plates active and whole combination not yet in action (no 4-in carbon-arc text) | Checked live `HTTP 200` + full OCR text search (`jstor-107210`, 9 Dec 2026) |
| [Davy, Oxymuriatic Acid (*Phil. Trans.* 100, 1810, pp. 231–257, IA `philtrans09261763`)](https://archive.org/details/philtrans09261763) | Read 12 July 1810; confirms experiments made in the RI Laboratory using 1,000 and **2,000 double plates** (plus charcoal ignited to whiteness in gas) | Checked live `HTTP 200` + full OCR text search (9 Dec 2026) |
| [J. A. Paris, *The Life of Sir Humphry Davy* (1831), Wellcome `jg9ht7gj`](https://wellcomecollection.org/works/jg9ht7gj) | Prints 11 July 1808 Managers’ Minute (Steward’s Office subscription book) and 1812 4-in charcoal arch quote | Checked live `HTTP 200` via Wellcome text API `b33521359` (9 Dec 2026) |
| [P. Unwin & R. Unwin, *BJHS* 40(2), 181–203 (2007), WRAP OA PDF](https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf) | RI Archives (`Box File IIA Item 81`, `RI MM`): 25 July circular, 1 Aug Public Rooms books, £1,012 10s pledged / £573 5s paid (£578 in 1809 accounts), Pepys supervision, `20 Feb 1809` Wedgwood payment (£41 17s 3d), basement Laboratory purpose | Checked live `HTTP 200` + full accepted-MS PDF text read (9 Dec 2026) |
| [A. Anders, *IEEE Trans. Plasma Sci.* (2003), OSTI purl 823202](https://www.osti.gov/servlets/purl/823202) | Petrov’s 1802 continuous arc (published 1803) predating Davy’s 1808–1810 demonstrations | Checked live `HTTP 200` (9 Dec 2026) |
| [Royal Institution theatre history](https://www.rigb.org/explore-science/explore/blog/building-home-science-history-ri-theatre) | 21 Albemarle Street theatre & laboratory setting | Checked live `HTTP 200` (9 Dec 2026) |

---

## Architecture Choice (Decision Needed)

Two ways to expose `arc-1809` in the app:

1. **Option A — Dedicated Playable Workshop (`davy-1808`, Recommended):**
   - Promote `arc-1809` to `buildState: 'built-era'`, `eraId: 'davy-1808'`, and register `davy-1808` in `LIGHT_ERAS`, `WORKSHOPS`, `EraId`, `AppView`, and `LightExplorerApp`.
   - Reuse `DavyBuilding`, `DavyStreetDoors`, `DavyNavigation`, `DavyParts`, `DavyPlaque`, and `davy-layout.ts` / `davy-route.ts` directly (zero duplicated architecture meshes), swapping only the apparatus, simulation, objectives, and archive data for 1808–1810.
   - Keeps `1802` (four wooden troughs, platinum fusion, contact spark only) and `1808–1810` (2,000 porcelain-cell plates in the sunk laboratory, sustained 4-inch ascending carbon arc) historically distinct.
2. **Option B — Lab Sub-Step (`built-substep`) inside `davy-1802`:**
   - Keep `davy-1802` as the sole early Royal Institution era and add an "1808 Vault Battery" mode toggle or second apparatus set inside `DavyCampus`.
   - Smaller gateway footprint, but risks conflating 1802 and 1808–1810 apparatus/dates in one scene unless heavily modalized.

*The rest of this plan assumes **Option A** (easily scoped down to Option B if preferred).*

---

## Visitor Loop & Working Stations (Option A)

1. **Arrival on Albemarle Street (`level: -1`):** Enter No. 21 and follow the walking marker down the **House staircase** to the **Sunk Chemical Laboratory (`level: -2`)** (already modeled at `44 × 33 ft` with 16 furnaces).
2. **Station 1 — Charge the 2,000-Plate Bank (`level: -2`, Chemical Laboratory):**
   - Inspect the porcelain trough racks (200 ten-pair instruments arranged in 4 interactive banks; cutaway/disassembly reveals the 10-pair porcelain compartments and removable Cu/Zn plates at **32 sq in per single plate / 64 sq in per double plate, 128,000 sq in total**).
   - Pour dilute acid across the 4 banks and close the heavy copper bank links to bring the full 2,000-pair circuit online.
3. **Station 2 — Lecture Bench Arc Apparatus (`level: 0`, Lecture Theatre):**
   - Walk upstairs to the lecture table (reusing the existing `stage` room/reach, fitted with insulated dual charcoal holders and an adjustable screw-drive gap control).
   - **Strike & Draw Sequence:**
     - **Fit charcoal points** (1 in × 1/6 in rods, or toggle optional **Exhausted Receiver** bell-jar cover for rarefied-air comparison).
     - **Close main knife/lever contact** — nothing arcs until the points touch!
     - **Touch points (`gap = 0 in`)** to strike the vivid contact spark, then **withdraw smoothly** (`0.25 in → 4.0 in` via drag, slider, or keyboard `←/→` / step buttons) to sustain the upward-bowed **ascending arch of light**.
     - Observe **arc blowout** if drawn past maximum open-air span (or watch the wider, cooler-tinted discharge inside the **exhausted receiver**), plus gradual tip consumption requiring feed adjustment.
     - Optional **Fusing Probe** (platinum wire or mineral specimen held at the center of the arch) to demonstrate Davy’s observation of melting refractory materials in the arc flame.
4. **Station 3 — Reading-Room Folio (`level: -1`, Principal Reading Room):**
   - Compare visitor measurements against Davy’s 1812 *Elements of Chemical Philosophy* text, Petrov’s 1802/1803 priority note, and the curatorial note explaining why blinding, short-lived, open-air carbon arcs went outdoors to streetlamps while homes waited for enclosed filaments (`1879`).
   - Save an 1808 arc observation note; exit to Albemarle Street or return to the tech tree.

---

## Code Touchpoints

- **Shared Royal Institution Core (Refactor before adding 1808):**
  - Extract shared architecture/walkable helpers from `src/components/light-explorer/scene/davy/` so `davy-1802` and `davy-1808` share `DavyBuilding`, `DavyStreetDoors`, `DavyNavigation`, `DavyParts`, `DavyPlaque`, and base room/stair geometry in `davy-layout.ts` / `davy-route.ts` (parameterized by station list / target set rather than duplicating 386 lines of building geometry).
- **New 1808 Data & Scene Modules:**
  - `src/data/davy-arc-era.ts`: verified primary source references (Davy *Elements of Chemical Philosophy* 1812, *Philosophical Transactions* 1809/1810, Petrov `hist-davy-petrov-1802`, Royal Institution records — all external URLs checked live), arc presets (open air vs. exhausted receiver), and curatorial copy.
  - `src/components/light-explorer/scene/davy-arc/`:
    - `davy-arc-simulation.ts`: pure state machine & physics model (4-bank charging/linking, contact closure, strike-on-touch, gap-dependent arc voltage/current/resistance, convective arch height vs. gap, open-air vs. evacuated blowout limit, electrode wear, Planck-based luminous flux, cooling).
    - `DavyArcBattery.tsx`: `level: -2` porcelain trough banks (`200 × 10` double plates instanced), acid pour stream, copper bus links, Assembly/Cutaway/Disassembly views.
    - `DavyArcBench.tsx`: lecture-bench dual charcoal holders, rack-and-pinion gap handle (pointer drag + keyboard + buttons), optional glass receiver dome, dynamic upward-bowed arc mesh + quality-scaled spark motes + point light (respecting `reduced` motion and `low` quality).
    - `DavyArcCampus.tsx`, `DavyArcHud.tsx`, `davy-arc-objectives.ts`: campus shell, station panels, live readings, house map targeting `level: -2` laboratory and `level: 0` stage.
- **Gateway, Store & Progression Integration:**
  - `src/data/types.ts`, `src/lib/store/types.ts`, `src/lib/store/slices/shell.ts` (`walkable` check).
  - `src/data/eras.ts` (`LIGHT_ERAS`, inserted after `davy-1802`), `src/components/light-explorer/gateway/workshops.ts`, `src/components/light-explorer/gateway/BulbSilhouette.tsx` (carbon-arc silhouette), `src/components/light-explorer/gateway/TimelineGateway.tsx` (`STAGE_BULB`, `ERA_TINT`).
  - `src/data/tech-tree.ts`: update `arc-1809` from `not-built` to `built-era`, `eraId: 'davy-1808'`, `researchAchievements: ['davy-carbon-arc-1808']`, `researchLabMilestones: ['davy-carbon-arc']`, keeping `prerequisites: ['davy-1802']` so `davy-1802` remains the root campaign entry and `edison-1879` unlocking in `src/lib/tech-tree.test.ts` is undisturbed.
  - `src/lib/achievements.ts`, `src/lib/lab-milestones.ts`, `src/components/light-explorer/ui/AchievementCabinet.tsx`: add `visit-davy-1808`, `davy-carbon-arc-1808` (sustain 4-inch open-air arc), and optional `davy-vacuum-arc` milestone.
  - `src/components/light-explorer/LightExplorerApp.tsx`, `src/components/light-explorer/ui/CoachMarks.tsx`, `src/components/light-explorer/ui/EraFreeLab.tsx`, `src/components/light-explorer/scene/edison/campus-scenarios.ts`, `src/components/light-explorer/seo/SemanticLayer.tsx`.

---

## Implementation Sequence

1. **Lock source registry & evidence ledger:** Register the verified Wellcome Collection (`b21113944_0099.jp2`, `b21113944_0100.jp2`, `jg9ht7gj`), Internet Archive (`ElementschemicaVol1Davy`, `philtrans02798000`, `philtrans09261763`), Gutenberg #46869, Unwin & Unwin (`WRAP_Unwin_devotion_experimental.pdf`), and Anders (`823202`) links in `src/data/davy-arc-era.ts`.
2. **Factor shared Davy building/navigation utilities:** Parameterize `davy-layout.ts` / `davy-route.ts` / `DavyNavigation.tsx` so custom station lists (`laboratory` battery bank on `level: -2`, `stage` arc bench on `level: 0`, `folio` on `level: -1`) reuse the exact same building collision & pathfinding without altering `davy-1802` behavior.
3. **Implement arc simulation & unit tests:** Build `davy-arc-simulation.ts` and `davy-arc.test.ts` covering bank charging/linking, zero-arc until contact touch, striking at `gap = 0`, drawing out to 4 inches (`0.1016 m`), blowout past critical gap, exhausted-receiver extended span, electrode erosion, and cooling.
4. **Build 3D apparatus & campus UI:** Implement `DavyArcBattery.tsx` (`level: -2`), `DavyArcBench.tsx` (`level: 0`), `DavyArcCampus.tsx`, `DavyArcHud.tsx`, and `davy-arc-objectives.ts` with pointer drag, touch buttons, keyboard controls (`WASD`, `E`, `G`, `Space`, gap keys), quality tiers, and reduced-motion fallbacks.
5. **Wire gateway, tech tree, achievements & semantic layer:** Connect `davy-1808` across `eras.ts`, `tech-tree.ts` (`arc-1809`), `BulbSilhouette.tsx`, `LightExplorerApp.tsx`, `achievements.ts`, and `SemanticLayer.tsx`.

---

## Verification Plan

- **Unit tests (`bun test src`):**
  - `davy-arc.test.ts`: test 2,000-plate bank geometry/surface-area metadata (**32 sq in/single plate, 64 sq in/double plate, 128,000 sq in total**), route pathfinding from street → `level: -2` Chemical Laboratory → `level: 0` Lecture Theatre → `level: -1` Reading Room → exit, strike-and-draw state transitions, blowout, exhausted-receiver span, and tick-rate invariance.
  - `tech-tree.test.ts`: assert `davy-1802` unlocks both `arc-1809` (`davy-1808`) and `edison-1879` without breaking existing campaign/legacy progression tests.
  - Run existing `davy.test.ts` to confirm zero regressions in `davy-1802`.
- **Static checks:** `npx tsc --noEmit`, `bun run lint`, and `bun run build`.
- **Interactive / responsive browser walkthrough:**
  - Launch `arc-1809` from both the Tech Tree board and Timeline Carousel; walk from Albemarle Street down to the Sunk Chemical Laboratory, charge & link the porcelain banks, walk up to the theatre bench, strike and draw the 4-inch arc, test the exhausted receiver, check the reading-room folio, and verify mobile portrait/landscape + `low` quality + reduced motion.
