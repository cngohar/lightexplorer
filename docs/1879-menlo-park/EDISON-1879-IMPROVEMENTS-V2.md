# Edison 1879 (Menlo Park) Improvement Proposals — v2

**Implementation status** · The first v2 pass is complete. The Chapter 4 bake and nine-cell test are marked **Done** in Part I. Campaign progression, First Light practice, and the Trial basket fix are marked **Done** in Part II. The remaining proposals form the v2 backlog.

The campaign builds on [`EDISON-1879-IMPROVEMENTS.md`](../../EDISON-1879-IMPROVEMENTS.md) (commit `8e586f6`) and uses the accuracy contracts in [`TODO-1879-historical-accuracy.md`](../../TODO-1879-historical-accuracy.md) and [`PLAN-1879-MENLO-PARK-CAMPUS.md`](../../PLAN-1879-MENLO-PARK-CAMPUS.md).

**Verification** · `bun test src` passed 35 tests on this snapshot. TypeScript and ESLint checks passed. Reduced-motion Chromium checks during development covered both Chapter 4 bake outcomes, both Chapter 5 entry routes, campaign resume, and the mobile bench controls.

**Core v2 Goal:** Convert the remaining documented 1879 notebook entries, patents, and apparatus records from passive text blurbs into **authentic, playable interactive mechanics**—while fixing v1 progression bugs and **never altering or inventing historical records**.

---

## Historical Guardrail Contract (Never Alter the Records)

Every new or upgraded mechanic in v2 must follow three strict rules:

1. **Source-Locked Facts (`HISTORICAL` / `Documented`):** Dates, patent numbers, notebook quotes, sample counts, grain weights (`126 / 250 / 400 grains Troy`), candle/gas-jet comparisons (`½ candle`, `1 gas jet`, `3 gas jets`, `22 candles`), and measured ohms (`113 Ω → ≈140 Ω` Oct 22; `48 → 35 Ω` Oct 28; `40,000 Ω` Nov 10; `295 → 154 Ω` Dec 8) remain verbatim and traced to `src/data/sources.ts`.
2. **Explicit Simulation Layer (`SIMULATED`):** Real-time clock compression, bench voltage equivalents (`85 V` / `110 V` / `135 V`), thermal ramp rates, mechanical shunt tolerance windows, and accelerated trial endurance hours are always visibly flagged `SIMULATED`. Where a notebook lists materials without lifetimes (e.g., Sept 24 oxides, Oct 27 woods), the UI states explicitly that no historical burn time was recorded.
3. **Interpretive Spatial Placement (`Interpretive` / `Approximate`):** Shed interactions (Carbon Shed, Carpenter Shed, Blacksmith Shed) and specific pump/furnace bench layouts keep their `menlo-evidence.ts` labels (`Documented` work/material, `Interpretive` exact 1879 placement).

---

## Part I · Converting Documented 1879 Records Into Full Interactive Gameplay

The table below maps the era's documented mechanisms (verified against Rutgers Edison Papers, Smithsonian NMAH, and U.S. Patent specifications) from static notes into playable mechanics:

