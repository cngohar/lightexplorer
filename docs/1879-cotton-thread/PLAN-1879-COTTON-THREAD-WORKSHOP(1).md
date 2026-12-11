# 1879 Carbonized Cotton-Thread Lamp Workshop — Research & Implementation Plan (v2, Source-Corrected)

**Status:** Implemented (`built-era` promotion for Tech Tree node `cotton-thread-1879`)  
**Tech-Tree Slot:** `col: 2, row: 2.55` · `branch: 'incandescent'` · `yearLabel: 'Oct 1879'`  
**Snapshot Period:** 7–22 October 1879 (Carbon trials, Böhm's Glass House, and the 18-cell Coats cotton-thread early-morning 13½-hour run)  
**Research Date:** 11 December 2026 · **Source Verification Update:** 11 December 2026

Source IDs in brackets (e.g. `[S1]`) refer to verified entries in Appendix B (and `src/data/sources.ts`). Every claim tag follows Light Explorer's four-tier evidence discipline defined in §2.

---

## 0. Summary of Verification Updates (v1 → v2)

- **113 → 140 Ω Jump Timing Corrected (`N-79-08-22`):** Rather than drifting gradually across 13½ hours, Upton's notebook (`N-79-08-22:171–75` `[S15]`) records that the lamp jumped from `113 Ω` to `140 Ω` **within the first ~½ hour** (Batchelor noting *"probably due to vibration"*) and remained roughly steady thereafter. The early jump is **Documented**; the plateau shape and micro-noise are **Simulated**.
- **18 Carbon Cells Make Qualified:** `Doc. 1831` (`22 Oct`) records only `"18 cells carbon"` without naming the manufacturer; Condit & Hanson is named in `Doc. 1830` (`21 Oct`) for the 9-cell, `43°` run. Station 4 is renamed **`18-Cell Carbon Battery Stand`** (`18 carbon cells`: Documented; `Condit & Hanson make`: **Approximate**, inferred from the same-day 9-cell test).
- **Closed Chamber vs. Glass Tube Over Flame (No Iron Muffle):** `Doc. 1830` (`21 Oct`) baked carbon specimens inside a **closed glass tube over a flame** (where yellow oily liquid ran down the glass). Kruesi's wrought-iron carbonizing chambers date from **2 Dec** (`Order No. 305`), and the new carbonizing furnace was built around **28 Oct** (`p. 119`). Oct 21 replays now use a **closed glass tube over a flame** (`Documented`); the Oct 22 cotton bake uses a generic **closed chamber** (`Interpretive` fixture) with a staged schedule adapted from the Oct 21 straight-carbon trial (`Interpretive`; hold times `Simulated`). No iron muffle appears in this window.
- **`"Volatile Oil Release (unstaged bake)"`:** Batchelor did not attribute the white-smoke breakage to heating speed; at quite low heat, yellow oil (guessed benzole) came off a **straight piece of carbon** (not cotton) and parted it (`Doc. 1830`). Renamed accordingly, with any speed link tagged `Interpretive`.
- **Glass House Description & Origin Discrepancy:** Removed `"single-story"`. Describes the Glass House as a **wooden building with attic quarters** (`The Henry Ford`), explicitly noting the disputed origin between sources (**Approximate**: photo/drafting studio per The Henry Ford vs. wooden glassblower house built for Böhm per Rutgers) and bellows table support (`Kruesi 2 Dec` `"same as the wooden one in use"`).
- **Circa 1880 Site Map & Timeline Polish:** Replaced the 1925 NPS map citation with The Henry Ford's **`"Map Showing Location of Edison Buildings at Menlo Park, N.J.," circa 1880`** (`[S16]`) and 1880 exterior photo building order (positions only, excluding Dec 1879 street-lamp poles); confirmed brick buildings (`construction fall 1878, completed early 1879`); moved `p. 119` (`Busted by Bohm` / new carbonizing furnace) into a `27–28 Oct` post-window note; added `[S17]` (`Oct 7` molded-carbon-spiral start); renamed `"overnight run"` to **`early-morning 13½-hour run`** (`1:30 AM` to `3:00 PM`, then `3 gas jets` for `1 h` → `~14½ h` total life); and added the **`"20s Coats 6 cord"` vs. `No. 24`** editorial footnote.

---

## 1. Goal & Scope

Promote Tech Tree milestone **`cotton-thread-1879`** (**Carbonized Cotton-Thread Lamp**, `Oct 1879`, `incandescent` branch) from a sub-step (`built-substep`) inside `edison-1879` into a **dedicated, walkable two-building 3D Menlo Park workshop** launched directly from the Tech Tree and Bulb Carousel—while keeping Menlo Park Chapters 1–6 (`edison-1879`) backward-compatible and still capable of unlocking the milestone.

Consistent with all playable eras (`davy-1802` through `copper-leads-1879`), the visitor spawns outdoors in the Menlo Park yard in **third-person view**, enters **both** the **two-story white wooden Main Laboratory** and **Ludwig Böhm's wooden Glass House** with an articulated third-person avatar (`ThirdPersonVisitor` + `WorkshopWalk` + `VisitorWork`), prepares **copper test leads step-by-step** for the external bench circuit, fastens **Coats No. 24 six-cord cotton thread** to **platinum lead-in wires**, runs the carbonizing and Oct 21 straight-carbon comparison trials, evacuates and seals the globe in the Glass House, and monitors the **18-cell carbon battery early-morning 13½-hour run (`113 Ω` at start → `~140 Ω` within the first `~½ hour`, steady thereafter, before raising to 3 gas jets cracks the glass `~1 h` later)**.

**Scope Limit:** Historically, the October 21–22, 1879 breakthrough used **straight carbonized cotton thread**, **platinum lead-in wires**, **high vacuum**, and **18 carbon battery cells** (`Doc. 1831`). Iron carbonizing chambers and street-lamp poles (2 Dec 1879), Bristol-board horseshoe filaments (Nov–Dec 1879), and bamboo filaments (July 1880) sit *outside* this October window and are excluded. All thermal, vacuum, and endurance integration constants and trial pass thresholds are **Simulated** teaching models clearly distinguished from Batchelor's and Upton's recorded values.

---

## 2. Historical Verification & Menlo Park Changes (Apr → Oct 1879)

Every visible claim in the 3D scene, HUD, Notebook Ledger, and simulation carries one confidence tag rendered as unboxed typographic metadata with `·` separators:

- **Documented (primary):** Stated in a dated Edison Papers notebook/document, shop order, or primary 19th-century publication.
- **Approximate:** Supported by a secondary/later source, or a primary source with a gap in detail (such as site positions from circa-1880 maps/photos).
- **Interpretive:** Plausible reconstruction of period practice or gameplay station layout, not stated in a specific source.
- **Simulated:** Model parameter, accelerated time scale, or rubric threshold with no measured historical figure.

### 2.1 How Menlo Park Changed Between `copper-leads-1879` (Apr 1879) and `cotton-thread-1879` (Oct 1879)

| Building / Feature | Apr 1879 (`copper-leads-1879`) | Oct 1879 (`cotton-thread-1879`) | Tag & Source |
| :--- | :--- | :--- | :--- |
| **Main Laboratory (`25 × 100 ft`, two-story white wooden)** | Active; ground floor houses rear machine shop | Active; former rear shop space repurposed as experimental space after brick shop opened | Documented / Approximate `[S6]`, `[S7]`, `[S8]` |
| **Glass House (Glassblowing Shop)** | Not active for lamp vacuum blowing (Böhm hired c. 20 Aug 1879) | **Walkable second building**: wooden building with attic quarters where Böhm lodged; origin disputed between sources (1878 photo/drafting studio per Henry Ford vs. wooden glassblower house built for Böhm per Rutgers); interior layout & bellows table interpretive | Documented (Böhm, wood, attic) / Approximate (origin & position) / Interpretive (interior) `[S9]`, `[S10]`, `[S11]`, `[S12]` |
| **Brick Machine Shop & Two-Story Brick Office/Library** | Office approximate; brick machine shop excluded pending date | Construction fall 1878, completed early 1879; shown on yard perimeter (`Approximate` positions from circa-1880 map & 1880 photo order, excluding lamp posts) | Documented (existence) / Approximate (footprint & coords) `[S8]`, `[S16]` |
| **December 1879 Street-Lamp Posts & Iron Carbonizing Boxes** | Excluded | **Excluded** (ordered 2 Dec 1879) | Documented exclusion `[S13]` |
| **Boardwalk, Bristol-Board Horseshoes & Bamboo** | Excluded | **Excluded** (horseshoes Nov–Dec 1879; bamboo Jul 1880) | Documented exclusion `[S4]`, `[S14]` |

### 2.2 Copper Bench Leads vs. Platinum Internal Wires & Experiment Claims

| Apparatus / Claim | Role in `cotton-thread-1879` | Tag | Source(s) |
| :--- | :--- | :--- | :--- |
| **Copper test leads + Pope lock-nut & soldered binding posts** | **Step-by-step preparation (Option 2)**: wire looped closely around upright stem, nut + lock-nut on the loop, soldered connections (`recommended 1872 telegraph binding-post practice`) | Documented telegraph practice (Pope 1872) · **Interpretive** for Oct 22 external wiring (`CW`/`CCW` also **Interpretive**) | `[S3]` |
| **Platinum (`Pt`) lead-in wires** | Sealed through glass and fastened directly to the cotton thread before closed-chamber carbonizing | **Documented (primary)** | `[S2]` |
| **Coats No. 24 six-cord cotton thread (`~0.013 in.`)** | Straight uncoated thread carbonized in a closed chamber *(Batchelor's lamp list reads `'20s Coats 6 cord'`; Edison Papers editors confirm **24**, consistent with his opening line)* | **Documented (primary / editorially confirmed)** | `[S2]`, `[S4]` |
| **Cotton bake schedule** | Carbonized in a **closed chamber** (`Documented`); staged schedule (`1 h @ 165 °F`, `½ h @ 220 °F`, `1 h @ 320 °F`, then full flame) adapted from Oct 21 straight-carbon trial (`Interpretive`); hold times (`Simulated`) | Documented / Interpretive / Simulated | `[S1]`, `[S2]` |
| **Oct 21 glass-tube carbon replays (`Volatile Oil Release`, `tar-lampblack`, `paper core`, `clay`) & straight-carbon `43°` / 9-cell run** | Heated in a **closed glass tube over a flame** (`Documented`): yellow oil (guessed benzole) & white smoke parted straight carbon (`Volatile Oil Release (unstaged bake)`, speed link `Interpretive`); `43°` deflection on `9 Condit & Hanson` cells | **Documented (primary)** · **Interpretive** speed framing | `[S1]` |
| **Combined Sprengel–Geissler mercury pump & glass globe** | Hand-blown bulb evacuated in Böhm's Glass House | **Documented** (Böhm & combined pumps) · **Interpretive** pump bench details | `[S9]`, `[S10]` |
| **`18 carbon cells`, `~½ candle`, `113 Ω` → `~140 Ω` within `~½ h`, `13½ h` (`1:30 AM – 3:00 PM`) + `3 gas jets` for `~1 h` (`~14½ h` total) cracking glass** | Primary early-morning endurance run & outcome (`Condit & Hanson` make on the 18 cells is **Approximate**, inferred from Doc. 1830's 9-cell run) | **Documented (primary)** `[S2]`, `[S4]`, `[S15]` · **Approximate** (18-cell make) · **Simulated** plateau & time compression | `[S2]`, `[S4]`, `[S15]` |

---

## 3. Two-Building 3D Spatial Layout & Third-Person Entry Flow

Uses Light Explorer's shared third-person campus stack: `CampusCanvas` (`1 unit = 1 metre`), `useCampusControls`, `WorkshopWalk`, `ThirdPersonVisitor`, `walkingGrid`, and `VisitorWork`.

### 3.1 Yard, Main Laboratory & Glass House

- **Menlo Park Yard (Spawn):** Visitor spawns outdoors in third-person view facing the front doorway of the **two-story white wooden Main Laboratory (`25 × 100 ft`)**, with **Ludwig Böhm's wooden Glass House** beside it (`Approximate` relative coordinates per The Henry Ford's *"Map Showing Location of Edison Buildings at Menlo Park, N.J.," circa 1880* `[S16]` and the 1880 photo building order), plus the early-1879 **Brick Office & Library** and **Brick Machine Shop** on the yard perimeter (`Approximate` layout, strictly excluding the 1880 photo's December 1879 street-lamp posts and boardwalk).
- **Main Laboratory (`25 × 100 ft`):**
  - **Ground Floor:** Front office, partitioned library, model room, and repurposed rear experimental bay (`Documented` 1878 *Popular Science* shell + 1879 repurposing `[S6]`, `[S8]`), leading to the stair (`Interpretive` placement) up to the full-length upstairs bench hall.
  - **Upstairs Laboratory (Stations 1, 2 & 4):** Houses **Station 1 (Copper Leads & Platinum Thread-Mount Bench)**, **Station 2 (Closed-Chamber & Oct 21 Glass-Tube Bench)**, and **Station 4 (18-Cell Carbon Battery Stand, Thomson Mirror Galvanometer & Batchelor Notebook Desk)**.
- **Glass House (`Interpretive` interior workbench layout, `Documented` wood & attic quarters `[S9]`, `[S10]`):**
  - **Wooden building with attic quarters** (Böhm's attic sleeping space noted externally/roofline; disputed studio vs. glasshouse origin noted in records), featuring a brick stove chimney, glassblower's bellows table (supported by Kruesi's 2 Dec reference to `"the wooden one in use"`), glass globe rack, and **Station 3 (Globe Seal & Combined Sprengel–Geissler Mercury Pump Rack)**.

### 3.2 Walking & Cross-Building Flow

```text
[Menlo Park Yard (Spawn)]
   │
   ├─(WASD / Click / Quick Tab)──► [Main Lab Front Door] ──► [Ground Floor → Stair] ──► [Upstairs Lab]
   │                                                                                        │
   │                                           ┌───────────────────────────┬────────────────┴──────────────┐
   │                                           ▼                           ▼                               ▼
   │                            [1. Wire & Pt-Thread Bench]   [2. Carbonizing Bench]        [4. 18-Cell Battery Stand]
   │                                                                                                       ▲
   └─(Yard Path)─────────────────► [Glass House Door] ──► [3. Globe Seal & Sprengel–Geissler Pump] ────────┘
```

- Clicking any station or pressing **`E` / `Enter`** nearby walks the visitor along the multi-building `walkingGrid` route (yard ↔ Main Lab ground floor ↔ stair ↔ upstairs hall, or yard ↔ Glass House) into working stance with animated hand work (`VisitorWork`) and over-the-shoulder framing. Pressing **`Esc`** releases focus to free walking.

---

## 4. Core Interactive Systems (Four Stations & Four Guided Trials)

### 4.1 Station 1 — Step-by-Step Copper Bench Leads & Platinum Thread Mounting (Upstairs Main Lab)
- **Step A — Copper Bench Leads (Reused `WireBench` · Step-by-Step):**
  - Following Pope's recommended 1872 telegraph binding-post practice (`[S3]`): cut two copper test leads from the spool, form looped ends (`CW`/`CCW` winding tension tagged `Interpretive`), tighten primary nut + lock-nut on the upright stem, solder connections, and run the vibration check (`Interpretive` for Oct 22 external wiring). Loose or unlooped leads inject `+0.8 Ω – +3.5 Ω` jitter (`Simulated`) if not corrected.
- **Step B — Cotton Thread & Platinum Lead-In Wires (`Documented · Doc. 1831`):**
  - Cut a straight length of **J. & P. Coats No. 24 six-cord cotton thread** (`~0.013 in.`; Batchelor's list reads `'20s Coats 6 cord'`, editorially confirmed as `24`) and fasten its ends directly to **two platinum (`Pt`) lead-in wires** (`platinumA`, `platinumB`)—distinct from the copper bench leads.

### 4.2 Station 2 — Closed-Chamber Cotton Bake & Oct 21 Glass-Tube Replays (Upstairs Main Lab)
- **Cotton Thread Closed Chamber (`Documented` method / `Interpretive` chamber fixture):**
  1. **Closed-Chamber Cotton Bake (Success):** Seals the cotton thread + platinum wires inside a generic closed carbonizing chamber (no iron muffle in this Oct 7–22 window) and steps through a staged schedule adapted from the Oct 21 straight-carbon trial (`1 h @ 165 °F → ½ h @ 220 °F → 1 h @ 320 °F → full flame`, `Interpretive`; compressed hold durations `Simulated`).
- **Oct 21 Straight-Carbon & Spiral Comparisons (`Documented · Doc. 1830`, heated in a closed glass tube over a flame):**
  2. **Volatile Oil Release (Unstaged Bake):** Straight piece of carbon (not cotton) heated in a closed glass tube over a flame releases yellow oily liquid (Batchelor guessed benzole) and white smoke, parting cleanly (`Documented` outcome; speed link `Interpretive`).
  3. **Tar & Lampblack / Paper Core / Clay Insulation Failures:** Replays Batchelor's Oct 7–21 breakage modes (paper core contraction; clay cracking).
  4. **Oct 21 Straight-Carbon `43°` Benchmark:** Reference staged bake (`165 °F / 220 °F / 320 °F` + final flame) yielding a **`43°` galvanometer deflection on `9` Condit & Hanson cells** (`Documented · Doc. 1830`).

### 4.3 Station 3 — Böhm's Glass House: Blown Globe & Combined Sprengel–Geissler Pump
- **Walk across the yard into the Glass House (wooden building with attic quarters & bellows bench):**
  - Seat the carbonized straight thread + platinum lead-ins inside a hand-blown glass globe (`Ludwig Böhm · Documented`) and fuse the stem neck while leaving the exhaust tubulation open (`Interpretive` jig).
  - **Combined Sprengel–Geissler Exhaustion (`Documented` pump transition, `Simulated` pressure curve):**
    - Stage 1 (*Geissler roughing*): Rapidly lowers pressure from `760 Torr` toward `~5 Torr`.
    - Stage 2 (*Warming / degassing + Sprengel mercury fall-tubes*): Animated falling mercury droplets draw pressure down into high vacuum (`< 0.05 Torr`), driving occluded gas off the carbon and glass (`Documented` purpose `[S9]`; numerical Torr targets `Simulated`).
    - Stage 3 (*Tip-off seal*): Close the exhaust tip under vacuum; sealing before high vacuum leaves residual air that oxidizes/breaks the filament on power-up (`Simulated`).

### 4.4 Station 4 — 18-Cell Carbon Battery Stand & Batchelor/Upton Log (Upstairs Main Lab)
- **External Hookup & Power Bank:**
  - Connect the prepared copper bench leads to the **`18` carbon cells** (`Documented · Doc. 1831`; Condit & Hanson make tagged **Approximate**, inferred from Doc. 1830's 9-cell test), with a **9-cell** setting for the Oct 21 straight-carbon `43°` benchmark and a Sandbox **`3-gas-jet` / extra-cell boost** control.
- **Period Readouts & Optional Modern Diagnostic Overlay:**
  - **Batchelor & Upton Hand-Logged Notebook Table (`Documented` practice):** Logs resistance starting at **`113 Ω`**, jumping to **`~140 Ω` within the first `~½ hour`** (`Upton, N-79-08-22:171–75 [S15]`; Batchelor noting *"probably due to vibration"* `[S2]`), then holding roughly steady across the **early-morning 13½-hour run (`1:30 AM – 3:00 PM`)** at **`~½ candle`** (with accelerated time playback: `1×`, `1 h/s`, `4 h/s`; plateau shape & micro-noise `Simulated`).
  - **Thomson Reflecting Galvanometer (`Approximate`):** Live deflected light spot showing the step down in current during the first `~½ hour` jump from `113 Ω` to `140 Ω`, then steady glow.
  - **Modern Diagnostic Trace Overlay (`Interpretive / Modern`, citing Blondel 1893 / Duddell 1897–98):** Toggleable 2D canvas plot showing the early `113 → 140 Ω` step at `t ≈ 0.5 h`, steady plateau (`0.5–13.5 h`), and final thermal shock upon adding cells (`13.5–14.5 h`).
- **Trial 4 Climax — Raising Input After 13½ Hours (`Documented · Doc. 1831`):**
  - After holding **`13½ hours`** (`1:30 AM – 3:00 PM`) at `~½ candle`, the visitor adds extra battery cells (raised to **3 gas jets** brightness `[S4]`); **`~1 hour` later (`~14½ h` total life)** the glass globe cracks, completing the Oct 22 record and linking to Nov 16 cardboard & Dec 31 demonstration.

---

## 5. Guided Trials & Architecture

### 5.1 Four Guided Trials (Plus Freeform Sandbox)
1. **Trial 1 — External Copper Leads & Internal Platinum-Cotton Mount:** Prepare Pope lock-nut + soldered copper bench leads step-by-step, then fasten Coats No. 24 thread to platinum lead-in wires (`Method: Documented + Interpretive external bench hookup`; `Rubric: Simulated`).
2. **Trial 2 — Closed-Chamber Cotton Bake & Oct 21 Comparison:** Bake the cotton thread in the generic closed chamber (and inspect the Oct 21 straight-carbon `Volatile Oil Release (unstaged bake)` white smoke inside a closed glass tube over flame) (`Outcomes: Documented`; `Cotton staged schedule: Interpretive`; `Hold durations: Simulated`).
3. **Trial 3 — Glass House Seal & Sprengel–Geissler Exhaust:** Walk to Böhm's Glass House, seat the carbonized thread in the globe, pump down past high-vacuum target with falling mercury, and tip-seal (`Böhm, attic wood building & pump types: Documented/Approximate`; `Torr thresholds: Simulated`).
4. **Trial 4 — Early-Morning 13½-Hour 18-Cell Run (`113 Ω → 140 Ω` in first `~½ h`):** Connect your copper leads upstairs, run `18` carbon cells (`Condit & Hanson` make: `Approximate`) across the `13½ h` run (`113 Ω` start → `~140 Ω` step within first `~½ h`, plateau thereafter), then add extra cells (`3 gas jets`) to observe the globe crack `~1 h` later (`~14½ h` total) (`Measurements & outcome: Documented [S2], [S4], [S15]`; `Plateau curve & time compression: Simulated`).

### 5.2 System Architecture

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Tech Tree & Gateway Shell                                                  │
│  ├─ Tech Tree Node ('cotton-thread-1879' · buildState: 'built-era')        │
│  ├─ Era Registry & Store Shell ('cotton-thread-1879' view + walkable flag) │
│  └─ Milestone Sync (Menlo Ch. 5 OR Cotton-Thread Trial 4 completion)       │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ enterEra('cotton-thread-1879')
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ 1879 Cotton-Thread Workshop (7–22 Oct 1879)                                │
│                                                                            │
│  ┌──────────────────────────────────┐   ┌───────────────────────────────┐  │
│  │ Two-Building Walkable Site       │   │ Simulation & Study Reducer    │  │
│  │  • Main Lab (25×100 ft, 2 floors)│   │  • Pope Copper Lead Bench     │  │
│  │  • Böhm's Glass House (Attic)    │   │  • Pt Lead + Coats #24 Mount  │  │
│  │  • Early-1879 Brick Office/Shop  │   │  • Closed Chamber & Glass Tube│  │
│  │  • Multi-Building walkingGrid    │   │  • Geissler/Sprengel Torr ODE │  │
│  │  • ThirdPersonVisitor & Work     │   │  • 113→140 Ω Early-Step Curve │  │
│  └───────────────┬──────────────────┘   └───────────────┬───────────────┘  │
│                  │                                      │                  │
│                  ▼                                      ▼                  │
│  ┌──────────────────────────────────┐   ┌───────────────────────────────┐  │
│  │ 3D Interactive Apparatus         │   │ Semantic HUD & Ledger         │  │
│  │  • Reused WireBench + CarriedLead│   │  • Station Action Controls    │  │
│  │  • Cotton & Pt Clamp Fixture     │   │  • Batchelor/Upton Table      │  │
│  │  • Closed Chamber & Flame Tube   │   │  • Thomson Mirror Spot Readout│  │
│  │  • Sprengel Mercury Fall-Tubes   │   │  • Modern Trace Overlay Toggle│  │
│  │  • 18-Cell Stand & Cracked Bulb  │   │  • Oct 7–22 Chronology Modal  │  │
│  └──────────────────────────────────┘   └───────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Shared Module Reuse:** Reuses `CampusCanvas`, `WorkshopWalk`, `ThirdPersonVisitor`, `VisitorWork`, `walkingGrid`, `WireBench` / `CarriedLead` (`RegulatorApparatus`), `Thomson` mirror galvanometer readout, and `RegulatorTrace` / `RegulatorRecords` UI conventions cleanly.
- **Centralized Simulated Constants:** Every `Simulated` threshold, compressed hold duration, Torr drop rate, early-step (`t ≤ 0.5 h`) plateau curve, and micro-noise lives in one auditable constants object so unit tests verify separation from `Documented` primary measurements.
- **Visual Identity & Accessibility:** Matches Light Explorer's parchment/walnut/brass theme (`#f6efe0`, `#3a2f21`, `#b08d57`, `#b86f3b`, `#3f6e8c`), `font-mono tabular-nums` for ohms/Torr/hours, zero-pill static confidence metadata, `isSoftwareGl` & `prefers-reduced-motion` support, `webglcontextlost` recovery, `>= 40px` touch targets, and zero page scrollbars.

---

## 6. Chronology of the Window (In-HUD Reference)

| Date | Event | Tag | Source |
| :--- | :--- | :--- | :--- |
| Fall 1878 – Early 1879 | Brick Machine Shop & two-story Brick Office/Library built at Menlo Park; main lab ground-floor rear shop repurposed | Documented / Approximate | `[S8]`, `[S12]` |
| c. 20 Aug 1879 | Master glassblower **Ludwig Böhm** joins Menlo Park and works in the wooden **Glass House** (with attic living quarters) on bulbs & vacuum apparatus | Documented / Approximate | `[S9]`, `[S10]`, `[S11]` |
| 7–21 Oct 1879 | Molded-carbon-spiral experiments begin (`7 Oct` `[S17]`); Batchelor logs straight-carbon **volatile oil release** (`yellow oil` / `white smoke` in closed glass tube), paper-core contraction, and clay cracking (`21 Oct` `[S1]`) | Documented | `[S1]`, `[S17]` |
| 21 Oct 1879 | Straight tar-and-lampblack specimen staged in closed glass tube (`1 h @ 165 °F`, `½ h @ 220 °F`, `1 h @ 320 °F`, final flame) gives `43°` deflection on `9` Condit & Hanson cells | Documented | `[S1]` |
| 21–22 Oct 1879 | Straight **Coats No. 24 six-cord cotton thread** (`~0.013 in.`; list reads `'20s Coats 6 cord'`, editors confirm `24`) fastened to **Pt wires**, carbonized in a closed chamber, evacuated in vacuo, runs **`13½ hours` (`1:30 AM – 3:00 PM`)** at **`~½ candle`** on **`18` carbon cells** (`113 Ω` start → `~140 Ω` within first `~½ h`, steady thereafter); raised to `3 gas jets` and cracks `~1 h` later (`~14½ h` total life) | Documented | `[S2]`, `[S4]`, `[S15]` |
| 27–28 Oct 1879 *(Aftermath / Post-Window)* | `27 Oct`: 20 additional materials carbonized (`p. 117`); `28 Oct`: new carbonizing furnace/chamber built & bulbs marked `"Busted by Bohm"` (`p. 119`) | Documented *(post-window reference)* | `[S4]`, `[S5]` |

---

## 7. Verification Plan (Post-Approval)

1. **Unit & Physics Tests:** Step-by-step copper post (`cut → loop → lock-nut → solder`) & platinum-thread mount rules; Oct 21 glass-tube `Volatile Oil Release (unstaged bake)` vs. staged straight-carbon `43°` vs. Oct 22 closed-chamber cotton bake; Geissler + Sprengel vacuum Torr curve & unsealed oxidation check; **18-cell early jump (`113 Ω → ~140 Ω` within first `0.5 h`), steady `0.5–13.5 h` plateau, and glass fracture `~1 h` after raising cells (`~14.5 h`)**; multi-building `walkingGrid` reachability across Yard ↔ Main Lab (ground floor + upstairs) ↔ Glass House.
2. **Evidence & Label Audit:** Centralize all `Simulated` constants; verify `18` carbon cells is `Documented` while Condit & Hanson make is `Approximate`; verify Pope copper leads are tagged `Interpretive` for Oct 22 external wiring while platinum wires, Coats No. 24 thread (`'20s'`/`24` footnote), `113 Ω → 140 Ω` (`~½ h`), `13½ h` (`1:30 AM – 3:00 PM`), and `3 gas jets` carry `Documented (primary)` tags; verify **no iron muffle**, no Dec 1879 street-lamp posts, no Bristol-board horseshoes, no bamboo, and no `28 Oct p. 119` entries appear inside the Oct 22 HUD.
3. **Build Verification:** Keep Menlo Park Chapter 5 (`edison-1879`) working alongside the standalone `cotton-thread-1879` workshop; pass `npx tsc --noEmit`, `npm run lint`, and `npm run build` (`compile_applet` + `lint_applet`).

---

## Appendix A — Change Log (v1 → v2)

| # | v1 Claim | Verification Finding | v2 Correction |
| :-- | :--- | :--- | :--- |
| 1 | `113 → 140 Ω` drifted slowly across `13½ h` | Upton (`N-79-08-22:171–75` `[S15]`) records `140 Ω` after **~½ hour**; Batchelor's `"probably due to vibration"` describes the early jump | Model jump in first `~½ h` (`Documented`) + steady plateau (`Simulated`); update unit test |
| 2 | 18-cell bank called `"Condit & Hanson"` as primary fact | `Doc. 1831` says `"18 cells carbon"`; Condit & Hanson is named in `Doc. 1830` for the 9-cell run | Station 4 = **`18-Cell Carbon Battery Stand`** (`18 cells`: Documented; `C&H make`: Approximate) |
| 3 | Cotton thread baked with Doc. 1830's staged schedule | `Doc. 1831` states only `"in a closed chamber"`; `165/220/320 °F` schedule is from `Doc. 1830` straight carbon | Tag cotton closed chamber `Documented`, adapted staged schedule `Interpretive`, hold times `Simulated` |
| 4 | Iron muffle / carbonizing box on Oct 21–22 bench | `Doc. 1830` used a **closed glass tube over flame**; wrought-iron chambers are Kruesi's 2 Dec order; new carbonizing furnace ~28 Oct | Use closed glass tube over flame for Oct 21 replays (`Documented`), generic closed chamber for Oct 22 (`Interpretive`), zero iron muffle |
| 5 | `"Rapid heating"` cotton failure label | Yellow oil (benzole) + white smoke parted **straight carbon** at low heat; speed not blamed | Rename **`Volatile Oil Release (unstaged bake)`**, mark straight carbon (not cotton), tag speed link `Interpretive` |
| 6 | Glass House called `"single-story"` with undisputed studio origin | Böhm lodged in attic quarters (Henry Ford); studio/drafting origin vs. glassblower house disputed; 2 Dec bellows table `"wooden one in use"` | Drop `"single-story"`, describe wooden building with attic quarters, tag origin dispute `Approximate`, note bellows table |
| 7 | `1925 NPS Historic Property Map` `[S12]` | May 1925 was tablet dedication in open field; Henry Ford's `circa 1880` map (`EI.1929.504`) + 1880 photo document building order | Drop 1925 map; cite `EI.1929.504` `[S16]` + 1880 photo order (positions only, excluding lamp posts) |
| 8 | Brick buildings timeline check | Fall 1878 construction, completed early 1879 (HMDB + Henry Ford) | Confirm wording across §2.1 and §6 |
| 9 | `p. 119` (`Busted by Bohm`) grouped with Oct 22 | `p. 119` is dated **28 Oct** (with new carbonizing furnace) | Move to `27–28 Oct` post-window row; exclude from Oct 22 HUD |
| 10 | Missing Oct 7 molded-spiral start ref | Edison Papers Vol. 5 chronology begins molded-carbon spirals 7 Oct | Add `[S17]` |
| 11 | Pope wording polish | Article recommends loop around stem, nut + lock-nut, soldered connections | Reword to `"recommended 1872 telegraph binding-post practice"`; keep `CW`/`CCW` `Interpretive` |
| 12 | `"Overnight run"` | `1:30 AM till 3 PM` (`13½ h`), then `3 gas jets` for `1 h` (`~14½ h` total) | Call **`early-morning 13½-hour run`** (`~14½ h` total life) |
| 13 | Unqualified Coats No. 24 cite | Batchelor's list reads `'20s Coats 6 cord'`; editors confirm `24` matching opening line | Add editorial footnote (`Documented` / editorially confirmed) |

---

## Appendix B — Verified Source Register

- **[S1]** `rutgers-batchelor-1830` & `rutgers-batchelor-1830-results` — Batchelor, *Carbon Spirals*, 21 Oct 1879 (`Doc. 1830`: closed glass tube, yellow oil/benzole & white smoke, `165/220/320 °F` staged bake, `9` Condit & Hanson cells, `43°`). `https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf`
- **[S2]** `rutgers-batchelor-1831` — Batchelor, *Electric Light*, 22 Oct 1879 (`Doc. 1831`: Coats No. 24 6-cord / `'20s'` thread, Pt wires, `18` carbon cells, `~½ candle`, `113 Ω` → `140 Ω` *"probably due to vibration"*, `1:30 AM – 3:00 PM` `13½ h`, `3 gas jets` for `1 h`). `https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf`
- **[S3]** `pope-1872-binding-posts` — Franklin L. Pope, *Relays, Keys, Registers and Sounders*, *The Telegrapher*, 27 Jul 1872. `https://www.telegraph-history.org/pope-articles/`
- **[S4]** `rutgers-carbon-filament` — Rutgers Edison Papers, *The Carbon-Filament Lamp*. `https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp`
- **[S5]** `rutgers-reel-33` — Menlo Park Notebook `N-79-07-31`, TAEM 33 (`p. 117` Oct 27 trials; `p. 119` `28 Oct` new carbonizing furnace & *"Busted by Bohm"*). `https://archive.org/details/edisonmicrofilm33/page/n612/mode/1up`
- **[S6]** `regulator-building` — Rutgers Edison Papers, *Building the Lab* (`25 × 100 ft`, two-story white lab). `https://edison.sas.rutgers.edu/life-of-edison/biographical-essays/factory/building-the-lab`
- **[S7]** `regulator-timber` — CLUI, *Edison's Menlo Park Lab* (wooden construction). `https://www.clui.org/newsletter/summer-2004/edison%E2%80%99s-menlo-park-lab`
- **[S8]** `rutgers-menlo-park-expansion` — Rutgers Edison Papers, *Expanding the Laboratory* (brick machine shop, brick office & library, repurposed main lab ground floor, wooden glassblower workspace). `https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory`
- **[S9]** `rutgers-platinum-filament` — Rutgers Edison Papers, *The Platinum-Filament Lamp* (Ludwig Böhm, combined Geissler & Sprengel mercury vacuum pumps). `https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-platinum-filament-lamp`
- **[S10]** `henry-ford-glass-house` — The Henry Ford, *Menlo Park Laboratory Glass House, 1878–1886* (`artifact/353622` & `artifact/20224`: attic living quarters, photo/drafting origin claim). `https://www.thehenryford.org/collections/explore/artifact/353622`
- **[S11]** *The Papers of Thomas A. Edison: Research to Development at Menlo Park, Jan 1879–Mar 1881* (JHU Press, 2004 — Böhm arrival c. 20 Aug 1879). `https://muse.jhu.edu/book/23823`
- **[S12]** HMDB Brick Machine Shop marker (`construction fall 1878, completed early 1879`) `https://www.hmdb.org/m.asp?m=162435` & `rutgers-december-shop-orders` (Kruesi 2 Dec 1879 order mentioning bellows table `"same as the wooden one in use"`).
- **[S13]** `rutgers-december-orders` — John Kruesi Technical Note, 20 Dec 1879 & 2 Dec 1879 street-lamp posts footnote (`Doc. 1867`) & `Orders Nos. 302–306` (2 Dec wrought-iron carbonizing chambers). `https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1867_Kruesi_NewYear_exhibit_linked.pdf#page=2`
- **[S14]** `rutgers-chronology-1871-1880` — 1871–1880 Chronology (July 19, 1880 bamboo). `https://edison.rutgers.edu/life-of-edison/chronology/1871-1880`
- **[S15]** Francis R. Upton, Laboratory Notebook `N-79-08-22:171–75` (`TAEM 35:868–70`), quoted in `Doc. 1831` footnote 2 (`140 Ω` reached after `~½ hour`). `https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf`
- **[S16]** The Henry Ford, *"Map Showing Location of Edison Buildings at Menlo Park, N.J.," circa 1880* (Edison Institute Photographs, `EI.1929.504`) & 1880 exterior photo (`artifact/361335` / `361338`, positions only — excludes Dec 1879 lamp poles).
- **[S17]** *The Papers of Thomas A. Edison, Vol. 5* chronology (`7 Oct 1879` molded-carbon-spiral start; `22 Oct 1879` first successful carbonized-thread lamp). `https://muse.jhu.edu/book/23823`
