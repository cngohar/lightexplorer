# Tungsten 1904 (Újpest) Improvement Proposals

**Implementation status** · Audit & proposal backlog (not yet implemented). Modeled on [`EDISON-1879-IMPROVEMENTS.md`](../1879-menlo-park/EDISON-1879-IMPROVEMENTS.md) and anchored to [`TUNGSTEN-1904-RESEARCH.md`](./TUNGSTEN-1904-RESEARCH.md).

**Planned UX entry point:** Open **Campaign** from the Újpest HUD (`EdisonFactory.tsx`). The campaign follows five chapters in historical order, with a **Sandbox / Unlock all** switch and an opt-in **1904 Fragile Bench** (rage-bait) mode. Chapter unlocks, process screening runs, and sintering records save locally in `localStorage`.

**Scope:** 1904 Just & Hanaman Tungsten era (`view === 'tungsten'`, `EdisonFactory.tsx`, `TungstenWorkshop`, `JustHanamanLamp`, `TungstenBenchControls`, `TungstenModeBar`, `TungstenDialogs`, `tungsten-era.ts`, `tungsten-tour.ts`, `tungsten-campus.ts`, `campus-scenarios.ts`, and supporting store/physics/record modules).

**Historical Guardrails (from `TUNGSTEN-1904-RESEARCH.md` & `src/data/tungsten-era.ts`):**
- Keep the 1904 company name **Egyesült Villamossági Rt.** (never call the 1904 works "Tungsram"; the `TUNGSRAM` mark dates to 1909 and usage to 1912).
- Keep the **Dec 1904** Hungarian Patent No. 34,541 (vapor deposition onto carbon), **July 1905 / 1912** U.S. Patent 1,018,502A (powder-and-binder paste), **1909** József Pintér factory paste method, and **1910–1912** Coolidge drawn ductile tungsten strictly separated by date.
- Preserve conflicting performance figures separately with attribution (**7.85 lm/W · 800 h** in *The History of Tungsram* vs. **7.5 lm/W · 600 h** in the Tungsram brand history) and label all live bench electrical/burn values as `SIMULATED`.

---

## 1. Connect Guided Shift Completion, Vacuum/Power Transitions & Achievements

### Current State
- **Missing `shift-1904` completion sync and achievement:** In `src/components/light-explorer/scene/edison/EdisonFactory.tsx` (lines 64–71), `onCompleted` unlocks `shift-1936`, `shift-1938`, and `shift-1959`, but nothing is awarded for `era === 'tungsten'`. `src/lib/achievements.ts` (lines 75–103) defines `brittle`, `sinter-won`, `drawn-wire`, and `tour-1904`, with no shift-completion achievement. Finishing the 18-step guided shift in `src/components/light-explorer/scene/edison/campus-scenarios.ts` (lines 81–183) also does not sync `sealed` / `vacuumLevel` to the store or invite the visitor to inspect the finished lamp on `Photometry bench` (`bench === 0`).
- **One-way Vacuum ↔ Power navigation:** In `src/components/light-explorer/ui/tungsten/TungstenVacuumPanel.tsx` (lines 118–122), sealing the tip shows a static lock banner without a direct **"Test lamp"** button to jump to `bench === 0` with `activeTool = 'power'`. Conversely, `src/components/light-explorer/ui/tungsten/TungstenPowerPanel.tsx` (lines 314–319) shows a text tip (`"Tip: evacuate the bulb (Vacuum tool)..."`) without a one-click **"Open Vacuum bench"** action.

### Proposed Improvement
1. **Add `shift-1904` achievement & bench sync:** In `EdisonFactory.tsx` `onCompleted` and `src/lib/achievements.ts`, award a new `shift-1904` achievement (`"Four arches in series"`), call `sealTip()` / sync vacuum state when the shift ends, and offer a direct button to open `Photometry bench` (`bench === 0`).
2. **Direct Vacuum ↔ Power hops:** Add a **"Test lamp"** button in `TungstenVacuumPanel.tsx` once `sealed === true` (navigating to `bench === 0`, `activeTool = 'power'`), and a one-click **"Go to Vacuum bench"** button inside `TungstenPowerPanel.tsx`'s un-evacuated tip / failure banner (`onBench(4, () => setActiveTool('vacuum'))`).

