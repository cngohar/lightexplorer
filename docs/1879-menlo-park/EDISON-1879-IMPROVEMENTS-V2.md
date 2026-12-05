# Edison 1879 (Menlo Park) Improvement Proposals — v2

**Implementation status** · **Done.** The remaining v2 mechanics are playable alongside the first-pass progression fixes. Part I records the historical evidence and the implemented mechanics. Part II tracks bench, interface, and report changes.

The campaign builds on [`EDISON-1879-IMPROVEMENTS.md`](../../EDISON-1879-IMPROVEMENTS.md) (commit `8e586f6`) and uses the accuracy contracts in [`TODO-1879-historical-accuracy.md`](../../TODO-1879-historical-accuracy.md) and [`PLAN-1879-MENLO-PARK-CAMPUS.md`](../../PLAN-1879-MENLO-PARK-CAMPUS.md).

**Verification** · `bun test src` passed 42 tests on the published snapshot. TypeScript and ESLint on the changed code passed. During development, Chromium checks covered the guided shunt, oxide, and December chapters through their test results. The December run included the unweighted muffle failure, the 126-grain retry, thin glass, both exhaust stages, and sealing. Browser checks also covered 320-pixel panel and focus behavior, Trials filters and the No. 40 result, the dynamo rack, soot collection, and downloading the report. The first pass verified both Chapter 4 bake outcomes, both Chapter 5 entry routes, and campaign resume.

**Core v2 Goal:** Convert the remaining documented 1879 notebook entries, patents, and apparatus records from passive text blurbs into **authentic, playable interactive mechanics**—while fixing v1 progression bugs and **never altering or inventing historical records**.

---

## Historical Guardrail Contract (Never Alter the Records)

Every new or upgraded mechanic in v2 must follow three strict rules:

1. **Source-Locked Facts (`HISTORICAL` / `Documented`):** Dates, patent numbers, notebook quotes, sample counts, grain weights (`126 / 250 / 400 grains Troy`), candle/gas-jet comparisons (`½ candle`, `1 gas jet`, `3 gas jets`, `22 candles`), and measured ohms (`113 Ω → ≈140 Ω` Oct 22; `48 → 35 Ω` Oct 28; `40,000 Ω` Nov 10; `295 → 154 Ω` Dec 8) remain verbatim and traced to `src/data/sources.ts`.
2. **Explicit Simulation Layer (`SIMULATED`):** Real-time clock compression, bench voltage equivalents (`85 V` / `110 V` / `135 V`), thermal ramp rates, mechanical shunt tolerance windows, and accelerated trial endurance hours are always visibly flagged `SIMULATED`. Where a notebook lists materials without lifetimes (e.g., Sept 24 oxides, Oct 27 woods), the UI states explicitly that no historical burn time was recorded.
3. **Interpretive Spatial Placement (`Interpretive` / `Approximate`):** Shed interactions (Carbon Shed, Carpenter Shed, Blacksmith Shed) and specific pump/furnace bench layouts keep their `menlo-evidence.ts` labels (`Documented` work/material, `Interpretive` exact 1879 placement).

---

## Part I · Converting Documented 1879 Records Into Full Interactive Gameplay

The mechanics draw on Rutgers Edison Papers, Smithsonian NMAH, and U.S. patent specifications.

