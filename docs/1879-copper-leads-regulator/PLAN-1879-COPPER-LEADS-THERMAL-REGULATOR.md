# 1879 Copper Test Leads & Thermal Regulator — Research & Implementation Plan (v2, Source-Corrected)

**Status** · Implemented as the Tech Tree and Bulb Carousel workshop `copper-leads-1879`. [One historical source check remains before publication](#remaining-historical-source-check)\
**Tech-Tree Slot:** `col: 2, row: 1.65` · `branch: 'incandescent'` · `yearLabel: '1879'`\
**Snapshot Period:** October 1878 – April 1879 (Menlo Park pre-carbon platinum regulator work)\
**Research Date:** 10 December 2026 · **Source Verification Update:** 11 December 2026

Source IDs in brackets (e.g. `[S1]`) refer to the Source Register in Appendix B. Every claim tag is defined in §2.

---

## 0. Summary of Verification Updates (v1 → v2)

- **US 214,636 & US 214,637 Mechanisms Corrected to Patent Text:** In **US 214,636**, current-heated expansion wire *k* actuating lever *f* onto adjustable movable contact *i* to short-circuit a double platinum spiral is the primary mechanism (Fig. 1), with radiated heat as a secondary, slower mode (Fig. 2), plus optional concentric glass tubes with an alum-water jacket. In **US 214,637**, the "sealed chamber / corrugated diaphragm" framing is replaced by a vessel with circulation holes in the partition between the spiral and diaphragm chambers, where heated air (or pressure transmitted by mercury in Fig. 3) bulges a diaphragm outward to close platinum contacts alongside a secondary backup contact pair.
- **Pope 1872 Binding Posts & Sounder Nut Separated:** Pope's single-nut vibration critique applies specifically to the **sounder tension nut** (offered as an optional side task). For binding posts, Pope critiques American thumb-screw loosening and bore depth and recommends looping the wire around an upright stem, securing it with a nut + **lock-nut**, mounting with two screws through a single washer, and **soldering** connecting wires. Loop winding direction (`CW` vs. `CCW`) is explicitly tagged **Interpretive**.
- **Battery Menu & Cell Counts Grounded:** **Condit & Hanson** cells are Documented (`8` in Dec 1878; `9` and `18` post-window in July/Oct 1879). The `12` and `24` taps have no historical source and are labeled **Simulated** sandbox taps. **Bunsen cells** are tagged **Approximate (late window, Mar–Apr 1879)** based on Francis Jehl's arrival on 3 March 1879.
- **Period Readout vs. Modern Oscillograph Overlay:** Because Blondel's bifilar oscillograph (`1893`) and Duddell's oscillograph (`1897–98`) post-date 1879, the primary bench readout is a period-accurate **hand-logged resistance table** (`Documented` practice) paired with a **Thomson reflecting (mirror) galvanometer** (`Approximate`), replacing the unattested tangent galvanometer. Any live multi-trace waveform plot is explicitly labeled as an **Interpretive / Modern Diagnostic Overlay** toggle.
- **Menlo Park Building & Yard Adjusted to Oct 1878 – Apr 1879 Window:** Uses the two-story white wooden (`25 × 100 ft`, completed 25 March 1876) laboratory with ground floor (front office, partitioned library, model room, rear machine shop) and full-length upstairs laboratory (`1878 Popular Science`). Removes clapboard detailing and the boardwalk, excludes December 1879 street-lamp posts, excludes the brick machine shop until its date is verified, and keeps the Feb 1880 / Smithsonian interior photos as later reference only.
- **Trial 4 Verdict & Retrospective Evidence:** US 214,637 claims regulation was rapid enough that the eye did not perceive dimming; simulated phase-lag and flicker comparisons are labeled **Simulated / Interpretive hindsight**. **Doc. 1796** (`Aug 1879`) is labeled as **retrospective evidence**, and an **early May 1879 epilogue** documents Edison's pivot from thermal regulators to a motor-driven governor.

---

## 1. Goal & Scope

Promote the existing Tech Tree milestone **`copper-leads-1879`** (**Copper Test Leads & Thermal Regulator**, `1879`, `incandescent` branch) from a sub-step inside Menlo Park into a **dedicated, walkable 3D laboratory workshop** launched directly from the Tech Tree and Bulb Carousel—while keeping Menlo Park's existing Chapters 1–6 backward-compatible.

Consistent with every playable era in Light Explorer (`davy-1802` through `swan-1878` and `edison-1879`), the visitor spawns outdoors in **third-person view**, enters the two-story white wooden laboratory building through the front door, walks through the ground-floor rooms and up the stairs to the upstairs laboratory bench hall with an articulated third-person avatar (`ThirdPersonVisitor` + `WorkshopWalk` + `VisitorWork`), and works at four physical stations:

1. **Wire Preparation & Pope Binding-Post Bench**
2. **Regulator Assembly & Variant Bench (`Unregulated` / `US 214,636` / `US 214,637`)**
3. **Battery Bank, Thomson Reflecting Galvanometer & Hand-Logged Table (with Modern Diagnostic Trace Overlay)**
4. **Guided Trials, Freeform Sandbox & Patent Ledger**

**Scope Limit:** The historically documented activity in the window is platinum, platinum–iridium, and iridium spirals regulated mechanically, alongside early vacuum-lamp experiments starting in February–March 1879. The interactive thermal ODE and trial rubrics serve as a calibrated teaching simulation, not a reconstruction of measurements Edison recorded.

---

## 2. Evidence Discipline & Source Register

Every visible claim in the 3D scene, HUD, Patent Ledger, and simulation carries one explicit confidence tag rendered as unboxed typographic metadata with `·` separators:

- **Documented (primary):** Stated in a U.S. patent, dated Edison Papers notebook/document, or primary 19th-century publication.
- **Approximate:** Supported by a secondary/later source, or a primary source with a gap in detail.
- **Interpretive:** Plausible reconstruction of period practice or gameplay layout, not stated in a specific source.
- **Simulated:** Model parameter, physics threshold, or game rubric with no measured historical figure.

| Claim / Apparatus | Tag | Source(s) |
| :--- | :--- | :--- |
| US 214,636 title, application 14 Oct 1878, granted 22 Apr 1879 | Documented (primary) | `[S1]` |
| US 214,637 title, executed 14 Nov 1878, filed 18 Nov 1878, granted 22 Apr 1879 | Documented (primary) | `[S2]`, `[S3]` |
| 214,636: current-heated wire *k* closes lever *f* onto adjustable contact *i* to short-circuit spiral (Fig. 1) | Documented (primary) | `[S1]` |
| 214,636: radiated heat operates wire *k* (Fig. 2, noted as acting less rapidly) | Documented (primary) | `[S1]` |
| 214,636: double platinum spiral on posts; platinum, rhodium, iridium, titanium; optional alum-water jacket | Documented (primary) | `[S1]` |
| 214,637: glass vessel with iridium (or equivalent) spiral; air circulates through holes in the internal partition; bulging diaphragm closes Pt contacts + backup pair | Documented (primary) | `[S2]` |
| 214,637: separated-chamber lever variant (Fig. 3) & mercury option; claims rapid regulation with no visible dimming | Documented (primary) | `[S2]` |
| Sept 1878 notebook: heated platinum spiral expands zinc rod to regulate circuit | Documented (primary) | `[S11]` |
| Batchelor (18 Dec 1878): small Gramme matched 8 large Condit & Hanson cells | Documented (primary) | `[S8]` |
| Batchelor & Upton (14 Jan 1879): Pt & Pt–Ir resistance tables vs. Condit & Hanson cells | Documented (primary) | `[S9]`, `[S10]` |
| Doc. 1695 (1 Mar 1879): vacuum-lamp draft & patent-office model spool in vacuum | Documented (primary) | `[S4]`, `[S7]` |
| Doc. 1796 (Aug 1879, **retrospective evidence**): occluded gas cracks platinum in open air; clamping posts | Documented (primary) | `[S4]`, `[S5]` |
| Pt melting point 1,773.5 °C; Ir 2,454 °C; pure Ir best, Pt–Ir alloys next (though Ir hard to work cold) | Documented (primary / editorial) | `[S4]`, `[S26]` |
| 6–7 Apr 1879: 40-inch Pt–Ir spiral (.005 in. wire); mid-Mar 1879: up to 20 Pt lamps in parallel | Documented (primary) | `[S4]` |
| Upton used a galvanometer in shunt circuit with Daniell cells; Thomson reflecting galvanometer recollection | Documented / Approximate | `[S4]`, `[S23]` |
| Pope (27 Jul 1872): thumb-screw binding-post flaw; loop around stem + nut + lock-nut + two-screw washer + solder; double sounder nut | Documented (primary) | `[S6]` |
| Clockwise vs. counter-clockwise loop winding direction | Interpretive | — |
| Jehl joined Menlo Park 3 Mar 1879; Bunsen cells late window only | Documented / Approximate | `[S21]`, `[S22]` |
| Lab building: 25 × 100 ft, two-story, white (`Documented`), wooden (`Approximate`); completed 25 Mar 1876 | Documented / Approximate | `[S12]`, `[S13]` |
| Ground floor (front office, library, model room, rear machine shop) & full-length upstairs lab | Documented (1878 *Popular Science*) | `[S12]` |
| Stair location & exact upstairs bench coordinates | Interpretive | — |
| Office & library building beside lab (late 1878); Feb 1880 / Smithsonian prints later reference only; brick machine shop & Dec 1879 street posts excluded | Approximate / Later Ref / Excluded | `[S14]`, `[S15]`, `[S16]`, `[S24]`, `[S25]` |
| Early May 1879 epilogue: Edison adopts motor-driven mechanical governor | Documented (primary essay) | `[S18]` |
| Modern oscillograph (Blondel 1893 / Duddell 1897–98) — shown only as labeled modern overlay | Documented anachronism | `[S17]` |
| Thermal ODE time constants, gap %, chatter/melt thresholds, 6 s cycle target, step integrator, 12/24 taps | Simulated | — |

---

## 3. Third-Person Scene, Visual Theme & Spatial Layout (Oct 1878 – Apr 1879 Window)

Uses Light Explorer's shared third-person campus stack: `CampusCanvas` (`1 unit = 1 metre`), `useCampusControls`, `WorkshopWalk`, `ThirdPersonVisitor`, `walkingGrid`, and `VisitorWork`.

### 3.1 Visual Identity & Accessibility
- **Palette & Typography:** Warm 19th-century Menlo Park white-painted timber exterior and brass-and-walnut upstairs laboratory matching Light Explorer's parchment/sepia/brass visual constitution (`#f6efe0` parchment, `#3a2f21` dark walnut ink, `#b08d57` brass, `#b86f3b` copper, `#3f6e8c` slate-blue archival accents). Editorial serif titles paired with clean sans body copy and strictly `font-mono tabular-nums` for ohms, cell counts, Kelvin/Celsius, galvanometer spot deflection, and hand-logged table rows.
- **Zero-Pill & Accessibility Rules:** Confidence tags render as unboxed typographic metadata (reserving segmented pill styling strictly for interactive buttons/selectors). Honors `isSoftwareGl`, `prefers-reduced-motion`, `webglcontextlost` recovery, `>= 40px` touch targets, `focus-visible` rings, keyboard walking (`WASD` / Arrows / `E` / `Enter` / `Esc`), and zero page scrollbars.

### 3.2 Building & Yard
- **Exterior Shell:** Two-story white wooden laboratory (`25 × 100 ft`, completed 25 March 1876 `[S12]`, `[S13]`). No boardwalk, no unsupported clapboard detailing, no December 1879 street-lamp posts `[S15]`, `[S24]`, and no unverified brick machine shop `[S16]`. Optional late-1878 Office & Library building stands nearby (`Approximate` `[S14]`).
- **Ground Floor (`Documented` `[S12]`):** Front office, partitioned library, model room with glass cases, and rear machine shop—walked through before ascending the stair (`Interpretive` stair coordinate).
- **Upstairs Laboratory (`Documented` `[S12]`):** Full-length second-story bench hall lit by windows on all sides, with shelves of chemicals, tables of electrical instruments, microscopes, spectroscopes, a central galvanic battery rack, and optional mid-March 1879 parallel platinum lamps on display `[S4]`.

### 3.3 Walking & Building-Entry Flow

```text
[Menlo Park Yard (Spawn)] ──(Click / WASD / Arrows)──► [Front Door Threshold]
                                                               │
                                                [Ground Floor: Office → Model Room]
                                                               │
                                                [Stair (Interpretive) → Upstairs Lab]
                                                               │
       ┌──────────────────────────┬────────────────────┬───────┴──────────────┐
       ▼                          ▼                    ▼                      ▼
[1. Wire & Binding Bench]  [2. Regulator Bench]  [3. Battery & Test Stand]  [4. Trials & Ledger]
```

- Clicking any station or pressing **`E` / `Enter`** nearby walks the third-person visitor along the collision-free `walkingGrid` route into working stance, framing the camera over the visitor's shoulder while keeping animated hand work (`work.fitPart` / `work.handle`) visible. Pressing **`Esc`** releases focus to free walking.

---

## 4. Core Interactive Systems

### 4.1 Station 1 — Copper Test Leads & Pope Binding Posts
- **Documented Practice (Pope, 27 July 1872 `[S6]`):**
  - American-style binding posts use a thumb-screw bearing directly on the wire, tending to work loose or shear/fail to grip if the bore depth is wrong.
  - Recommended arrangement: loop the wire closely around an upright stem, clamp with a primary nut + **lock-nut**, fix the post to the base with two screws through a single washer, and **solder** connecting wires.
  - Separately, the **sounder tension nut** "ought to be double" because a single nut loosens under vibration.
  - *Context Note:* Framed as period telegraph practice (`Documented`), not as a direct log of Edison's regulator workbench.
- **Game Mechanics:**
  - Binding-Post States: `Loose / Thumb-Screw` → `Looped + Lock-Nut` → `Soldered` (`Documented`).
  - Lead Geometry & Side Task: Cut copper leads from the spool and form `Straight` or `Loop` ends (`CW` vs. `CCW` winding tension is explicitly tagged **Interpretive**). An optional **Sounder Tension Double-Nut** mini-fixture lets visitors verify Pope's vibration fix (`Documented`).
  - Vibration Slip Model (`Simulated`): Loose thumb-screw posts or straight/CCW leads slip under thermal chatter, injecting `+0.8 Ω` to `+3.5 Ω` contact-resistance spikes and orange micro-arcs.

### 4.2 Station 2 — Regulator Assembly & Variant Selector
- **Conductor Options:**
  - **Platinum** (`1,773.5 °C` melt `[S4]`, `Documented`).
  - **Platinum–Iridium** alloy (`Documented` — higher melting point and better hot results than pure platinum per Edison `[S26]` and the 6–7 April 1879 `.005 in.` spiral `[S4]`, without stating an unrecorded exact alloy melting figure; pure **Iridium** `2,454 °C` named in US 214,637 `[S2]` also noted).
- **Three Selectable Assemblies:**
  1. **Unregulated Spiral (Baseline):** Clamping-post mount (`[S5]`), demonstrating rapid current surge and fusion/cracking risk (`[S1]`, retrospective Doc. 1796 `[S4]`; sag animation `Simulated`).
  2. **US 214,636 (Current-Heated Shunt):** Double platinum spiral on posts with **current-heated expansion wire *k*** actuating lever *f* onto adjustable movable contact *i* to short-circuit the spiral (`Fig. 1`, primary `[S1]`; visual knob detailing tagged `Interpretive`). Includes toggleable **Radiated-Heat Mode** (`Fig. 2`, noted in patent as acting less rapidly `[S1]`) and optional concentric glass tubes with **alum-water jacket** (`[S1]`).
  3. **US 214,637 (Air-Expansion Diaphragm):** Glass vessel with circulation holes in the partition between chambers holding an iridium or equivalent spiral (`[S2]`). Heated air bulges a diaphragm outward to bring a platinum point on the diaphragm against a spring contact point, backed by a **secondary backup contact pair** (`[S2]`). Sandbox also unlocks the **Fig. 3 separated-chamber lever** and **mercury** variants (`[S2]`).
- **Inspection Modes:** `Assembly`, `Cutaway` (reveals partition circulation holes, flexing diaphragm, dual contacts, and wire *k* linkage), and `Thermal View` (`Simulated` color heat map).

### 4.3 Station 3 — Battery Bank, Period Readout & Physics
- **Battery Supply:**
  - **Condit & Hanson** primary cells (`Documented` `[S8]`, `[S9]`): `8` cells (`18 Dec 1878`, Documented), plus `9` (`July 1879`) and `18` (`Oct 1879`) labeled as **post-window documented references** `[S4]`; `12` and `24` taps explicitly tagged **Simulated sandbox taps**.
  - **Bunsen Cells** toggle tagged **Approximate (late window, Mar–Apr 1879)** (`[S21]`, `[S22]` — Francis Jehl arrived 3 March 1879).
- **Period-Accurate Primary Readout:**
  - **Hand-Logged Resistance & Cell Table** (`Documented` practice `[S9]`, `[S10]`): Automatically logs steady-step ohm and deflection readings into a ledger table modeled after Batchelor and Upton's 14 Jan 1879 notebooks.
  - **Thomson Reflecting (Mirror) Galvanometer** (`Approximate` `[S4]`, `[S23]`): 3D brass mirror galvanometer projecting a reflected light spot onto a graduated scale in real time (no tangent galvanometer).
  - **Modern Diagnostic Trace Overlay** (`Interpretive / Modern`, citing Blondel 1893 / Duddell 1897–98 `[S17]`): Optional HUD toggle plotting live $T_{\text{spiral}}(t)$, $T_{\text{act}}(t)$, and current $I(t)$ from a `300`-sample canvas ring buffer—explicitly separated from 1879 apparatus.
- **Two-Node Thermal Physics (`Simulated`):** Fixed-step `Δt = 0.02 s` integrator solving spiral and actuator temperatures, with all thermal time constants, screw-gap thresholds (`35%` / `65%`), and cycle periods isolated in one auditable constants file.

### 4.4 Station 4 — Guided Trials, Sandbox & Patent Ledger
- **4 Guided Trials:**
  1. *Trial 1 — Pope Binding-Post Leads:* Cut, loop, apply lock-nut & solder, pass vibration check (`Method: Documented`; `Rubric: Simulated`).
  2. *Trial 2 — Open-Air Platinum Surge:* Energize unregulated spiral (`Occluded gas / melt risk: Documented`; `Thresholds: Simulated`).
  3. *Trial 3 — US 214,636 Shunt Calibration:* Adjust movable contact *i* between premature chatter and thermal-lag meltdown (`Mechanism: Documented`; `Gap % & 6 s target: Simulated`).
  4. *Trial 4 — US 214,637 Air-Diaphragm Comparison:* Compare the perforated partition and diaphragm chamber and backup contacts against the expansion wire (`Rapid imperceptible claim: Documented [S2]`; `Comparative lag curves & verdict: Simulated`).
- **Sandbox Mode & Epilogue:** Unlocks all variants (including Fig. 2 radiated heat, Fig. 3 separated lever, and mercury), conductor options, cell-count control (with documented vs. simulated values marked), contact-gap slider (`0–100%`, `Simulated`), and thermal-lag multiplier (`0.4×–2.0×`, `Simulated`). Patent Ledger displays the Oct 1878 – Apr 1879 chronology, tags Doc. 1796 (`Aug 1879`) as retrospective evidence, and concludes with the **early May 1879 epilogue** when Edison adopted a motor-driven governor (`[S18]`). Persistence uses Light Explorer's existing `localStorage` layer + `lab-milestones` (`copper-leads-1879`).

---

## 5. Architecture & Data Strategy

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Tech Tree & Gateway Shell                                                  │
│  ├─ Tech Tree Node ('copper-leads-1879' · buildState: 'built-era')         │
│  ├─ Era Registry & Store Shell ('copper-leads-1879' view + walkable flag)  │
│  └─ Milestone & Achievement Sync ('copper-leads-1879', regulator badges)   │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ enterEra('copper-leads-1879')
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ 1879 Copper Leads & Thermal Regulator Workshop                             │
│                                                                            │
│  ┌──────────────────────────────────┐   ┌───────────────────────────────┐  │
│  │ Walkable 2-Story Menlo Shell     │   │ Coupled Physics & Reducer     │  │
│  │  • White Wooden 25×100 ft Lab    │   │  • Pope Binding-Post Model    │  │
│  │  • Yard → Ground Floor → Stairs  │   │    (Thumb/Lock-Nut/Soldered)  │  │
│  │  • Upstairs Full-Length Lab      │   │  • Two-Node Thermal ODE       │  │
│  │  • ThirdPersonVisitor & Work     │   │    (US 214,636 Fig. 1 & 2,    │  │
│  │  • 4 Framed Bench Stations       │   │     US 214,637 + Fig. 3)      │  │
│  └───────────────┬──────────────────┘   │  • 4 Guided Trials + Sandbox  │  │
│                  │                      └───────────────┬───────────────┘  │
│                  ▼                                      ▼                  │
│  ┌──────────────────────────────────┐   ┌───────────────────────────────┐  │
│  │ 3D Interactive Apparatus         │   │ Semantic HUD & Readouts       │  │
│  │  • Spool, Shears & Binding Posts │   │  • Hand-Logged Table (Primary)│  │
│  │  • US 214,636 Lever & Alum Jacket│   │  • Thomson Galvanometer Spot  │  │
│  │  • US 214,637 Glass & Diaphragm  │   │  • Modern Trace Overlay Toggle│  │
│  │  • Thomson Mirror Galvanometer   │   │  • Explicit Confidence Tags   │  │
│  │  • Cutaway / Thermal Inspection  │   │  • Timeline & May 1879 Epilog │  │
│  └──────────────────────────────────┘   └───────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Centralized Evidence & Simulation Constants:** All `Simulated` parameters (`Δt = 0.02 s`, thermal time constants, screw-gap thresholds, cycle periods, slip jitter, and sandbox `12`/`24` cell taps) reside in one auditable configuration module so automated tests can verify separation from `Documented` and `Approximate` values.
- **State Model:** Tracks `VariantId` (`'unregulated' | 'us-214636' | 'us-214637'`), `mode214636` (`'current-wire' | 'radiated-heat'`), `alumJacket`, `mode214637` (`'vessel-diaphragm' | 'separated-lever' | 'mercury'`), `ConductorId` (`'platinum' | 'platinum-iridium'`), `PostState` (`end`, `winding`, `fastener`), `BatteryConfig` (`chemistry`, `cells`), `spiralKelvin`, `actuatorKelvin`, `shuntClosed`, `backupContactClosed`, `chatterCount`, `postSlipActive`, `galvanometerSpotDeflection`, `handLoggedRows`, and `modernTraceRingBuffer`.

---

## 6. Timeline of the Window (In-HUD Reference)

| Date | Event | Tag | Source |
| :--- | :--- | :--- | :--- |
| 10 Sep 1878 | Notebook: platinum spiral expands zinc rod to control circuit | Documented | `[S11]` |
| 5–14 Oct 1878 | US 214,636 specification signed & filed | Documented | `[S1]` |
| 14–18 Nov 1878 | US 214,637 executed & filed | Documented | `[S2]`, `[S3]` |
| 18 Dec 1878 | Gramme dynamo vs. 8 large Condit & Hanson cells note | Documented | `[S8]` |
| 14 Jan 1879 | Batchelor & Upton Pt / Pt–Ir resistance tables vs. C&H cells | Documented | `[S9]`, `[S10]` |
| 19 Jan 1879 | Experiments on heated wires begin (occluded gas) | Documented | `[S20]` |
| 22 Feb – 1 Mar 1879 | Patent-office model spool in vacuum; Doc. 1695 draft patent | Documented | `[S4]`, `[S7]` |
| 3 Mar 1879 | Francis Jehl joins Menlo Park | Documented | `[S21]` |
| Mid-Mar 1879 | Up to 20 platinum lamps wired in parallel on Gramme dynamo | Documented | `[S4]` |
| 6–7 Apr 1879 | 40-inch Pt–Ir spiral (`.005 in.` wire) notebook entry | Documented | `[S4]` |
| 21 Apr 1879 | US 227,229 (platinum vacuum treatment) filed | Documented | `[S19]` |
| 22 Apr 1879 | US 214,636 & US 214,637 granted | Documented | `[S1]`, `[S2]` |
| Early May 1879 | Epilogue: thermal regulators abandoned for motor-driven governor | Documented | `[S18]` |

Doc. 1796 (Aug 1879) sits outside the window and is displayed in the Patent Ledger strictly as **retrospective evidence**.

---

## 7. Verification

1. **Unit & Physics Tests:** Pope post transitions (`Loose` → `Lock-nut` → `Soldered`) and slip conditions for `Loose` and `CCW` states; two-node ODE convergence; chatter vs. melt bounds across `US 214,636` and `US 214,637`; `walkingGrid` reachability from `yard` → `ground floor` → `stair` → `upstairs` benches.
2. **Evidence & Label Audit:** Every numeric simulation constant centralized and tagged `Simulated`; cell-count control marks `8 / 9 / 18` accurately vs. `12 / 24` Simulated sandbox taps; Thomson reflecting galvanometer tagged `Approximate`; modern trace overlay tagged `Interpretive / Modern`; no tangent galvanometer, clapboard, boardwalk, or Dec 1879 lamp posts appear in the window.
3. **Build Verification:** Full TypeScript check, ESLint, and Next.js production build.

**Local verification · 11 December 2026.** All 161 tests passed, including checks for station routes in both directions, both thermal nodes, the four trials, persisted progress and legacy Menlo access. Chromium runs exercised both gateway entrances, the sandbox controls, mobile keyboard interaction, reload and WebGL context restoration. TypeScript and the production build passed. ESLint reported 16 existing warnings and zero errors. The workshop source register lives in `src/data/regulator-era.ts`, with the thermal constants and regression tests in `src/components/light-explorer/scene/regulator/`.

### Remaining historical source check

- [ ] Compare John Casale’s transcription of Franklin L. Pope’s binding-post and sounder instructions with the original article beginning on p. 385 of *The Telegrapher*, 27 July 1872. The digitized volume skips that page, so the workshop currently cites the transcription listed in Appendix B (`[S6]`).

---

## Appendix A — Change Log (v1 → v2)

| # | v1 Claim | Verification Finding | v2 Correction |
| :-- | :--- | :--- | :--- |
| 1 | Pope critiques single-nut "American style" binding posts | Single-nut complaint is about the **sounder tension nut**; binding-post flaw is thumb-screw loosening, bore depth, and washer design `[S6]` | Separate binding-post design (loop, nut, lock-nut, two-screw washer, solder) from optional sounder double-nut side task |
| 2 | Clockwise loop "historically sound per Pope" | Winding direction not specified in `[S6]` | Tag `CW` vs. `CCW` as `Interpretive` |
| 3 | 214,636 "expands an auxiliary rod/wire" | Wire *k* is current-heated (Fig. 1); radiated heat (Fig. 2) is secondary and slower `[S1]` | Model both modes accurately + alum-water jacket option |
| 4 | 214,636 brass lever, knurled micrometric screw | Patent specifies only lever *f* and movable/adjustable contact *i* `[S1]` | Tag visual knob detailing `Interpretive` |
| 5 | 214,637 "sealed chamber, corrugated diaphragm, presses upward" | Air circulates between chambers through a perforated partition. The diaphragm bulges outward. A backup contact pair is present `[S2]` | Rewrite mechanism; unlock Fig. 3 separated lever & mercury in Sandbox |
| 6 | 214,637 slower than 214,636 | Patent claims rapid regulation with no visible dimming `[S2]` | Mark phase-lag comparison `Simulated` |
| 7 | Calibrated regulators suffered inherent flicker | Patents claim imperceptible cycling `[S2]`; flicker/failure narrative is hindsight | Mark comparative flicker diagnostic `Interpretive` |
| 8 | "Live oscillograph" on 1879 bench | Oscillograph dates to Blondel (1893) / Duddell (1897–98) `[S17]` | Primary readout = hand-logged table; trace = `Interpretive / Modern` overlay |
| 9 | "Tangent galvanometer" | Upton used a galvanometer `[S4]`; Jehl recalled Thomson reflecting type `[S23]` | Use Thomson reflecting galvanometer (`Approximate`) |
| 10 | Condit & Hanson / Bunsen cells | C&H documented `[S8]`, `[S9]`; Bunsen only from 3 Mar 1879 `[S21]` | Keep C&H; restrict Bunsen to late window |
| 11 | Cell counts `8 / 12 / 18 / 24` | `8` (`Dec 1878`), `9` (`Jul 1879`), `18` (`Oct 1879`) documented; `12 / 24` unsourced `[S4]`, `[S8]` | Simulated control with documented vs. post-window vs. Simulated tags |
| 12 | Doc. 1796 inside window | Dated August 1879 `[S4]` | Tag as retrospective evidence only |
| 13 | Lab "clapboard," "two-story" | White and two-story `[S12]`; wooden `[S13]`; clapboard unsupported | White, two-story, wooden (`Approximate`) |
| 14 | Boardwalk on the yard | No source | Remove |
| 15 | Direct upstairs spawn / omission of ground floor | Ground floor is office, library, models, machine shop; upstairs is the lab `[S12]` | Route walk from yard → ground floor → stairs (`Interpretive`) → upstairs lab |
| 16 | Lamp posts in yard | Street-lamp posts ordered early Dec 1879 `[S15]`, `[S24]` | Exclude |
| 17 | Brick machine shop in yard | Date unverified `[S16]` | Exclude until dated |
| 18 | Upstairs bench coordinates | Not recorded | Tag `Interpretive` |
| 19 | Feb 1880 interior photo as the bench | Feb 1880 is after the window `[S14]` | Later reference only |
| 20 | "Pt–Ir slightly higher ceiling" | Edison says Ir and Pt–Ir give higher melt & better results; ceiling unquantified `[S4]`, `[S26]` | Reword without inventing an exact ceiling |
| 21 | Doc. 1695 says Pt–Ir "winds on a small spool" | Doc. 1695 is a draft; 40-in. `.005 in.` Pt–Ir spiral is April notebook `[S4]` | Attribute correctly |
| 22 | Trial 4 verdict as a historical finding | Simulated | Mark `Simulated` |
| 23 | May 1879 pivot omitted | Edison shifted to motor governor in early May 1879 `[S18]` | Add early May 1879 epilogue |

---

## Appendix B — Source Register

- **[S1]** US Patent 214,636, *Improvement in Electric Lights*, T. A. Edison, granted 22 Apr 1879. `https://patents.google.com/patent/US214636`
- **[S2]** US Patent 214,637, *Improvement in Thermal Regulators for Electric Lights*, T. A. Edison, granted 22 Apr 1879. `https://patents.google.com/patent/US214637`
- **[S3]** Edison Papers, Patent Record PAT214637 (executed 14 Nov 1878, filed 18 Nov 1878, issued 22 Apr 1879). `https://edisondigital.rutgers.edu/patents/document/PAT214637`
- **[S4]** *The Papers of Thomas A. Edison: Research to Development at Menlo Park, January 1879–March 1881* (Johns Hopkins University Press, 2004). `https://muse.jhu.edu/book/23823`
- **[S5]** Edison, *Heating Metals in Vacuo by the Electric Current* (AAAS, 1880). `https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6114431/`
- **[S6]** Franklin L. Pope, *Relays, Keys, Registers and Sounders*, *The Telegrapher*, 27 Jul 1872. The printed index to volume VIII lists the article on p. 385. John Casale transcribed the text from the Western Union Archives. [Volume index](https://archive.org/details/the-telegrapher-vol-8/page/n9/mode/1up) · [Transcription and figures](https://www.telegraph-history.org/pope-articles/)
- **[S7]** Charles Batchelor, Technical Note MBN003099C (22 Feb 1879). `https://edisondigital.rutgers.edu/document/MBN003099C`
- **[S8]** Charles Batchelor, Technical Note MBN004010 (18 Dec 1878). `https://edisondigital.rutgers.edu/document/MBN004010`
- **[S9]** Charles Batchelor, Technical Note NS79AAD (14 Jan 1879). `https://edisondigital.rutgers.edu/document/NS79AAD`
- **[S10]** Edison Papers, *Research to Development*, 14 Jan 1879 entry (Upton tests & Batchelor tables, same volume as `[S4]`).
- **[S11]** Edison Notebook, *Electric Lighting: Subdivision*, 10 Sep 1878 (Doc. 1426). `https://edison.sas.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1426_ELSubdivision_9-10-78_linked.pdf`
- **[S12]** Edison Papers, *Building the Lab* (includes 1878 *Popular Science* description). `https://edison.sas.rutgers.edu/life-of-edison/biographical-essays/factory/building-the-lab`
- **[S13]** Center for Land Use Interpretation, *Edison's Menlo Park Lab* (Summer 2004). `https://www.clui.org/newsletter/summer-2004/edison%E2%80%99s-menlo-park-lab`
- **[S14]** The Henry Ford dates the Menlo Park Office and Library to late 1878. Its photograph of Edison and his employees in the laboratory, artifact 255776, dates to 22 Feb 1880. [Edison at Work, building descriptions](https://www.thehenryford.org/visit/venues/greenfield-village/edison-at-work) · [Interior photograph](https://www.thehenryford.org/collections/explore/artifact/255776)
- **[S15]** The Henry Ford, 1880 Menlo Park exterior photo with globe posts (`361338`). `https://www.thehenryford.org/collections/explore/artifact/361338`
- **[S16]** Historical Marker Database, Menlo Park brick machine shop marker. `https://www.hmdb.org/m.asp?m=162435`
- **[S17]** Ginoux & Lozi, *Blondel et les oscillations auto-entretenues* (`arXiv:1409.2895`, `https://arxiv.org/pdf/1409.2895`) & Whipple Museum Duddell oscillograph (`9966`, `https://collections.whipplemuseum.cam.ac.uk/objects/9966`).
- **[S18]** Edison Papers, *Research to Development*, essay *April–June 1879* (May 1879 motor governor). `https://muse.jhu.edu/books/9781421412856/9781421412856-11.pdf`
- **[S19]** US Patent 227,229, T. A. Edison, filed 21 Apr 1879. `https://patents.google.com/patent/US227229`
- **[S20]** Edison Papers, *Research to Development* chronology (19 Jan 1879). `https://muse.jhu.edu/books/9781421412856/9781421412856-6.pdf`
- **[S21]** Edison Papers, *Research to Development*, index & Jehl testimony reference (Jehl starts 3 Mar 1879). `https://muse.jhu.edu/book/23823`
- **[S22]** Francis Jehl, *Menlo Park Reminiscences*, vol. 1. Jehl recalls Bunsen cells supplying experiments. Exact placement in this workshop is approximate. `https://archive.org/details/menlo-park-reminiscences-vol-1-of-3-by-francis-jehl?q=Bunsen`
- **[S23]** Francis Jehl, *Menlo Park Reminiscences*, vol. 1. Jehl quotes Upton on setting up a Thomson reflecting galvanometer and standardizing it with Daniell cells. This is later testimony. `https://archive.org/details/menlo-park-reminiscences-vol-1-of-3-by-francis-jehl?q=Thomson+reflecting`
- **[S24]** Edison Papers, Doc. 1867 footnote (Kruesi order of 2 Dec 1879 for street lamp posts). `https://edison.sas.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1867_Kruesi_NewYear_exhibit_linked.pdf`
- **[S25]** Smithsonian NMAH, Hammer Collection, *Interior of Edison's laboratory, Menlo Park, New Jersey*, ref3846 (AC0069-0000019). The collection dates the photoprint to 1880. [Museum record](https://www.si.edu/object/archives/components/sova-nmah-ac-0069-ref3846) · [Collection inventory, PDF page 85](https://sirismm.si.edu/EADpdfs/NMAH.AC.0069.pdf#page=85)
- **[S26]** *The Papers of Thomas A. Edison: The Wizard of Menlo Park, 1878* (JHU Press), iridium & Pt–Ir alloys statement. `https://muse.jhu.edu/pub/1/oa_monograph/chapter/974261`

**Implementation source check · 11 December 2026.** The drawings and specifications place the US 214,637 circulation holes in the internal partition. Jehl’s digitized memoir supports the later instrument and battery recollections. The Smithsonian dates its interior print to 1880, after the workshop window.