---

## 2. Make the 1904 Vapor Deposition Bench Interactive (1904 Patent vs. 1905–1909 Paste)

### Current State
- `src/data/tungsten-era.ts` (lines 471–472) and `TUNGSTEN-1904-RESEARCH.md` (§4) emphasize that the **1904** Hungarian Patent No. 34,541 process deposited tungsten from tungsten oxychloride vapor + hydrogen onto a heated carbon filament, whereas the playable guided shift uses the **later** powder-and-binder paste route (1905 U.S. filing / 1909 Pintér method).
- On `bench === 5` (`1904 patent bench`), `DepositionBench` in `src/components/light-explorer/scene/tungsten/Workshop.tsx` (lines 19–42) and `src/components/light-explorer/ui/tungsten/DepositionCard.tsx` (lines 7–28) only cycle 3 passive stages (`DEPOSITION_STAGES` in `src/data/tungsten-tour.ts`, lines 3–7) with a single `"Next"` button—there is no current/heat step, vapor admission, or visual comparison with the paste route.
- `TungstenModeBar.tsx` (line 65) labels the guided build button `Paste process` and `EdisonFactory.tsx` (line 259) labels the job button `Build a paste-filament lamp`, leaving the actual 1904 patent bench secondary.

### Proposed Improvement
- Upgrade `DepositionBench` and `DepositionCard.tsx` into an interactive 1904 experiment:
  1. Heat the carbon core filament with current inside the glass reaction chamber.
  2. Admit simulated tungsten oxychloride vapor + hydrogen (`WO₂Cl₂ / WCl₆ + H₂`).
  3. Observe tungsten plating onto the hot carbon while the carbon core is consumed, leaving a brittle deposited tungsten arch.
- Keep `Hungarian Patent 34,541 · Apparatus reconstruction (SIMULATED)` clearly labeled so it never implies exact factory chamber geometry.

---

## 3. Photometry Logbook & Specimen Comparison (`3 / 4 / 5`-Arch & Competitor Context)

### Current State
- `WhyTungstenCompare` in `src/components/light-explorer/ui/tungsten/TungstenPowerPanel.tsx` (lines 94–149) only compares `Carbon (1879)` vs. `Early tungsten` at the active slider voltage.
- `PhotometryDisplay` (`Workshop.tsx`, lines 58–69) already renders `ArchStudy` models for `"3 · Dr. Just illustration"` and `"5 · GE, c. 1908"` beside an `"Illustrative comparison photometer"`, but the entire bench display is static, non-clickable geometry.
- The 1936, 1938, and 1959 eras include explicit record-and-compare photometry tools (`IncandescentBench.tsx`, `FluorescentBench.tsx`, `HalogenBench.tsx`), whereas 1904 has no way to pin readings across specimens or inspect how the 3-, 4-, and 5-arch designs relate to Kuzel/Kutzel paste (`nmah_751121`) and later drawn wire (`nmah_704238`).

### Proposed Improvement
- Add a compact **"Photometry Logbook"** drawer/table in `TungstenPowerPanel.tsx` (or toggled from `PhotometryDisplay`) allowing visitors to pin `SIMULATED` readings (V, I, R, W, K, relative brightness/watt) at matching voltage for:
  - `1879 Carbon baseline`
  - `1904–1908 Non-ductile tungsten` (keeping the archival **7.85 lm/W · 800 h** vs. **7.5 lm/W · 600 h** conflict surfaced in a separate historical note)
  - `1910–1912 Drawn wire preview` (clearly labeled post-1904)
- Make `PhotometryDisplay` and both `ArchStudy` models clickable to open specimen comparison cards citing `Dr. JUST WOLFRAM` (3 arches), Smithsonian `1997.0388.55` (4 arches, porcelain-dome insulator), and Smithsonian `1992.0342.16` (5 arches, GE c. 1908, glass insulator, Siemens-type press seal).

---

## 4. Persistent Text Guide, Era-Aware Experiment Report, Presets & Formatting Fixes