| Historical Record | How It Worked in 1879 | Current State in v1 | v2 Interactive Gameplay Mechanic |
| :--- | :--- | :--- | :--- |
| **U.S. Patent 214,636 / 214,637** (`Thermal Regulator`, 1878–Apr 1879) | Expansion of air/fluid or metal strip pushed a contact/diaphragm to **shunt current** away from the platinum-iridium spiral before melting, then re-opened as it cooled. | `Ch. 2` only gathers parts, runs a static timer, and plays a non-interactive chatter animation. | **Thermal Shunt Calibration Mini-Mechanic:** On the Test Bench in `Ch. 2`, adjust the shunt contact screw while raising voltage—too loose melts the spiral; too tight causes violent chattering/blackout; the sweet spot glows briefly before thermal lag overtakes it. |
| **N-79-07-31:77** (`24 Sept 1879` Oxide Trials) & **U.S. Patent 219,628** | Finely divided platinum/iridium mixed with infusible **metallic oxides** (`Magnesia`, `Glucina`, `Titanic Ox`, `Zinc Ox`, `Silica`, `Molybdenum Ox`, `Chromium Ox`). | Only `oxidePaste` in `Ch. 3`; the 7 named oxides are absent from `TRIAL_CANDIDATES`. | **Mineral & Oxide Screening Group:** Add the 7 named `24 Sept 1879` oxides to `FilamentTrialsCard` (`N-79-07-31:77`) and selectable oxide coats in `Ch. 3`, producing intense white-hot incandescence followed by brittle cracking/flaking (`SIMULATED` life; no historical burn time claimed). |
| **`Doc1830`** (`21 Oct 1879` Carbon Spirals) & **Carbon Shed** | Batchelor investigated failures near the platinum junction, observing white smoke and yellow oil, which he suspected was benzole or a related compound. He recorded holds at `165°F` for 1 h, `220°F` for ½ h, and `320°F` for 1 h, followed by further flame heating. The specimen was tested in an evacuated bulb on **9 Condit & Hanson cells** and deflected the galvanometer **`43°`**. | The shed offered an exhibit, and Chapter 4 displayed its three holds as work orders. | **Done · Chapter 4 bake.** Choose staged or rapid heating once the charge is in the oven. Rapid heating shows yellow oil, white smoke, and a failed specimen. The staged route displays the historical holds and labels timing as simulated.<br>**Done · Nine-cell test.** Final flame heating, mounting, evacuation, and sealing precede the test. The reconstructed dial shows the recorded `43°` reading.<br>**Planned · Carbon Shed soot harvest.** |
| **`Doc1831` & `N-79-07-31`** Specific Material Failures (`Nos. 2, 3, 10, 11, 17, 40`) | `No. 2` (tarred thread): `~22 candles`, burnt lead wires.<br>`No. 3` (soft paper): `1½ gas jets`, mica-conduction lead melt.<br>`No. 10` (cardboard): `1 gas jet`, small internal arc.<br>`No. 11` (boiling-tar cotton): always broke carbonizing.<br>`No. 17` (Oct 28 200s thread): NTC resistance drop (`48 → 40.5 → 35 Ω`), busted at `3 gas jets`.<br>`No. 40` (Nov 10 3" card): **`40,000 Ω`**—too high to pass current. | All of these except `No. 11` (in Unforgiving mode) run the exact same generic 31–41 h burn timer in `FilamentTrialsCard`. | **Source-Faithful Failure Profiles in `FilamentTrialsCard`:**<br>• `card-no40`: Closes at `40,000 Ω` (`0.003 A`), stays dark.<br>• `tarred-thread`: Blazing flare (`22 cd` note) cut short by lead-wire failure.<br>• `soft-paper`: Mica-conduction lead melt during flicker.<br>• `october-cardboard`: Visible internal arc flash in `TrialApparatus`.<br>• `oct28-no17` (`No. 17`): Live readout drops `48 Ω → 35 Ω` before busting at `3 gas jets`. |
| **Geissler + Sprengel Mercury Pump & `U.S. Patent 227,229`** | **Geissler** displacement pump cleared bulk air quickly (roughing stage); **Sprengel** gravity-fed mercury droplets cascaded down ~30-inch capillary fall-tubes (*clack-clack-clack*) to sweep final air traces while **warming/energizing** the filament drove off occluded gases before torch-sealing. | `VacuumPanel` has a single linear `0 → 90%` fill then `Warm & degas` `90 → 100%`; `VacuumApparatus` shows a static hand-lever pump. | **Two-Stage Geissler → Sprengel → Degas Vacuum Loop:**<br>1. *Geissler roughing* (`0 → 85%`) fast bulk draw.<br>2. *Sprengel fall-tubes* (`85 → 95%`) animated falling mercury beads + rhythmic tick audio.<br>3. *Warm & degas* (`95 → 100%`) mild filament glow drives off trapped gas.<br>4. *Torch seal* fuses the glass tip (McLeod-style gauge readout). |
| **`N-79-07-31:135, 207–211`** (`Dec 6–8` Weighted Muffle & Böhm Glass) | Cardboard horseshoes were packed in an iron muffle box **between weighted cards (`126 / 250 / 400 grains Troy` for ½ h)** to stop warping and drop resistance (`295 → 154 Ω`, `300 → 150 Ω`); **Ludwig Böhm** blew thinner inner glass (`Nos. 137–140`). | `factory-work.ts` mentions *"between cards"* only in text; Glass House `blow` has one generic globe step. | **Interactive Muffle Weight & Thin-Glass Craft:** In `Ch. 6` / `Filament Bench`, choose unweighted (warped curl) vs. `126 / 250 / 400 grains Troy` weight between cards; in `Glass House`, blow Böhm's thinner inner globe; in **Unforgiving Bench** mode, rushed handling triggers `"Busted by Bohm"` (`Nos. 12–13`) or `"Busted in putting in"` (`No. 145`). |
| **`Long-Waisted Mary Ann` & Friction Socket (`nmah_996375`)** | Tall vertical bipolar field magnets + low internal armature resistance fed **parallel** high-resistance carbon lamps across the grounds; lamps clamped via flat neck strips + binding cord in a wooden friction socket. | `DynamoCard` Series/Parallel switches only toggle HTML icons; `LampBaseComparison` is a 2D CSS sketch. | **Live 3D 3-Lamp `Subdivision of Light` Rack** inside the Machine Shop responding to Series vs. Parallel switches, plus an optional **3D `c. 1881` Screw Base** ghost toggle beside `HolderInterface` on the Test Bench. |

---

## Part II · v2 Bug Fixes, Progression & Technical Upgrades

### 1. [Done] Chapter 5 Test Bench handoff

Finishing the workshop tasks fits and seals the October lamp. The replay shortcut and arrivals from the map or Test Bench controls open the same cell bank. The pending chapter earns completion when its baseline and added-cell stages finish. The store regression covers a previous free replay, ordinary overload in Unforgiving Bench, and the fresh campaign run.

The HUD reserves space for the Campus map button when the vacuum-sealed status appears.

### 2. [Done] Next Chapter and campaign resume

The completion screen offers **Next · Chapter N** when the next chapter is available. On return from the Timeline, **Continue campaign** opens the next incomplete unlocked chapter using saved completions. A finished campaign opens in free exploration. Live dynamo power and lamp connections are session state. In-progress chapter work resumes within the current visit.

### 3. [Done] First Light Protocol bench practice

First Light is an optional checklist at the Vacuum and Test Benches in free exploration. Opening it starts tracking practice actions such as warming and degassing, sealing, powering, and resetting the bench lamp. Progress lasts for the current visit. Guided chapters own their own instructions.

### 4. Trial basket and Easter eggs

- [x] The HUD **Trial basket** button opens its exhibit on the first click. The 3D basket keeps its three-click trigger.
- [ ] Add a rustle or hint to the 3D basket and the `maryann` and `mackenzie` keyboard triggers.

### 5. Material-Specific 3D Filament Silhouettes & Distinct Failure Visuals (`EdisonLamp.tsx`)
- **Current state:** `CarbonFilament` (`EdisonLamp.tsx`, lines 457–492) only switches between one torus arch and one thick cylinder. `Platinum` and `Tungsten` render as thick carbon rods, and `Bristol board` shares the round profile of `Cotton thread`. `GlassEnvelope` renders the same grey smoke on both vacuum burnout and air oxidation.
- **Proposed fix:** Render distinct 3D geometries per material (flat horseshoe ribbon for `bristol-board`, slender straight fiber for `carbon-thread`, fine metallic helix for `platinum`, thin coiled wire for `tungsten`, thicker arch for `carbon-bamboo`), and visually distinguish air-oxidation haze (`menloNeedsVacuum`) from overload carbon soot.

### 6. Carbon Negative Temperature Coefficient (NTC) Context (`SpecimenComparison.tsx`)
- **Current state:** `filament-materials.ts` simulates rising resistance (`132 → 161 Ω`) for `bristol-board`, whereas Reel 33 (`N-79-07-31:121–123, 207–211`) records hot carbon resistance *falling* (`48 → 35 Ω`; Dec 8 cardboard `295 → 154 Ω`, `300 → 150 Ω`)—the opposite of tungsten's 14× cold-start surge (`14 → 200 Ω`).
- **Proposed fix:** Preserve `carbon-thread`'s Oct 22 ledger anchors (`113 Ω → ≈140 Ω`) unchanged, and surface the Reel 33 NTC measurements (`295 → 154 Ω` and `48 → 35 Ω`) in `SpecimenComparison.tsx` / `Inspector.tsx` (plus NTC behavior on the `No. 17` trial) to sharpen the physical contrast against metallic filaments.

### 7. Align `"How built"` (`ModeBar.tsx`) & Yard `"Campus lights"` Access
- **Current state:** `How built` (`ModeBar.tsx`, line 127) runs the December Bristol-board animation even when December is locked in Campaign mode; `MenloParkCampus.tsx` (line 348) hides the yard `"Campus lights"` toggle until `yardPreview` is triggered inside `DynamoCard.tsx`.
- **Proposed fix:** Label `How built` clearly as the December lamp preview when Chapter 6 is locked (highlighting `glass-tip` on steps 6–7), and show `"Campus lights"` in the yard whenever Chapter 6 is complete or the dynamo has been energized (`dynamoOn || lampConnected || fittedJob`), paired with optional Machine Shop dynamo hum audio in `explorer-audio.ts`.

### 8. `FilamentTrialsCard` Filtering, `TrialApparatus` Geometry & Staged-Bake Clarity
- **Current state:** Navigating 36+ candidates in `FilamentTrialsCard.tsx` lacks `"Untested"` / `"Staged bake"` filters; staged bakes show `"25% charge"` instead of `165°F → 220°F → 320°F` target markers; `TrialApparatus` (`Laboratory.tsx`, lines 95–115) always shows a thick arch regardless of candidate.
- **Proposed fix:** Add `All / Untested / Staged bake` filter pills and clickable category jumps from `TrialLogbook`, display real Fahrenheit soak markers on the staged-bake bar, and match `TrialApparatus` filament geometry (straight, ribbon arch, spiral, oxide-coated coil) to the active candidate.

### 9. Enriched `buildExperimentReport()`, Mobile Safe Zones & Regression Tests

- [x] Add regression coverage for Chapter 5 completion, campaign chapter selection, and the Chapter 4 heat and test sequence.
- [ ] Add a **Menlo Park Campaign & Trials Summary** to `buildExperimentReport()` with labeled historical and simulated results.
- [ ] Check narrow-screen panel stacking and focus restoration on `Esc`.
- [ ] Test the new trial failure profiles, two-stage vacuum, muffle weighting, and report output when those features land.

---

## Suggested Implementation Order

| Phase | Scope | Primary Touchpoints |
| :--- | :--- | :--- |
| **Phase 1 · Progression & State Fixes** | Done for Part II §§1–3 and the Trial basket HUD button. Easter eggs are planned. | `MenloParkCampus.tsx`, `MenloCampaign.tsx`, `experiment.ts`, `MissionTracker.tsx`, `LightExplorerApp.tsx` |
| **Phase 2 · Documented Prototype & Failure Mechanics** | Done for the Chapter 4 bake and `43°` galvanometer. The thermal shunt, Trials failures, and Sept 24 oxides are planned. | `menlo-campaign.ts`, `trial-candidates.ts`, `FilamentTrialsCard.tsx`, `TrialLogbook.tsx`, `SimulationRunner.tsx`, `BenchEquipment.tsx`, `FactoryProps.tsx` |
| **Phase 3 · Vacuum, Muffle Craft & 3D Parity** | Part I (Geissler/Sprengel/Degas, Dec 6–8 weights/glass, Carbon Shed) + Part II §§5–8 | `VacuumPanel.tsx`, `Laboratory.tsx`, `EdisonLamp.tsx`, `LampBaseComparison.tsx`, `DynamoCard.tsx`, `MenloDynamo.tsx`, `MenloScene.tsx`, `SpecimenComparison.tsx`, `ModeBar.tsx`, `explorer-audio.ts` |
| **Phase 4 · Report, A11y & Regression Suite** | Part II §9 | `experiment-report.ts`, `menlo-campaign.test.ts`, `explorer-store.test.ts`, `explorer-physics.test.ts` |

---

## Historical Sources Grounding v2 Mechanics

- **Rutgers Edison Papers · `Doc1830` (21 Oct 1879).** Staged carbonization (`165°F`, `220°F`, `320°F`), yellow oil and breakage at platinum junctions, paper-core contraction, and clay cracking. Batchelor recorded further flame heating and evacuation before the `43°` galvanometer deflection on nine Condit & Hanson cells. [Notebook transcription](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf#page=2)
- **Rutgers Edison Papers — `Doc1831` (22 Oct 1879):** 11-item carbon lamp table (`No. 2` 22 candles / burnt leads, `No. 3` soft paper / mica conduction, `No. 9` cotton thread `113 → 140 Ω` on 18 cells, `No. 10` cardboard small arc, `No. 11` boiling-tar cotton breakage).
- **Rutgers Edison Papers — TAEM Reel 33 (`N-79-07-31`):** `p. 77` Sept 24 oxide trials; `p. 117` Oct 27 20-item list; `pp. 119–123` Oct 28 `Nos. 12–20` (`"Busted by Bohm"`, `No. 17` `48 → 35 Ω`); `p. 135` Nov 10 `No. 40` (`40,000 Ω`); `pp. 207–211` Dec 6–8 Böhm thin glass & `126 / 250 / 400 grains Troy` weighted muffle carbonizing (`295 → 154 Ω`, `300 → 150 Ω`).
- **Rutgers Edison Papers — *The Platinum-Filament Lamp* & U.S. Patents `214,636`, `219,628`, `227,229`, `223,898`:** Thermal regulator shunt, oxide/metal refractory burners, Geissler roughing + Sprengel falling-drop mercury pumps, and degassing occluded gases.
- **Rutgers Edison Papers & Smithsonian NMAH (`nmah_1287625`, `nmah_996375`, `nmah_705033`, `nmah_712271`):** `"Long-Waisted Mary Ann"` low-resistance bipolar dynamo, parallel system distribution, 1879 friction-type keyed wooden socket with neck contact plates, and c. 1881 screw base.
