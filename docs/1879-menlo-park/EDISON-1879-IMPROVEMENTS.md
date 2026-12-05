# Edison 1879 (Menlo Park) Improvement Proposals

**Implementation status** · Sections 1–17 are implemented. The current-state notes below describe the behavior before implementation.

Open **Campaign** from the Menlo Park HUD. The campaign follows six chapters in historical order, with a **Sandbox / Unlock all** switch and an opt-in **1879 Unforgiving Bench**. Chapter unlocks and trial records are saved locally. The optional transitional experiments are available as source notes and trial candidates.

**Scope:** Edison / Menlo Park 1879 era (`view === 'lab'`, `MenloParkCampus`, `MenloScene`, `MenloFloor`, `EdisonLamp`, `FilamentTrialsCard`, and supporting store/data/physics modules).

This document captures concrete gameplay, physics, UX, and consistency improvements identified by reviewing the current Edison 1879 implementation against the other playable eras and the repo's historical-accuracy guardrails.

---

## 1. [DONE] Connect the Vacuum & Lamp-Building Loop to the Test Bench

### Current State
- **Air has no physical effect on the 1879 lamp:** Copy in `src/components/light-explorer/ui/VacuumPanel.tsx` (lines 43–47), `src/data/edison-tour.ts` (lines 42–46), and `src/components/light-explorer/ui/MissionTracker.tsx` (lines 27–34) explains that air consumes a hot carbon filament and frames *Evacuate → Seal → Throw switch → Reach incandescence* as the golden path. However, in `src/components/light-explorer/scene/SimulationRunner.tsx` (lines 163–183), the un-evacuated stress penalty is gated strictly to `st.view === 'tungsten'` (`st.vacuumLevel < 0.6`). Powering the 1879 Test Bench with `vacuumLevel === 0` and `sealed === false` runs indefinitely at 110 V without oxidizing or failing, and sealing at the Vacuum Bench has no electrical/thermal effect at the Test Bench.
- **Completed lamp job doesn't sync to bench state or achievements:** Completing all 28 steps of `ORDERS` in `src/components/light-explorer/scene/edison/factory-work.ts` (lines 150–179)—which includes drawing the vacuum (`pumpCradle`), sealing the tip, fitting the lamp into the holder, and throwing the switch—only sets `fittedJob = true` via `onCompleted` in `src/components/light-explorer/scene/menlo/MenloParkCampus.tsx` (lines 75–78). That only renames a single `<select>` option in `src/components/light-explorer/ui/ModeBar.tsx` (line 109: `December · Your lamp`); it does not mark `sealed` / `vacuumLevel` in the store, advance `MissionTracker`, or unlock a shift-completion achievement (unlike `shift-1936`, `shift-1938`, and `shift-1959` in `src/lib/achievements.ts`, lines 134–196).

### Proposed Improvement
1. **Gentle un-evacuated oxidation feedback in `lab`:** When `st.view === 'lab'`, `st.powered`, and `(!st.sealed || st.vacuumLevel < 0.9)`, apply a moderate oxidation/stress ramp (slower than the old ~1.6 s regression noted in `SimulationRunner.tsx` lines 164–171) paired with a clear warning banner in `PowerPanel.tsx` and a one-click **"Walk to Vacuum Bench"** action (`visit('vacuum')`).
2. **Direct Vacuum → Test transition:** In `VacuumPanel.tsx` (lines 63–66), once `sealed === true`, add a **"Test lamp"** button to walk directly to `focus === 'test'` instead of requiring the user to exit to walk mode and reopen the map.
3. **Sync guided lamp-job completion:** In `MenloParkCampus.tsx` `onCompleted`, sync the store (`sealTip()`), unlock a new `shift-1879` achievement in `src/lib/achievements.ts`, and offer a direct prompt to inspect `"December · Your lamp"` at `focus === 'test'`.

---

## 2. [DONE] Make the Machine Shop Generator Interactive (System-Level Demonstration)

### Current State
- `src/data/edison-tour.ts` (lines 28–60) and `TODO-1879-historical-accuracy.md` stress that 31 December 1879 demonstrated an **electric-lighting system** (generator, overhead conductors, street poles, and ~70 lamps across buildings), not a standalone bulb.
- `src/components/light-explorer/scene/menlo/MenloScene.tsx` (lines 35–36, 87–96, 154–160) already renders the Machine Shop `Generator`, yard `POLES`, overhead `Cable` runs, and lit windows (`demo`), but `demoLight` in `src/components/light-explorer/scene/menlo/MenloFloor.tsx` (line 61) only turns on passively during tour stops 0 and 4 or when viewing the `31 Dec 1879` card in `HistoryBar`.
- Walking up to `focus === 'generator'` in the Machine Shop only shows `Walk campus` and `Display notes` in `src/components/light-explorer/scene/menlo/MenloHud.tsx` (lines 111–113).