1. **Expose `Read history / Text guide` in `EraHud.tsx` (`§13` / `REVIEW-FINDINGS.md` #1 parity):**  
   `src/components/light-explorer/ui/Hud.tsx` (lines 351–353) provides a persistent `Read history / Text guide` button for 1879 (`onReadHistory`), whereas `src/components/light-explorer/ui/EraHud.tsx` (lines 177–185) omits it and `src/components/light-explorer/LightExplorerApp.tsx` (line 285) does not pass `onOpenTextGuide` to `CampusGame`. Wiring `onOpenTextGuide` into `CampusGame` and `EraHud.tsx` brings 1904 (and 1913–1959) up to the same keyboard/screen-reader accessibility standard.
2. **Extend `experiment-report.ts` to 1904 (`§5.4` parity):**  
   `src/lib/experiment-report.ts` (lines 11–55) hardcodes Menlo Park 1879 fields (`st.filamentMaterial`, `st.menloSpecimen`, `113 Ω → ≈140 Ω`). Extending `buildExperimentReport()` when `st.view === 'tungsten'` (reporting `TUNGSTEN_1904_SPEC`, vacuum/seal status, `filamentLife`, live simulated V/I/R/W/K, and the attributed 7.85 vs. 7.5 lm/W historical caveat) and adding **Copy report / Download .txt** to `TungstenNotebookDialog` (`src/components/light-explorer/ui/tungsten/TungstenDialogs.tsx`, lines 235–354) enables exporting 1904 bench findings.
3. **Fix `1 m 60 s` rounding bug in `timed-records.ts` (`REVIEW-FINDINGS.md` #3):**  
   `src/lib/timed-records.ts` (lines 58–64) rounds seconds after dividing by 60 (`const m = Math.floor(seconds / 60); const s = Math.round(seconds - m * 60)`), so `SinterGameCard.tsx` can display `1 m 60 s` for `119.9 s` (or `60.0 s` near `59.96 s`). Rounding total whole seconds first (`const total = Math.round(seconds)`) when `seconds >= 59.95` and adding boundary tests in `src/lib/explorer-physics.test.ts` fixes the impossible display.
4. **Add nominal & overload presets on the 1904 Test Bench:**  
   `TungstenPowerPanel.tsx` (lines 225–243) only provides a continuous `0..MAX_VOLTAGE` slider. Adding quick presets (`110 V nominal` and `Overload test`) matching 1879's `PowerPanel.tsx` makes demonstrating cold-start current surge (`14 Ω → 195 Ω`) and brittle overload fracture effortless.

---

## 5. Clickable Storytelling Props Across All Three Újpest Rooms

### Current State
- Only 5 elements in `src/components/light-explorer/scene/tungsten/` respond to pointer events: `TwPart` (`lamp/shared.tsx` line 262), `DuctileCorner` (`workshop/DuctileCorner.tsx` line 502), `TestSwitch` (`workshop/TestBench.tsx` line 55), `OsramSign` (`workshop/OsramSign.tsx` line 182), and `BrittleSample` (`BrittleSample.tsx` line 195).
- Period equipment across the three rooms—`PowderJar` (`WOLFRAM POR`), `BinderStation`, `MortarPestle`, `Balance`, `DiePress` (`workshop/PrepBench.tsx`), `Furnace` & `FurnaceScrap` (`workshop/FurnaceStation.tsx`), `VacuumStation` (`workshop/VacuumStation.tsx`), `SourceBox` (`AKKUMULÁTOR 110 VÓLT`), `TestMeter`, `TestNotebook` (`workshop/TestBench.tsx`), and `SpareLamps` / `TimingWatch` (`workshop/Atmosphere.tsx`)—are purely non-clickable geometry.

### Proposed Improvement
- Add a compact `TungstenPropCard` + `TUNGSTEN_PROP_NOTES` (mirroring `MenloPropCard.tsx` and `PROP_NOTES` in `menlo-evidence.ts`) tagged with `EvidenceKind` (`documented`, `strongly-inferred`, `visual-reconstruction`) and source links.
- Surface authentic historical notes directly on the 3D props (e.g., `US1018502A`'s tungstic acid + cellulose + zinc chloride binder example on `PowderJar`/`BinderStation`, the 1901 23,000-Korona vacuum department record and reconstruction disclaimer on `VacuumStation`, the 1906 trial lines / 1909 Pintér paste note on `Furnace`, and Just & Hanaman's Vienna → Budapest timeline on `TestNotebook`).

---

## 6. Pinned 3D Hotspot Annotations & Tour-Synchronized Highlights

### Current State
- `src/components/light-explorer/scene/tungsten/lamp/shared.tsx` (lines 25–28) already exposes `TW_LOCAL_CENTERS` for all 8 `TungstenComponentId`s (`tw-glass-envelope`, `tw-glass-tip`, `tw-glass-stem`, `tw-tungsten-filament`, `tw-filament-supports`, `tw-lead-in-wires`, `tw-contacts`, `tw-base`).
- Unlike `src/components/light-explorer/scene/lamp/EdisonLamp.tsx` (lines 167–269) and `src/data/edison-tour.ts` (lines 26–61), `JustHanamanLamp.tsx` renders no toggleable `Html` hotspot pins, and `TOUR_STOPS` (`src/data/tungsten-tour.ts`, lines 9–52) has no `highlightPart` / `focusPart` metadata to spotlight components during the 7-stop tour.

### Proposed Improvement
- Add a **"Hotspot pins"** toggle on `Photometry bench` (`bench === 0`, especially in `Assembly` / `Disassemble`) using `TW_LOCAL_CENTERS` and `@react-three/drei`'s `Html` pins.
- Extend `TOUR_STOPS` in `src/data/tungsten-tour.ts` with optional `highlightPart?: TungstenComponentId` / `focusPart?: TungstenComponentId` so stops 5–7 (`Keeping air out`, `Comparing early lamps`, `The drawn-wire transition`) visually highlight `tw-glass-tip`, `tw-tungsten-filament`, and `tw-filament-supports` in 3D.

---

## 7. "1904–1908 Brittle Multi-Arch vs. 1910–1912 Drawn-Wire Mazda B" Visual Comparison Toggle

### Current State
- `DuctileCorner` / `DuctileCornerCard.tsx` sits on `bench === 2` (`1910–1912 comparison`), physically separated from `JustHanamanLamp` on `bench === 0`. While inspecting `tw-tungsten-filament` or `tw-filament-supports` at the Photometry bench, visitors cannot toggle a side-by-side silhouette comparison (parallel to `1879`'s §9 `1879 Neck Contacts vs. 1881 Screw Base` toggle in `LampBaseComparison.tsx`).

### Proposed Improvement
- When inspecting `tw-tungsten-filament` or `tw-filament-supports` on `bench === 0`, offer an optional **"Post-1904 preview (c. 1911 Mazda B)"** toggle that displays a translucent/ghosted single-wire drawn filament with 6 upper / 5 lower copper hooks (`EM.318637` / `nmah_704238`) next to the 4-arch sintered Just lamp (`1997.0388.55`), clearly tagged as a later milestone (`1910–1912`).

---

## 8. Primary Sources, Multi-Chapter Campaign, "1904 Fragile Bench" & Easter Eggs

### Current State
- `src/components/light-explorer/scene/edison/campus-scenarios.ts` (lines 81–183) defines only a single fixed 18-step paste-forming shift (`modern('tungsten')`) via `useCampusJob`.
- Visitors can jump straight to `Sinter game` (`bench === 3`) or `1910–1912 comparison` (`bench === 2`) from `TungstenModeBar.tsx` on first entry without first experiencing why carbon failed to reach higher efficacy, why vapor deposition came before commercial paste lines, or why non-ductile tungsten demanded 4-arch series mounts.
- Only one Easter egg exists (`osram-cheers` on `OsramSign` / `"osram"` typing), and there is no opt-in unforgiving/rage-bait difficulty toggle (unlike 1879's `menloProgress.unforgiving`).

### Proposed Improvement (Parallel to 1879 §§14–17)

#### A. Primary Source Confirmations (Verified in `TUNGSTEN-1904-RESEARCH.md` & `src/data/sources.ts`)
- **Hungarian Patent No. 34,541 (`lamptech-tungsram-history`):** Cover dated **13 December 1904**, priority stated as **7 October 1904** (application date unresolved across sources). Describes heating a carbon filament in tungsten oxychloride vapor and hydrogen so tungsten deposits while the carbon core is consumed.
- **U.S. Patent 1,018,502A (`patent-us1018502a`):** Filed **6 July 1905**, granted **27 February 1912**. Describes pressure-forming tungsten/tungsten-compound paste with an organic binder (e.g., `2–10 g` tungstic acid, `10 g` cellulose, `260 g` zinc chloride) and carbonizing without air. Does **not** verify a hydraulic press, diamond die, or `0.02–0.04 mm` die aperture.
- **Újpest Works Chronology (`ujpest-works-1900`, `ujpest-tramway`, `tungsram-brand-history`):** Egyesült Villamossági Rt. (1896) bought `13,500 négyszögöl` (~4.85 ha) on 28 Jan 1900; opened in 1901 (`23,000 Koronas` vacuum device, `60,000 K` boiler, `74,000 K` gasworks) with a `380 m` tramway spur by 1902. Renamed Egyesült Izzólámpa és Villamossági Rt. in 1906 (4 trial tungsten lines in Nov 1906); József Pintér's paste method and `TUNGSRAM` mark date to **1909** (trademark used from **1912**).
- **Museum & Archival Specimens:**
  - `nmah_751122` (c. 1908 Just sintered lamp): 4 arches in series, 4 upper and 6 lower supports, porcelain-dome insulator.
  - `nmah_1248859` / `1992.0342.16` (c. 1908 GE licensed paste lamp): 5 single-arch filaments, 5 upper and 8 lower hooks, glass insulator, Siemens-type press seal, cotton insulator.
  - `Dr. JUST WOLFRAM` (*History of Tungsram*): 3-arch illustration.
  - `nmah_751121` (c. 1906 Vienna): Kuzel (also cataloged Kutzel) sintered tungsten-and-water paste / colloid approach.
  - `nmah_704238` / `EM.318637` (c. 1911 Mazda B): drawn ductile tungsten, 6 upper and 5 lower heavy-copper hooks, Needham's getter.
- **Conflicting Early Performance Reports:** `7.85 lm/W` and `800 hours` (*History of Tungsram*, 1990) vs. `7.5 lm/W` and `600 hours` (*Tungsram brand history*); `1 W/candlepower` contemporary advertising claim kept separate.

#### B. Tier 1 — Two-Tier Újpest Mission Mode (`TUNGSTEN_MISSIONS`)
- **Guided Tutorial (Ch. 1) + Open Historical Chapters (Ch. 2–5)** with a **"Show next step hint"** toggle (`useCampusJob` `open: chapterId > 1`), **"Why it failed"** post-mortem cards, and a **"Sandbox / Unlock all"** switch:

| Chapter | Primary Anchor | Parts & Conditions | Bench / Narrative Outcome (`SIMULATED` timing) |
| :--- | :--- | :--- | :--- |
| **Ch. 1 · Carbon Baseline** *(Guided Tutorial)* | **1900–1901 Újpest Works** (`ujpest-works-1900`) | Inspect & power a pre-1904 carbon lamp at 110 V on `Photometry bench` | High power draw, warmer ~2100 K glow, rapid blackening when pushed — establishing *why* engineers pursued tungsten's ~3,400 °C melting point |
| **Ch. 2 · Vapor Deposition** | **Hungarian Patent No. 34,541** (priority 7 Oct 1904; cover 13 Dec 1904) | Carbon template + `WO₂Cl₂ / WCl₆` + `H₂` chamber on `bench === 5` | Carbon core heats and is consumed as tungsten deposits; leaves a brittle hollow tungsten arch |
| **Ch. 3 · Powder, Binder & Sinter** | **US 1,018,502A** (filed 6 Jul 1905; granted 1912) & **1909 Pintér method** | Tungsten powder + organic binder → die press → bake out binder → sinter (`SinterGameCard` or furnace step) | Skipping or rushing bake-out leaves trapped binder gas and blisters/fractures the green arch; steady bake + sinter yields coherent non-ductile arches |
| **Ch. 4 · Four-Arch Lamp & Vacuum Seal** | **Smithsonian `1997.0388.55`** (c. 1908) & `1992.0342.16` | Mount 4 sintered arches across 4-upper / 6-lower support cage → seal envelope → pump & fuse exhaust tip → test at 110 V | Unlocks `shift-1904`, illuminates the brighter/whiter 4-arch lamp at lower wattage than carbon |
| **Ch. 5 · Drawn-Wire Transition** *(Locked preview)* | **Coolidge ~1909–1910 & Mazda B `EM.318637`** (c. 1911; Újpest license 1912) | Swage sintered bar while hot → draw through dies → single-wire mount (`DuctileCorner`) | Unlocks after Ch. 4 (or via **Sandbox**); contrasts 1 continuous ductile wire against 1904's 4-arch series assembly |

- *(Optional side-note / comparison study: **Kuzel/Kutzel colloidal tungsten paste**, `nmah_751121` c. 1906 Vienna, and **Kremenezky Metallum**, Jan 1909 Váci út 74.)*

#### C. Tier 2 — Candidate & Process Screening Logbook (Mirroring 1879 `FilamentTrialsCard`)
- Extend `sinter-records.ts` / `TungstenPowerPanel.tsx` into a persistent `localStorage` **Process & Specimen Logbook** tracking `{ bestLifeHours, bestRelativeLpw, burnedOut, failureReason }` across period candidates (`1879/1900 Carbon`, `1904 Vapor-Deposited W`, `1905/1909 Sintered Paste W`, `c. 1906 Kuzel/Kutzel Colloid`, `Osmium / Tantalum comparison`, and locked `1910–1912 Coolidge Drawn W`), with optional multi-step screening milestones (*"Compare carbon vs. 3 non-ductile tungsten variants"*, *"Test 1904 vapor deposition and sintered paste side-by-side"*).

#### D. Opt-In "1904 Fragile Bench" Mode (Rage-Bait Difficulty Toggle)
- **Brittle arch handling shock:** Rushing `mount` or `testHolder` placement without letting fragile sintered arches settle fractures an arch (mirroring `MenloParkCampus.tsx`'s `glassHandledAt` timing guard and triggering a `"Why it failed"` post-mortem card).
- **Incomplete binder bake-out penalty:** Moving `greenArches` straight to high-heat sintering without completing bake-out causes outgassing failure / shortened `filamentLife` (and in `SinterGameCard`, overshooting the sintering band cracks the pastille rod and resets progress).
- **Unsealed vacuum leak at rest:** Mirror `SimulationRunner.tsx` lines 213–220 for `st.view === 'tungsten'` when Fragile Bench is enabled—leaving the bulb unsealed after pumping slowly bleeds vacuum back toward atmospheric pressure after 5 seconds at rest.
- **Unforgiving overload fracture:** Running above nominal `110 V` with incomplete evacuation triggers faster brittle fracture along Arch 2 (`JustHanamanLamp` fracture FX) with a direct link to the vacuum/overload explanation.

#### E. Historically Grounded Easter Eggs (Expanding `osram-cheers`)
- Keep the existing `osram` keyboard/sign-click spell (`LightExplorerApp.tsx` lines 177–196, `OsramSign.tsx`, `osram-cheers` achievement).
- **Kuzel / Kutzel jar (`PowderJar` `WOLFRAM POR`):** Clicking 3× (or typing `"kuzel"`) unlocks a note on the Smithsonian catalog spelling variation (`nmah_751121` Kuzel vs. Kutzel) and colloidal arc-paste route.
- **Spare Lamps & Arch Counter (`SpareLamps`):** Clicking cycles specimen notes comparing the **3-arch `Dr. JUST WOLFRAM` illustration**, **4-arch `1997.0388.55`**, and **5-arch `1992.0342.16`** (plus the **7.85 lm/W · 800 h** vs. **7.5 lm/W · 600 h** archival discrepancy).
- **Night-mode photometer flare (`TimingWatch`):** Clicking in night mode briefly toggles a photometer reference comparison between 1879 carbon and 1904 tungsten.
- **Director's Villa / Váci út note (`TestNotebook`):** Clicking in `Photometry hall` surfaces the `1900` Exler/Vidor permit note and Kremenezky's `1909` Váci út 74 Metallum neighbor context.

---

## 9. Web-Research-Backed Improvements (Patents, Metallurgy & 3D Museum UX)

### A. Steam + Hydrogen Decarburization ("Water-Gas" Carbon Removal) & Flashing (`US 1,018,502A`)
- **Patent basis:** `US 1,018,502A` describes mixing tungsten compounds (tungstic acid, tungsten oxide, or sulfide) with an organic binder (cellulose in zinc chloride or collodion), squirting threads, carbonizing without air, and then **decarburizing** by electrically heating the composite filament in an atmosphere of **steam and hydrogen** so carbon oxidizes into CO (analogous to the water-gas reaction), leaving pure tungsten. The patent also outlines optional equalization/flashing in volatile tungsten vapor + hydrogen to reinforce thin spots.
- **Current code:** `campus-scenarios.ts` (lines 99–101) and `src/data/tungsten-era.ts` (lines 296–310) jump directly from `bake` ("Thermal treatment — baking out the binder") to `sinter`, omitting the steam/hydrogen decarburization chemistry that actually removed residual carbon.
- **Proposed improvement:** Add a **"Decarburize (Steam + H₂)"** stage in Ch. 3 and on `FurnaceStation` / `DepositionBench` (clearly labeled `SIMULATED` timing), demonstrating that skipping decarburization leaves carbon-contaminated arches that overheat unevenly and blacken early.

### B. Interactive Inverse-Square Photometer & Heterochromatic Color-Match (`PhotometryDisplay`)
- **Historical basis:** Between 1900 and 1910, lamp works rated candlepower on a photometer bench using visual equal-brightness instruments (Bunsen grease-spot or Lummer–Brodhun cube photometers) governed by the **inverse-square law** ($I_1 / d_1^2 = I_2 / d_2^2$). A major practical hurdle with early tungsten lamps was **heterochromatic photometry**: matching a whiter high-temperature tungsten lamp against a yellow-orange carbon standard.
- **Current code:** `PhotometryDisplay` (`Workshop.tsx`, lines 58–69) renders a static 1.34 m track with a fixed carriage block (`[0, 1.14, 0]`) labeled `"Illustrative comparison photometer"`. (`TUNGSTEN-1904-RESEARCH.md` §4 notes the exact Újpest photometer model is unverified.)
- **Proposed improvement:** Make the carriage on `PhotometryDisplay` interactive (explicitly labeled **`Illustrative period photometer — reconstruction (SIMULATED)`**) with a compact split-field visual comparator between a **Carbon standard** and the **Early Tungsten test lamp**, letting players balance perceived brightness along the track and see how color difference complicates visual candlepower matching.

### C. Cold-Shock Brittleness vs. Warm Pre-Heat & Recrystallization "Offsetting"
- **Metallurgical basis:** Unworked sintered tungsten has an equiaxed grain structure that is **most brittle when cold** (room temperature) and fractures under mechanical shock, whereas warming softens it slightly against vibration. Under prolonged high-temperature DC operation, sintered or un-doped tungsten also recrystallizes into full-width segments ("bamboo structure") that can slip laterally (**"offsetting"**), abruptly thinning the cross-section and triggering localized Joule-heating burnout; unsupported spans also sag without later doping (explaining the elaborate 4-upper / 6-lower support cage in `nmah_751122`).
- **Current code:** `JustHanamanLamp` (`lamp/Filament.tsx`, lines 64–71) models one fixed Arch 2 fracture on overload/poor vacuum, and `BrittleSample` snaps on click, without distinguishing cold-shock vulnerability or lateral offsetting.
- **Proposed improvement:** In **1904 Fragile Bench** mode, add (1) **cold-shock risk** when snapping full `110 V` or jarring the bench cold vs. ramping up smoothly, and (2) an inspectable **recrystallization / offsetting hot-spot warning** during sustained high-heat runs, tying metallurgy directly to why `nmah_751122` needed 10 support points.

### D. 3D Museum UX Upgrades (Smithsonian Voyager / PhET Guided-Inquiry Patterns)
- **External pattern:** WebGL museum/lab frameworks such as **Smithsonian Voyager** (`Voyager Story`) and **PhET Interactive Simulations** combine **progressive-disclosure 3D annotations** (pinned coordinates + layered evidence), **camera-choreographed formative checkpoints** during guided tours, and **side-by-side comparative overlays**.
- **Proposed improvement:** Embed short optional "Check your observation" prompts in `TOUR_STOPS` / `DepositionCard` (e.g., *"Why are there 4 arches in series instead of 1 long loop?"*) and pair them with the toggleable `Html` pins (§6) and `c. 1911 Mazda B` overlay (§7).

---

## 10. Code Touchpoints for Implementing Sections 1–9

| File | Responsibility |
| :--- | :--- |
| `src/data/tungsten-era.ts` | Add competitor/specimen comparison entries (3/4/5-arch, Kuzel/Kutzel, Osmium/Tantalum, 1910–1912 preview), `decarburize` build step metadata, and `SIMULATED` vs. archival label helpers |
| `src/data/tungsten-tour.ts` | Add `highlightPart` / `focusPart` and optional observation prompts to `TOUR_STOPS`, plus interactive steps/text for `DEPOSITION_STAGES` |
| `src/lib/tungsten-progress.ts` *(new)* & `src/lib/store/` | Persist `{ completed, sandbox, unforgiving, specimens }` (`localStorage`, mirroring `menlo-progress.ts`) and expose `tungstenProgress` actions in store |
| `src/components/light-explorer/scene/tungsten/tungsten-campaign.ts` & `TungstenCampaign.tsx` *(new)* | Define `TUNGSTEN_MISSIONS` (Ch. 1–5) + Campaign modal (`Sandbox / Unlock all`, `1904 Fragile Bench`, `"Why it failed"` HUD) mirroring `menlo-campaign.ts` & `MenloCampaign.tsx` |
| `src/components/light-explorer/scene/tungsten/tungsten-evidence.ts` & `TungstenPropCard.tsx` *(new)* | Prop inspection notes (`EvidenceKind` + source links) for `PowderJar`, `BinderStation`, `DiePress`, `Furnace`, `VacuumStation`, `SourceBox`, `TestMeter`, `TestNotebook`, `SpareLamps`, `PhotometryDisplay` |
| `src/components/light-explorer/scene/edison/EdisonFactory.tsx` | Wire `shift-1904`, `onOpenTextGuide` to `EraHud`, `TungstenPropCard`, `TungstenCampaign`, Fragile Bench cold-shock/handling checks, and Easter-egg listeners |
| `src/components/light-explorer/scene/edison/campus-scenarios.ts` | Split `modern('tungsten')` into `TUNGSTEN_MISSIONS` chapters (Ch. 1–5, adding `decarburize`) while preserving `CAMPUS_SCENARIOS.tungsten` fallback |
| `src/components/light-explorer/scene/tungsten/Workshop.tsx`, `PrepBench.tsx`, `FurnaceStation.tsx`, `VacuumStation.tsx`, `TestBench.tsx`, `Atmosphere.tsx` | Make `DepositionBench`, interactive `PhotometryDisplay` carriage, `ArchStudy`, and key bench props clickable with hover cursor feedback and Easter-egg triggers |
| `src/components/light-explorer/scene/tungsten/JustHanamanLamp.tsx` & `lamp/shared.tsx` | Add toggleable `Html` 3D hotspot pins using `TW_LOCAL_CENTERS`, offsetting hot-spot cue, and post-1904 (`c. 1911 Mazda B`) comparison silhouette |
| `src/components/light-explorer/scene/SimulationRunner.tsx` | Add `st.view === 'tungsten'` Fragile Bench vacuum-decay at rest, cold-shock surge penalty, and deposition/decarburize failure timing |
| `src/components/light-explorer/ui/tungsten/TungstenPowerPanel.tsx`, `TungstenVacuumPanel.tsx`, `DepositionCard.tsx`, `TungstenDialogs.tsx`, `SinterGameCard.tsx` | Add Vacuum ↔ Power bench hops, Photometry & Process Logbook, interactive Photometer comparator card, `110 V` / `Overload` presets, interactive deposition controls, Fragile Sinter penalty, and Copy/Download report buttons |
| `src/components/light-explorer/ui/EraHud.tsx` & `src/lib/experiment-report.ts` | Add `Read history / Text guide` trigger in `EraHud` and `view === 'tungsten'` formatting in `buildExperimentReport()` |
| `src/lib/achievements.ts`, `src/lib/timed-records.ts`, `src/lib/explorer-physics.test.ts` | Add `shift-1904`, fix `formatElapsedTime()` minute rollover (`1 m 60 s`), and add unit tests for `timed-records`, `tungsten-progress`, and `tungsten` report export |