| Historical Record | How It Worked in 1879 | Current State in v1 | v2 Implementation |
| :--- | :--- | :--- | :--- |
| **U.S. Patent 214,636 / 214,637** (`Thermal Regulator`, 1878–Apr 1879) | Expansion of air/fluid or metal strip pushed a contact/diaphragm to **shunt current** away from the platinum-iridium spiral before melting, then re-opened as it cooled. | `Ch. 2` only gathers parts, runs a static timer, and plays a non-interactive chatter animation. | **Done · Thermal Shunt Calibration.** Adjust the contact screw at the Chapter 2 Test Bench and raise the simulated voltage. The demonstration shows a melt, contact chatter, or brief steady glow followed by thermal lag. |
| **N-79-07-31:77** (`24 Sept 1879` Oxide Trials) & **U.S. Patent 219,628** | Finely divided platinum/iridium mixed with infusible **metallic oxides** (`Magnesia`, `Glucina`, `Titanic Ox`, `Zinc Ox`, `Silica`, `Molybdenum Ox`, `Chromium Ox`). | Only `oxidePaste` in `Ch. 3`; the 7 named oxides are absent from `TRIAL_CANDIDATES`. | **Done · Mineral and Oxide Screening.** Select any of the seven notebook materials in Chapter 3 or the Trials catalogue. The white-hot glow and coating flakes are simulated. The September 24 list gives no historical burn time. |
| **`Doc1830`** (`21 Oct 1879` Carbon Spirals) & **Carbon Shed** | Batchelor investigated failures near the platinum junction, observing white smoke and yellow oil, which he suspected was benzole or a related compound. He recorded holds at `165°F` for 1 h, `220°F` for ½ h, and `320°F` for 1 h, followed by further flame heating. The specimen was tested in an evacuated bulb on **9 Condit & Hanson cells** and deflected the galvanometer **`43°`**. | The shed offered an exhibit, and Chapter 4 displayed its three holds as work orders. | **Done · Chapter 4 bake.** Choose staged or rapid heating once the charge is in the oven. Rapid heating shows yellow oil, white smoke, and a failed specimen. The staged route displays the historical holds and labels timing as simulated.<br>**Done · Nine-cell test.** Final flame heating, mounting, evacuation, and sealing precede the test. The reconstructed dial shows the recorded `43°` reading.<br>**Done · Carbon Shed soot harvest.** Collect lampblack from a kerosene-lamp chimney and take the sample to the matching tar-and-lampblack trial. The tools and shed layout are interpretive. |
| **`Doc1831` & `N-79-07-31`** Specific Material Failures (`Nos. 2, 3, 10, 11, 17, 40`) | `No. 2` (tarred thread): about `22 candles`. Upton recorded burnt leads on a separate coated thread.<br>`No. 3` (soft paper): `1½ gas jets`, mica-conduction lead melt.<br>`No. 10` (cardboard): `1 gas jet`, small internal arc.<br>`No. 11` (boiling-tar cotton): always broke carbonizing.<br>`No. 17` (Oct 28 200s thread): NTC resistance drop (`48 → 40.5 → 35 Ω`), busted at `3 gas jets`.<br>`No. 40` (Nov 10 3" card): **`40,000 Ω`**—too high to pass current. | All of these except `No. 11` (in Unforgiving mode) run the exact same generic 31–41 h burn timer in `FilamentTrialsCard`. | **Done · Trial failure profiles.** No. 40 stays dark at `40,000 Ω`, with a modeled `0.003 A` at `110 V`. The tarred thread flares and burns through its leads in a simulated comparison. Soft paper shows a flickering lead failure, with mica conduction identified as Batchelor’s hypothesis. No. 10 shows a brief internal arc. Boiled-tar cotton consistently breaks during carbonization. No. 17 shows a falling resistance readout alongside the recorded `48 → 40.5 → 35 Ω` and `3 gas jets`. |
| **Geissler + Sprengel Mercury Pump & `U.S. Patent 227,229`** | **Geissler** displacement pump cleared bulk air quickly (roughing stage); **Sprengel** gravity-fed mercury droplets cascaded down ~30-inch capillary fall-tubes (*clack-clack-clack*) to sweep final air traces while **warming/energizing** the filament drove off occluded gases before torch-sealing. | `VacuumPanel` has a single linear `0 → 90%` fill then `Warm & degas` `90 → 100%`; `VacuumApparatus` shows a static hand-lever pump. | **Done · Two-stage vacuum and degassing.** Geissler roughing reaches a simulated `85%`. Sprengel fall-tubes reach `95%` with falling beads and tick audio. Warm and degas before torch sealing at `100%`. The McLeod-style gauge is a reconstruction. Chapter 6 orders follow the same stages. |
| **`N-79-07-31:135, 207–211`** (`Dec 6–8` Weighted Muffle & Böhm Glass) | The December 8 notebook records `126 / 250 / 400 grains Troy`, with a half-hour muffle hold specified for the 400-grain test. Nos. 141–142 recorded `295 → 154 Ω` and `300 → 150 Ω` before and after heating. On December 6 **Ludwig Böhm** blew thinner inside glass for four lamps (`Nos. 137–140`). | `factory-work.ts` mentions *"between cards"* only in text; Glass House `blow` has one generic globe step. | **Done · Weighted muffle and thin inside glass.** Select unweighted or one of the three recorded weights. An unweighted charge curls in the simulation. Shape thinner inside glass at the Lead & Stem Bench in the Glass House. The model interprets the sketch as glass around the leads. Unforgiving Bench ties rushed handling messages to the October and December breakage entries. |
| **`Long-Waisted Mary Ann` & Friction Socket (`nmah_996375`)** | Tall vertical bipolar field magnets + low internal armature resistance fed **parallel** high-resistance carbon lamps across the grounds; lamps clamped via flat neck strips + binding cord in a wooden friction socket. | `DynamoCard` Series/Parallel switches only toggle HTML icons; `LampBaseComparison` is a 2D CSS sketch. | **Done · Subdivision of Light.** Energize the Machine Shop dynamo and compare series and parallel wiring with three live 3D lamps. At the Test Bench, toggle an interpretive c. 1881 screw base beside the wooden holder. |

---

## Part II · v2 Bug Fixes, Progression & Technical Upgrades

### 1. [Done] Chapter 5 Test Bench handoff

Finishing the workshop tasks fits and seals the October lamp. The replay shortcut and arrivals from the map or Test Bench controls open the same cell bank. The pending chapter earns completion when its baseline and added-cell stages finish. The store regression covers a previous free replay, ordinary overload in Unforgiving Bench, and the fresh campaign run.

The HUD reserves space for the Campus map button when the vacuum-sealed status appears.

### 2. [Done] Next Chapter and campaign resume

The completion screen offers **Next · Chapter N** when the next chapter is available. On return from the Timeline, **Continue campaign** opens the next incomplete unlocked chapter using saved completions. A finished campaign opens in free exploration. Live dynamo power and lamp connections are session state. In-progress chapter work resumes within the current visit.

### 3. [Done] First Light Protocol bench practice

First Light is an optional checklist at the Vacuum and Test Benches in free exploration. Opening it starts tracking practice actions such as warming and degassing, sealing, powering, and resetting the bench lamp. Progress lasts for the current visit. Guided chapters own their own instructions.

### 4. [Done] Trial basket and Easter eggs

- [x] The HUD **Trial basket** button opens the exhibit on the first click. The 3D basket rustles and gives hints before opening on the third click.
- [x] Type `maryann` to visit the dynamo nickname exhibit or `mackenzie` to open the beard-hair exhibit. A single M still controls mute.

### 5. [Done] Filament silhouettes and failure visuals

The test lamp shows a flat Bristol-board ribbon, straight cotton fiber, platinum helix, fine tungsten coil, or thicker bamboo arch. Air oxidation leaves a pale haze. An overload in an evacuated bulb leaves darker soot.

### 6. [Done] Carbon resistance context

The Inspector and Record & Compare show the Oct. 28 thread measurements and the Dec. 8 cardboard readings alongside the tungsten model. The simulated Bristol-board resistance now falls as it heats. The separate Oct. 22 replay retains its recorded `113 Ω → ≈140 Ω` anchors.

### 7. [Done] December preview and yard lighting

The build control is labeled **December lamp preview** while Chapter 6 is locked, and highlights the exhaust tip during pumping and sealing. **Campus lights** is available in the yard after the dynamo has been energized or Chapter 6 is complete. The running machine has a low hum governed by the audio setting.

### 8. [Done] Trial filters, apparatus and staged-bake markers

The catalogue has **All**, **Untested**, and **Staged bake** filters and material-group links in the Logbook. The bake scale marks `165°F`, `220°F`, and `320°F`. The trial apparatus uses the active candidate’s shape and shows its simulated failure effect.

### 9. [Done] Report, mobile layout and regression coverage

- [x] The exported report includes completed chapters, dated notebook benchmarks, source links, and saved simulated trials.
- [x] Test Bench panels respect narrow-screen controls. Escape restores focus after closing the map, records, build preview, Inspector, and Trials.
- [x] Regression tests cover October completion, Chapter 4 heating, trial profiles, vacuum stages, December prerequisites and the report.

---

## Implementation Passes

- **Done · Progression and practice.** Chapter handoff and resume, First Light, Trial basket, and keyboard exhibits.
- **Done · Documented prototypes and failures.** Chapter 4, thermal shunt, Sept. 24 oxides, and material-specific trial outcomes.
- **Done · Vacuum, craft, and 3D exhibits.** Two-stage vacuum, muffle weights, thin glass, soot harvest, filament geometry, and the dynamo rack.
- **Done · Report, accessibility, and tests.** Updated notebook export, mobile panel and focus checks, and regression coverage.

---

## Historical Sources Grounding v2 Mechanics

- **Rutgers Edison Papers · `Doc1830` (21 Oct 1879).** Staged carbonization (`165°F`, `220°F`, `320°F`), yellow oil and breakage at platinum junctions, paper-core contraction, and clay cracking. Batchelor recorded further flame heating and evacuation before the `43°` galvanometer deflection on nine Condit & Hanson cells. [Notebook transcription](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf#page=2)
- **Rutgers Edison Papers · `Doc1831` (22 Oct 1879).** The eleven-item list includes `No. 2` at about 22 candles, `No. 3` with a melted lead and a suspected mica path, `No. 9` at `113 → 140 Ω` on 18 cells, `No. 10` with a small arc, and `No. 11` breaking during carbonization. The notes quote Upton’s burnt-lead observation on a separate coated thread. [Notebook transcription](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf)
- **Rutgers Edison Papers · TAEM Reel 33 (`N-79-07-31`).** The dated entries cover September oxides, the October materials and lamp failures, the November high-resistance card, and the December glass and muffle trials. [September 24 list](https://archive.org/details/edisonmicrofilm33/page/n593/mode/1up) · [October 28 readings](https://archive.org/details/edisonmicrofilm33/page/n615/mode/1up) · [November 10 card](https://archive.org/details/edisonmicrofilm33/page/n621/mode/1up) · [December 6–8 notes](https://archive.org/details/edisonmicrofilm33/page/n658/mode/1up)
- **Rutgers Edison Papers and U.S. patents.** The records describe the thermal shunt, refractory burners, combined Geissler and Sprengel pumps, and degassing. [Rutgers · The Platinum-Filament Lamp](https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-platinum-filament-lamp) · [Patent 214,636](https://patents.google.com/patent/US214636A/en) · [Patent 214,637](https://patents.google.com/patent/US214637A/en) · [Patent 219,628](https://patents.google.com/patent/US219628A/en) · [Patent 227,229](https://patents.google.com/patent/US227229A/en)
- **Rutgers Edison Papers & Smithsonian NMAH (`nmah_1287625`, `nmah_996375`, `nmah_705033`, `nmah_712271`):** `"Long-Waisted Mary Ann"` low-resistance bipolar dynamo, parallel system distribution, 1879 friction-type keyed wooden socket with neck contact plates, and c. 1881 screw base.