### Proposed Improvement
- Add an interactive **Demonstration Dynamo** switch/panel when focused on `generator` so visitors can manually energize the Machine Shop generator, illuminate the campus street poles and Lab/Office windows live, optionally toggle dusk/night framing, and inspect a clearly labeled **simulated** system-load summary for the demonstration circuit.
- Keep `menlo-evidence.ts` framing intact: label the generator's exact interior placement and simulated circuit figures as interpretive/simulated while preserving the documented role of the Machine Shop generator.

---

## 3. [DONE] Per-Material Logbook & Comparison in Filament Trials

### Current State
- `src/lib/filament-trials.ts` (lines 17–26) only stores a single global `bestHours`, `bestMaterial`, `testsRun`, and `burnouts` in `localStorage`.
- In `src/components/light-explorer/ui/FilamentTrialsCard.tsx` (lines 484–505, 834–840), the 6-candidate grid (`cotton-thread`, `bamboo-splint`, `cedar-splint`, `cardboard`, `horsehair`, `platinum-wire`) gives no indication of which candidates the visitor has already tested or what burn hours each material achieved.

### Proposed Improvement
- Extend `TrialsRecord` (with backwards-compatible `localStorage` parsing in `loadTrialsRecord()`) to track per-candidate best runs (`hours`, `voltage`, `grade`, `burnedOut`).
- Show completion checkmarks/best-hour pills directly on the candidate selector and add a compact **"Lab Logbook"** comparison summary so players can compare all 6 candidates side-by-side (reinforcing why bamboo outlasted cotton thread and cardboard, and why platinum failed rapidly).
- Keep the existing `NoteBox` disclaimer visible that bake windows, brightness, and accelerated burn hours are simulated.

---

## 4. [DONE] Interactive "October 22 Cell-Bank" Preset on the Test Bench

### Current State
- `src/components/light-explorer/ui/PowerPanel.tsx` (lines 251–253) and `src/components/light-explorer/ui/Dialogs.tsx` (lines 411–416) note that Charles Batchelor's 22 October 1879 notebook recorded **18 carbon cells** (~½ candlepower, 113 Ω → ≈140 Ω) and that adding battery cells after 13½ hours caused the bulb to overheat and crack about an hour later.
- On the Test Bench itself (`PowerPanel.tsx` lines 224–249), the only presets are `110 V model ref` and `Overload · 150 V`. Meanwhile, `EXPERIMENT_BENCHES.batteryRack` in `MenloScene.tsx` (line 202) is purely static geometry.

### Proposed Improvement
- When `menloSpecimen === 'october'`, offer a simulated **"18-cell baseline"** and **"Add cells (13½ h)"** step-up preset in `PowerPanel.tsx` (explicitly labeled `SIMULATED` since the notebook does not state an exact mains voltage) so visitors can replay the October 22 narrative arc directly on the Test Bench.
- Optionally make the upstairs `batteryRack` inspectable with a short historical note linking it to the 1876/1879 eyewitness records (`menlo-evidence.ts` line 29).

---

## 5. [DONE] 3D Inspection, Specimen Picker, and Persistence Fixes

1. **Allow orbiting during Test Bench lamp inspection:**\
   In `src/components/light-explorer/scene/menlo/MenloFloor.tsx` (line 177), `<OrbitControls>` is mounted only when `photo` is true. During normal `focus === 'test'` inspection (`Assembly`, `Cutaway`, `Disassemble`, `X-Ray`), visitors cannot drag-orbit around the rear of the neck contact plates, copper leads, or filament without entering Photo mode—unlike `FactoryFloor.tsx` (line 293). Mounting constrained `OrbitControls` when `focus === 'test' && !buildActive && tour < 0` (with `R` resetting to `menloFrame`) brings 1879 inspection up to parity with the later eras.
2. **Make `Bristol board` selectable at the Filament Bench and preserve saved choice:**\
   - `PowerPanel.tsx` (line 105) iterates over `FILAMENT_MATERIALS` (4 items) and omits `BRISTOL_BOARD` from `src/data/filament-materials.ts` (lines 45–160), while `ModeBar.tsx` (lines 104–111) is only mounted when `focus === 'test'` (`MenloParkCampus.tsx` line 171). At `focus === 'filament'`, switching to any material in `PowerPanel` leaves no way to re-select Bristol board there.
   - `src/lib/store/slices/shell.ts` (line 118) hardcodes `'bristol-board'` on `enterEra('edison-1879')`, discarding the persisted `le-filament` choice restored by `src/lib/store/boot.ts` (also logged in `REVIEW-FINDINGS.md`, item 2).
3. **Quick-hop navigation between upstairs benches:**\
   In `src/components/light-explorer/scene/menlo/MenloHud.tsx` (lines 102–122), `StationActions` returns `null` when `focus === 'test'` and provides only a single station button for `vacuum` and `filament`. Adding compact quick-hop buttons between the upstairs benches (`Test Bench`, `Vacuum Bench`, `Filament Bench`) avoids unnecessary walk/map round-trips during experiments.
4. **Fix heat percentage formula drift in experiment report:**\
   `src/components/light-explorer/ui/PowerPanel.tsx` (line 297) normalizes heat as `Math.round(Math.min(100, (uiHeat / 1.45) * 100))` (noting the old `* 69` constant disagreed above ~96% heat), whereas `src/lib/experiment-report.ts` (line 19) still uses `Math.round(Math.min(liveSim.heat, 1.45) * 69)`. Aligning `experiment-report.ts` ensures exported reports match the live meter.

---

## Proposed New Features

### 6. [DONE] "Subdivision of Light" — Series vs. Parallel Branch Demo

#### Concept
One of Edison's decisive 1879 insights—why high-resistance carbon (`113–140 Ω`) mattered over low-resistance metals (`24–30 Ω` platinum in `src/data/filament-materials.ts`, lines 111–112)—was running lamps in **parallel** rather than in series, allowing individual lamps to switch independently without darkening an entire circuit.

#### Proposed Implementation
- Add a small **Series vs. Parallel** 3–4 lamp branch mini-demo (either on the Machine Shop `Generator` view or an auxiliary board in `upperLab`).
- Toggling one lamp open/out in **series** extinguishes the whole branch; toggling one in **parallel** leaves the remaining lamps lit and updates branch currents (`I_total = I_1 + I_2 + …`) using clearly labeled `SIMULATED` circuit values.

---

### 7. [DONE] Specimen Photometry & Comparison Card (1879 Bench Parity with 1936–1959)

#### Concept
The 1936, 1938, and 1959 eras include side-by-side photometry/comparison workflows (`photometry-1936`, `photometry-1938`, `comparison-1959` in `src/lib/achievements.ts`, lines 141–189), whereas Edison 1879 shows only one active readout at a time in `src/components/light-explorer/ui/PowerPanel.tsx` (lines 265–286).

#### Proposed Implementation
- Add a **"Record & Compare"** drawer/table on the Test Bench so visitors can pin readings for `October · Cotton thread`, `December · Bristol board`, `Platinum`, `Bamboo`, and `Tungsten` side-by-side at matching voltage.
- Compare cold→hot resistance swing, current surge, wattage, and simulated blackbody color temperature (`kelvinAt`) in one table, keeping notebook measurements (`113 Ω → ≈140 Ω`) distinct from `SIMULATED` values.

---

### 8. [DONE] Clickable Instrument & Storytelling Prop Cards

#### Concept
On the Test Bench (`LampBench` in `src/components/light-explorer/scene/Laboratory.tsx`, lines 20–21), only `NotebookProp` opens a dialog when clicked (`src/components/light-explorer/scene/BenchDressing.tsx`, lines 138–143). Props such as `Galvanometer`, `BatteryBox`, `SpentLamp`, and `PocketWatch`—plus campus exhibits like the Carbon Shed soot-collection jars in `src/components/light-explorer/scene/menlo/MenloScene.tsx` (lines 113–115)—carry rich historical context that is currently non-clickable or tucked inside the `Campus records` modal.

#### Proposed Implementation
- Make those 3D bench props and key shed exhibits clickable to open a compact `Inspector`-style historical note card (reusing existing source links and `menlo-evidence.ts` confidence labels).
- Surface the roles of team members (e.g., Francis Upton's electrical measurements, Ludwig Böhm's glassblowing, Charles Batchelor's notebook work) directly at the relevant 3D objects.

---

### 9. [DONE] "1879 Neck Contacts vs. 1881 Screw Base" Visual Comparison Toggle

#### Concept
`src/data/history.ts` (lines 63–74) and `src/data/lamp-components.ts` (lines 93, 115–116) emphasize that the December 1879 demonstration lamp had **no screw base**—using flat neck contact plates bound with cord in a wooden friction holder—and that the threaded screw base appeared around `1881`.

#### Proposed Implementation
- When viewing `1881 · The Screw Base Appears` in `HistoryBar.tsx` or inspecting `holder-interface` / `contact-plate-a` / `contact-plate-b`, offer an optional **"Post-1879 preview (c. 1881)"** comparison toggle.
- Display a side-by-side or toggleable threaded-base silhouette next to the 1879 neck-strip socket, clearly labeled as a post-1879 evolution so the 1879 base stays historically faithful by default.

---

## Web-Research-Backed Improvements (Rutgers / IEEE & 3D Museum UX Patterns)

### 10. [DONE] "Long-Waisted Mary Ann" Dynamo Model & Context

#### External Reference & Code Match
- **Historical context:** Rutgers Edison Papers and IEEE records document that Edison, Francis Upton, and Charles Batchelor built a distinctive direct-current bipolar dynamo with tall vertical field coils—nicknamed **"Long-Waisted Mary Ann"**—for the late-1879 Menlo Park lighting system.
- **Current code:** `Generator()` in `src/components/light-explorer/scene/menlo/MenloScene.tsx` (lines 87–97) renders a generic low green block (`[1.38, 0.88, 0.84]`) with two flanking cylinders and a `"Generator"` sign; `src/data/edison-tour.ts` (lines 56–60) refers only to *"A generator in the Machine Shop"*.

#### Proposed Implementation
- Reshape `Generator()` to evoke the tall vertical bipolar field coils (explicitly marked as a period reconstruction in `src/components/light-explorer/scene/menlo/menlo-evidence.ts`, lines 39–44).
- Surface Francis Upton and Charles Batchelor's dynamo design story when inspecting `focus === 'generator'`.

---

### 11. [DONE] Pinned 3D Hotspot Annotations & Tour-Synchronized Highlights

#### External Reference & Code Match
- **3D museum pattern:** Browser-based museum viewers such as **Smithsonian Voyager** (`Voyager Explorer` / `Voyager Story`) and interactive 3D lab UX guidelines pair **pinned 3D hotspot annotations** with **synchronized camera + part-highlight cues** during guided tours.
- **Current code:** In `src/components/light-explorer/scene/lamp/EdisonLamp.tsx` (lines 204–243), the 10 `LampPart` components only reveal themselves on hover/click or via `<select id="menlo-component">` in `src/components/light-explorer/ui/ModeBar.tsx` (lines 112–120). In `src/data/edison-tour.ts` (lines 35–54), tour stops discuss specific parts without highlighting or pinning callouts to `carbon-filament`, `glass-tip`, or `platinum-clamps`.

#### Proposed Implementation
- Add toggleable 3D hotspot pins using `LAMP_LOCAL_CENTERS` (`EdisonLamp.tsx`, lines 31–42) at `focus === 'test'` (especially in `Assembly` and `Disassemble` views).
- Add optional `highlightPart` / `focusPart` metadata to `TourStop` (`edison-tour.ts`, lines 14–24) so the guided tour highlights each narrated component in 3D.

---

### 12. [DONE] Sprengel / Geissler Degassing ("Warm While Exhausting") on the 1879 Vacuum Bench

#### External Reference & Code Match
- **Historical context:** Rutgers Edison Papers (*The Carbon-Filament Lamp*, *The Platinum-Filament Lamp*) note that moving from mechanical hand pumps to **Geissler and Sprengel mercury pumps** targeted residual/occluded gases driven off by warming/energizing the filament during evacuation.
- **Current code:** `src/data/sources.ts` (lines 80–86) and `src/data/edison-tour.ts` (lines 42–46) already cite `rutgers-platinum-filament`, and the 1913–1959 eras in `src/components/light-explorer/scene/edison/campus-scenarios.ts` (line 58) include `"Heat the lamp while exhausting it"` (`dry`). However, the 1879 `VacuumPanel.tsx` / `SimulationRunner.tsx` (line 202) models only a single linear `0 → 100%` timer (`3.5 s`).

#### Proposed Implementation
- Add a simulated **"Warm & degas"** phase (or residual-gas indicator) before sealing at the 1879 Vacuum Bench, keeping the existing note that the specific pump apparatus shown is a reconstruction.

---

### 13. [DONE] Persistent Accessible Text/Transcript Path in the Normal WebGL Flow

#### External Reference & Code Match
- **Accessibility pattern:** Virtual-lab and Smithsonian Voyager accessibility guidelines stress keeping structured educational text and keyboard-accessible transcripts reachable alongside the 3D canvas rather than gating them behind renderer fallbacks.
- **Current code:** In `src/components/light-explorer/ExplorerGate.tsx` (lines 39–44), when WebGL2 succeeds, the semantic article is placed inside `<div hidden>{children}</div>`, and `onReadHistory` in `src/components/light-explorer/LightExplorerApp.tsx` (lines 282–283) is wired only to `LoadingScreen` and `onRendererError`—never exposed on the live HUD (only nested under `Help → About this reconstruction` in `src/components/light-explorer/ui/Dialogs.tsx`, line 272; also tracked in `REVIEW-FINDINGS.md`, item 1).

#### Proposed Implementation
- Expose a persistent, keyboard-accessible **"Read history / Text guide"** trigger in the main HUD (e.g., next to `Sources` in `src/components/light-explorer/ui/Hud.tsx`, lines 347–352) so screen-reader and keyboard users can open the full structured history directly.

---

## Voted Long-Game Design: Tutorial Mission, Open Chapters & Chronological Locks

### 14. [DONE] Primary Source Confirmations (Raw PDF Inspection)

Direct inspection of the Rutgers Thomas A. Edison Papers primary PDFs (`Doc1830` and `Doc1831`, updated live path under `https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/`) confirms the exact materials, failures, and test outcomes below:

#### A. `Doc1830_CarbonSpirals_10-21-79_linked.pdf` (Charles Batchelor, Oct 21, 1879 — pp. 445–446)
- **Tar + lampblack spiral junction break:** Baking a carbon spiral in an enclosed tube repeatedly caused the carbon to break *"just as [at] the junction of the carbon and platina."*
- **Benzole / yellow-oil outgassing failure:** Heating a straight tar/lampblack carbon in a closed tube at low heat released *"a yellow oil [that] came from the carbon and ran down the wire and the carbon parted very easily just as if it had melted filling the tube with white smoke"* (supposed by Batchelor to be *Benzole* or one of its first compounds).
- **Staged bake discovery:** Pre-baking slowly—**1 hour at 165°F, ½ hour at 220°F, 1 hour at 320°F**—drove off the yellowish-green oil; a subsequent flame-heated specimen mounted in an evacuated bulb with **9 Condit & Hanson cells** deflected Francis Upton's galvanometer **43°**.
- **Paper-core & clay-insulation spiral failures:**
  - *"A spiral wound round a paper core no matter how thin always breaks, because it contracts so much."*
  - *"Clay put on a spiral to insulate the outside and prevent it from sticking together tends to crack the spiral still more."*
  - Doubling lampblack relative to tar left wire *"still draw[ing] out at the ordinary temperature"*.

#### B. `Doc1831_EL_10-22-79_linked.pdf` (Charles Batchelor, Oct 22, 1879 9 A.M. — pp. 447–449)
- **No. 9 — `20s [24s] Coats 6 cord no coating of any kind` (Cotton Thread):** 0.013 inch thick, fastened straight to platinum wires, carbonized in a closed chamber, tested in vacuo on **18 carbon cells** starting at 1:30 AM: **½ candle**, **113 Ω** rising to **140 Ω**, burned **13½ hours** (until 3:00 PM), then raised to **3 gas jets** for 1 hour → *"then cracked glass & busted."*
- **Full 11-item numbered carbon lamp table (`Oct 22, 1879`):**
  1. **Vulcanized fibre**
  2. **Thread rubbed with tarred lampblack** — on 18 cells, *"gave an elegant light equal to about 22 candles"* (Upton also noted lamps coated with lampblack burning out or burning leading wires after several hours).
  3. **Soft paper** — came up to **1½ gas jet**; *"leading wire melted on account of conduction across mica (perhaps)"*; also tested on generator (*"machine with 3rd speed 6 cells in field"*), *"enormous resistance"*.
  4. **Fish line**
  5. **Fine thread plaited together (6 strands)** *(possibly linked to Edison's Oct 21 drawing `N-79-07-31:92` of a carbonized paper circle with bottom section cut out)*
  6. **Soft paper saturated with tar**
  7. **Tar'd lampblack with half its bulk of finely divided lime** (worked down to `.020`, straight `½` inch)
  8. **200's 6 cord 8 strands**
  9. **20s [24s] Coats 6 cord cotton thread (uncoated)** — 113 Ω → 140 Ω, 13½ h on 18 cells + 1 h raised → glass cracked & busted
  10. **Cardboard** — *"Considerable resistance — equals 1 gas-jet — had a small arc in [it]"*
  11. **Cotton soaked in tar (boiling)** — *"A great many were made and boiled in tar before carbonizing but all so done broke in carbonizing"*

#### C. [TAEM Reel 33 Microfilm](https://edisondigital.rutgers.edu/document/N052117) (`N-79-07-31`)
- **Full 20-Item October 27, 1879 List (`N-79-07-31:117`, PDF p. 613):**\
  Header: *"Electric Light · Oct 27/1879 · Carbonization — I carbonized the following substances in closed tube at red heat:-"*
  1. `Vulcanized fibre`
  2. `Celluloid`
  3. `Boxwood shavings`
  4. `Cocoa nut Hair And Shell`
  5. `Drawing paper No 1`
  6. `Architects drawing paper`
  7. `Drawing paper sample 30-3`
  8. `Drawing paper sample 3` (*ditto marks under item 7*)
  9. `Spruce shavings`
  10. `Hickory shavings`
  11. `Bay wood shavings`
  12. `Cedar (Red) shavings` *(Note: confirms Red Cedar is a **documented Oct 27 candidate**, not merely a fictional gameplay stand-in as currently labeled in `src/data/trial-candidates.ts`)*
  13. `Rosewood`
  14. `Fish line`
  15. `Maple shavings`
  16. `Tissue paper string`
  17. `Cotton Lampwick`
  18. `Punk.`
  19. `Cork`
  20. `Bagging flax`
- **Additional Verified Entries on Reel 33 (`N-79-07-31`):**
  - **Sept 24, 1879 (`p. 77`, PDF p. 594):** Oxide/mineral lamp trials (`Magnesia`, `Glucina`, `Titanic Ox`, `Zinc Ox`, `Silica`, `Molybdenum Ox`, `Chromium Ox`, etc.).
  - **Oct 28, 1879 (`p. 119`, PDF p. 614):** Lamps `No. 12` and `No. 13` (`8 thicknesses of 200s thread twisted...`) both marked **`"Busted by Bohm"`**; `No. 14` (`4 thicknesses of 200s thread twisted together & blackened with Lampblack & tar`) marked *"broken in carbonizing"*.
  - **Oct 28+ (`pp. 121–123`, PDF pp. 615–616):** `No. 16` (`6 thicknesses of 200s thread`) brought up to yellow & sealed off; `No. 17` *"Busted (after getting 3 gas jets out of it)"* and recorded negative temperature resistance (`48 Ω` red heat → `40.5 Ω` whitish → `38.9` mean → `35.0`); `No. 20` (`5 strands of Clark's 300s 3 cord`) went out of shape considerably but remained intact.
  - **Nov 10–11, 1879 (`p. 135`, PDF p. 622):** `No. 40` (`3 in card, 1/16 wide`) *"Made for test but too great resistance 40,000 ohms"*; `No. 41` (`3 in cardboard, 1/16 wide`) *"Made for show"*; Nov 11 entry sketches the horseshoe/loop cutout and notes *"carbonized a number in between cards — they came out excellent."*
  - **Dec 6–8, 1879 (`pp. 207–211`, PDF pp. 659–661):** *"We now had Boehm blow the glass inside thinner"* (`Nos. 137–140`, `"Platina Clamps"`); Dec 8 cardboard lamps weighted during carbonizing (`126 grains Troy` for `Nos. 141–143`, `250 grains` for `144–145`, `400 grains` for `146`, ½ hour in muffle), with resistance dropping after heating (`141`: `295 → 154 Ω`, `142`: `300 → 150 Ω`) and `145` marked *"Busted in putting in."*
- **URL note:** `TODO-1879-historical-accuracy.md` line 76 points to `/images/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf` (HTML 404 on the updated Rutgers site); the live PDF URL is `https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf`.

---

### 15. [DONE] Detailed Two-Tier Menlo Park Campaign Architecture

#### Tier 1: Prototype Missions (`useCampusJob` + `CampusWork`)

##### A. Mission 1 — Guided Tutorial (1878 Open-Air Platinum Spiral)
- **Role:** Brisk ~10–14 step tutorial teaching the full Menlo Park physical loop (`Parts & Tools → Assembly → Test Bench`) before opening the rest of the campaign.
- **Guidance:** Full `useCampusJob` guided mode (`WorkMarker` floor rings + arrows + `"Walk to the work spot"` CTA in `CampusJobHud.tsx`).
- **Build & Failure:** Player gathers a coiled platinum wire, clamps, and copper leads (skipping Glass House & Vacuum Bench), mounts on the open bench holder, throws `testSwitch`, sees the galvanometer surge (`24–30 Ω` low-resistance profile), and watches the coil sag/melt from absorbed air—unlocking the **"Why it failed"** post-mortem and opening Chapters 2–6.

##### B. Chapters 2–6 — Self-Directed Historical Chapters ("Do It Your Way")
After Mission 1, each chapter presents an **open objective brief** (hypothesis, required hardware/conditions, and source links) instead of forcing one rigid step-by-step click sequence:
- Players walk the campus freely, pick parts in their own order, test materials in the Trials room, and bring a build to the Test Bench.
- An optional **"Show next step hint"** toggle in `CampusJobHud.tsx` turns `WorkMarker` guidance back on at any time without forcing hand-holding.

| Chapter | Primary Anchor | Parts & Conditions | Test Bench Outcome (`SIMULATED` timing) |
| :--- | :--- | :--- | :--- |
| **Ch. 2 · Thermal Regulator** | **U.S. Patent 214,636** (filed Oct 14, 1878; granted Apr 22, 1879) | Platinum-iridium coil + mechanical thermal-regulator shunt arm + early globe/pump | Regulator arm visibly chatters to shunt heat, causes flickering, and fails under thermal lag |
| **Ch. 3 · Oxide Burner** | **U.S. Patent 219,628** (filed Dec 9, 1878; granted Sep 16, 1879) & `N-79-07-31:77` | Finely divided platinum/iridium + magnesium/zirconium oxide paste + regulator | Glows hotter briefly, then brittle refractory coating cracks/flakes |
| **Ch. 4 · Carbon Spirals** | **`Doc1830`** (Oct 21, 1879) & **`Doc1831` No. 11** | Tar + lampblack spiral (or tar-boiled cotton) baked rapidly vs. staged `165°F → 220°F → 320°F` | Rapid bake fails with yellow-oil / benzole smoke & junction break; paper-core / clay-coated spirals crack; slow staged bake survives |
| **Ch. 5 · Oct 22 Cotton Thread** | **`Doc1831` No. 9** (Oct 22, 1879) | Straight uncoated Coats 6-cord No. 24 cotton thread + platinum leads + high vacuum + 18 cells | Steady ~½ candle (`113 Ω → 140 Ω`), then **"Add cells"** step overheats and cracks the glass |
| **Ch. 6 · Dec 31 Demonstration** | **U.S. Patent 223,898** era, `N-79-07-31:135, 207`, Smithsonian `nmah_995925` / `nmah_705033` | Bristol-board horseshoe (carbonized between cards) + thin-blown Boehm globe + clamps + cord + wooden holder + high vacuum & seal | **Passes**, mounts as `"December · Your lamp"`, and connects to Machine Shop generator (`Long-Waisted Mary Ann`) |

*(Optional transitional side-missions: **U.S. Patent 227,229** [filed Apr 21, 1879; granted May 4, 1880]; **`Doc1831` No. 3 Soft Paper** / **No. 10 Cardboard** showing mica-conduction lead melting and small internal arcing; or **Nov 10 `No. 40` Card** showing excessive `40,000 Ω` resistance.)*

##### C. Chronological Locking ("Repeat Old History First")
- **Campaign Mode (default):**
  - Chapters 2–6 unlock sequentially as each preceding historical prototype is tested (or can unlock in era pairs so players can explore `Doc1830`/`Doc1831` branches in parallel).
  - Post-experiment benchmarks remain **locked with dated badges** until reached:
    - `December Bristol-board demonstration lamp` locked until Chapter 5 (`Oct 22 Cotton Thread`) completes.
    - `Carbonized Bamboo` in `PowerPanel` / `FilamentTrialsCard` locked with badge: `Unlocks after 1879 campaign (tested 19 July 1880)`.
    - `Drawn Tungsten` preview in `PowerPanel` locked with badge: `Later era preview (1904+)`.
- **Sandbox Escape Hatch:** A single **"Sandbox / Unlock all"** toggle on the job/campaign header lets educators or returning visitors jump to any chapter or material immediately.

---

#### Tier 2: Expanded Screening Bench (`FilamentTrialsCard` & `trial-candidates.ts`)

Expand `TRIAL_CANDIDATES` from 6 items to the **full verified primary-source set** (`Doc1831` + all 20 items of `N-79-07-31:117` Oct 27, upgrading `cedar-splint` from `"Gameplay stand-in"` to documented **Red Cedar shavings** while keeping its burn hours clearly `SIMULATED`), grouped by category in `FilamentTrialsCard.tsx`:

- **Threads & Fibers:**
  - `Coats 6-cord No. 24 cotton thread` (Oct 22, `Doc1831` No. 9)
  - `Thread rubbed with tarred lampblack` (Oct 22, `Doc1831` No. 2 — ~22-candle note)
  - `Plaited 6-strand thread` (`Doc1831` No. 5) & `200's 6-cord (8 strands)` (`Doc1831` No. 8)
  - `Clark's 300s 3-cord (5 strands)` (`N-79-07-31:123`, Oct 28)
  - `Cotton soaked in boiling tar` (`Doc1831` No. 11 — breaks in carbonizing)
  - `Cotton lampwick` (#17), `Fish line` (#14), `Bagging flax` (#20), `Cocoa nut hair & shell` (#4) — Oct 27, `N-79-07-31:117`
  - `Beard hair` (undated Sept 1930 *Cosmopolitan* recollection — Mackenzie)
- **Papers, Cardboard & Synthetics:**
  - `Soft paper` (`Doc1831` No. 3) & `Tar-saturated soft paper` (`Doc1831` No. 6)
  - `Drawing paper No. 1` (#5), `Architects drawing paper` (#6), `Drawing paper sample 30-3` (#7), `Drawing paper sample 3` (#8), `Tissue paper string` (#16) — Oct 27, `N-79-07-31:117`
  - `Cardboard` (`Doc1831` No. 10), `3-inch card (No. 40, 40,000 Ω)` (`N-79-07-31:135`), & `Bristol cardboard` (Nov 16 / Dec 1879)
  - `Vulcanized fibre` (`Doc1831` No. 1 & Oct 27 #1) & `Celluloid` (Oct 27 #2)
- **Woods, Bark & Tinder:**
  - `Boxwood shavings` (#3), `Spruce shavings` (#9), `Hickory shavings` (#10), `Bay wood shavings` (#11), `Cedar (Red) shavings` (#12), `Rosewood` (#13), `Maple shavings` (#15), `Punk` (#18), `Cork` (#19) — Oct 27, `N-79-07-31:117`
  - `Carbonized bamboo` (locked until campaign clear — `19 July 1880 preview`)
- **Pastes & Metals:**
  - `Tarred lampblack + half lime (.020" straight)` (`Doc1831` No. 7)
  - `Platinum wire` (1878–1879)

##### Screening Bench Gameplay Mechanics
- **Staged Bake Curve (`Doc1830`):** For tar/lampblack materials, holding too fast triggers the `Doc1830` volatile *"yellow oil / white smoke"* failure; pacing or holding the bake window produces a sound filament (while `Doc1831` No. 11 *boiling-tar cotton* warns that specimens broke during carbonizing).
- **Lab Requests & Persistent Logbook (`filament-trials.ts`):** Track per-material `{ bestHours, bestVoltage, bestGrade, burnedOut, failureReason }` plus optional multi-step screening goals (*"Screen Batchelor's 6 Oct 27 woods"*, *"Screen 5 threads/fibers"*, *"Test 5 paper/synthetic strips"*, *"Beat cotton thread at 110 V"*).

---

### 16. [DONE] Optional "1879 Unforgiving Bench" Mode & Historical Easter Eggs

- **Opt-In "1879 Unforgiving Bench" (Rage-Bait Difficulty Toggle):**
  - Staged bake requirement (`165°F → 220°F → 320°F`) on tarred carbon (`Doc1830`); `Doc1831` No. 11 boiling-tar cotton always breaks in carbonizing.
  - Fragile handling / `"Busted by Bohm"` (`N-79-07-31`, p. 119) & `"Busted in putting in"` (`N-79-07-31`, p. 211) risk when rushing assembly/sealing, plus `"cracked glass & busted"` on overload (`Doc1831` No. 9).
  - Simulated early-hand-pump decay before sealing (illustrating pre-mercury-pump limits).
- **Historically Grounded Easter Eggs (matching 1904 `osram-cheers`):**
  - `"maryann"` / 3-click on Machine Shop `Generator` → unlocks *"Long-Waisted Mary Ann"* dynamo nickname note.
  - `"mackenzie"` / 3-click on `TrialBasket` → unlocks the undated Sept 1930 *Cosmopolitan* Mackenzie beard-hair anecdote.
  - `PocketWatch` click in October mode → swings hands from `10:08` to **`1:30`** (`Doc1831` p. 448: `1:30 AM` to `3:00 PM`), and `SpentLamp` cycles verbatim `Doc1830`/`Doc1831`/`N-79-07-31` failure notes.
  - `Matchbox1879` click in night mode → brief reference flare comparing `½ candle` vs. `1 gas jet` / `3 gas jets` (`Doc1831` p. 448).

---

### 17. [DONE] Code Touchpoints for Implementing Sections 14–16

| File | Responsibility |
| :--- | :--- |
| `src/data/sources.ts` | Add `Doc1830`, `Doc1831` archive PDF URL, `U.S. Patent 214,636`, `U.S. Patent 219,628`, `U.S. Patent 227,229`, `U.S. Patent 223,898`, and update `TODO-1879` PDF link note |
| `src/components/light-explorer/scene/edison/factory-work.ts` | Add `PartId`s (`platinumSpiral`, `regulator`, `oxidePaste`, `cottonThread`, `tarLampblack`, etc.) and `PROTOTYPE_MISSIONS` recipe definitions |
| `src/components/light-explorer/scene/edison/FactoryProps.tsx` | Render new `FactoryPiece` geometries (spiral coil, regulator shunt, oxide coat, straight thread) + failure visuals (`melt`, `soot`, `crack`, `arc`) in `TestFilament` / `Globe` |
| `src/components/light-explorer/scene/campus/useCampusJob.ts` | Support `missionId` / `resetMission()`, guided vs. open-chapter mode (`showHints`), and chapter completion/unlock state |
| `src/components/light-explorer/scene/campus/CampusJobHud.tsx` | Mission selector drawer, Tutorial vs. Open-Chapter HUD, `"Hint"` toggle, and `"Why it failed"` historical post-mortem card |
| `src/components/light-explorer/scene/menlo/MenloParkCampus.tsx` | Chapter unlock persistence (`localStorage`), Sandbox toggle, and syncing finished prototypes to `EdisonLamp` / `Test Bench` |
| `src/data/trial-candidates.ts` & `src/lib/filament-trials.ts` | Expand `TRIAL_CANDIDATES` with verified `Doc1831` + Oct 27 entries; extend `TrialsRecord` with per-candidate logbook & request milestones |
| `src/components/light-explorer/ui/FilamentTrialsCard.tsx` | Category filter tabs, campaign lock badges (`1880 preview`), staged-bake warnings, and Lab Logbook comparison view |
