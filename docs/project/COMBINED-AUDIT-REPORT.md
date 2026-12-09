# Light Explorer — Combined Historical, Code & Visual Audit Report

**Audit Date:** 2026-12-08  
**Scope:** Full static codebase & historical-documentation audit (`src/`, `docs/`, `public/`, root configs) combined with live browser visual inspection across the Gateway (`/`) and all 9 playable eras in Chrome (`1440×897` desktop + `360×780` narrow viewport checks), runtime console/network telemetry, and build verification.  
**Repository Mode:** Audit only — no application source files were modified.

---

## 1. Build, Test, Lint & Runtime Baseline

| Check | Outcome | Observed Details |
| --- | --- | --- |
| `bun test src` | **74 pass, 0 fail** | 11 test files, `2.17s` |
| `bunx tsc --noEmit` | **Exit 0** | 0 TypeScript errors |
| `bun run lint` (`eslint --cache src`) | **Exit 0 (16 warnings)** | Hook dependencies and unused variables in `CameraDirector.tsx`, `LangmuirCameraDirector.tsx`, `LaboratoryRuntime.tsx`, `CoachMarks.tsx`, `useCampusWalker.ts`, `tungsten/` primitives/atmosphere/furnace, `use-toast.ts`, `langmuir-physics.ts`, `features.ts` |
| `bun run build` (`next build`) | **Exit 0 (`1m59s`)** | Static prerendered output for `/`, `/_not-found`, `/sitemap.xml` |
| Live Browser Network | **95 / 95 OK (`200`/`304`)** | 0 failed requests and 0 404s across Gateway + all 9 eras |
| Live Browser Console | **0 JS errors** | Non-fatal warnings: `THREE.Clock` deprecated (multiple mounts), 26× `THREE.Material: parameter 'bumpMap' has value of undefined`, and 7× `THREE.WebGLRenderer: Context Lost` when unmounting between eras |
| `git status -sb` | Clean `main...origin/main` + untracked `src/graphify-out/` | Only pre-existing `src/graphify-out/cache/stat-index.json` left untracked; `.next/standalone/` updated by `bun run build` |

---

## 2. Cross-Cutting Findings (Visual + Architectural / Documentation)

### A. Cross-Cutting Visual & UX Defects

1. **Gateway Cards Clip Era Descriptions (`line-clamp-2`):**
   - `src/components/light-explorer/gateway/TimelineGateway.tsx:418` applies `line-clamp-2` to `era.historicalSummary`.
   - Visually observed mid-sentence truncation on **7 of 9** Gateway cards at `1440×897`: `1904`, `1913`, `1936`, `1938`, `1959`, `1962`, and `1980` (`1879` and `2000` fit within 2 lines).
2. **Gateway Mobile/Touch Emulation Suspense Flash:**
   - Switching to mobile/touch emulation (`360×780`, touch/mobile flags) triggered a Suspense/SSR fallback flash displaying the SEO `SemanticContent` article behind the Next.js `N` badge before WebGL2 re-initialized the Gateway carousel.
3. **Header / Left-Drawer Collision in 1904 & 1913 Free-Lab Views (Desktop High Severity):**
   - `src/components/light-explorer/scene/edison/EdisonFactory.tsx:257-280` renders `CampusHeader` at `position="top-20 z-[45]"`, overlapping fixed `z-40` left experiment panels:
     - **1904 Tungsten** (`src/components/light-explorer/ui/tungsten/TungstenPowerPanel.tsx:205`): floating `Walk` and `Build a paste-filament lamp` header buttons overlap the top-left badge and title of `Power the lamp`. (`TungstenVacuumPanel.tsx:36` uses the same `bottom-[4.25rem]` + `z-40` layout without a top clearance offset.)
     - **1913 Langmuir** (`src/components/light-explorer/ui/langmuir/LangmuirGasPanel.tsx:55` & `LangmuirPowerPanel.tsx:175` at `sm:top-36`): `Gas Purification & Fill Manifold` / `Test & Photometry Bench` titles and `Walk` / `Build a prototype lamp` / `Exhibit notes` buttons cover the top of `EXPERIMENT · ATMOSPHERE` and `EXPERIMENT · POWER` drawers, obscuring `"Inside the bulb, 1913"`, the close `×` button, and the top instructional line.
4. **Doorway-Sign Arrival Framing Collisions:**
   - **1904 (`Photometry Hall`)** and **1913 (`Wire & Tool Shop`)**: Camera transitions to benches/rooms spawn behind the overhead 3D doorway signboard, putting a large blurred `"hotometry Hall"` or `"Wire & Tool Shop"` banner across the frame while HUD headings overlap wall plaques (`"Test & Photometry Bench"` over `"Archive Corner"` / `"GE RESEARCH · 1900–1955"` and `"Campus Map"` overlapping the right end of `"Test & Photometry Bench"`).
5. **Reused Mid-Century Yard/Room Template & 1910s Avatar Rig:**
   - **1936**, **1938**, and **1959** reuse the identical 3-building brick yard geometry (changing only doorway signboards and mini-map tags) and identical sparse green-wainscot Free-Lab room with a visible left wall-corner floor seam bleed in both day and night modes.
   - **1962 HID**, **1980–89 Terneuzen CFL**, and **2000–2013 LED** campuses still render the early-1900s vest-and-flat-cap character rig as the player avatar.
6. **Rapid Action / Night Toggle Station Exit in 1980 & 2000:**
   - In **1980 (`SL-18 Test & Spec Bench`)** and **2000 (`White-Light Conversion Bench`)**, triggering `Cutaway` / `Switch to night` alongside panel updates caused the station mode to exit back to room walking mode (`1971 Hall 3 · Test & Fit Wing` in 1980; `Anan Nitride & White-Light Hall` facing a brown void in 2000).

### B. Cross-Cutting Static, Historical, Reporting & SEO Gaps

- **Missing Shift Achievements (`shift-1904`, `shift-1913`):** `src/components/light-explorer/scene/edison/EdisonFactory.tsx:66-70` unlocks only `shift-1936`, `shift-1938`, and `shift-1959`; `src/lib/achievements.ts` contains no `shift-1904` or `shift-1913` entries.
- **Exported Lab Report Restricted to 1879:** `src/lib/experiment-report.ts:16-95` and `src/components/light-explorer/ui/Dialogs.tsx:533-570` generate and download reports exclusively for 1879 Menlo Park (eras 2–9 have no report export).
- **Documentation & Review Backlog Items:**
  - `README.md:3-75` still states *"Step into eight working laboratories"*, omits `led-era` (`src/data/led-era.ts`, `src/components/light-explorer/scene/led/`), and lists `npm` commands rather than `bun test src` (open item #7 in `docs/project/REVIEW-FINDINGS.md`).
  - `docs/project/REVIEW-FINDINGS.md` items #1–#5 are resolved; **#6 (no `.github/workflows/` CI workflow)** and **#7 (README `npm` vs `bun`)** remain open.
- **Incomplete SEO Coverage Across All 9 Eras:**
  - `src/data/seo.ts:20-38` keywords stop at 1959 Quartzline.
  - `src/components/light-explorer/seo/SemanticLayer.tsx:271-286` `Lighting eras` prose section stops at 1960s HID (visually verified in the live `Text guide` dialog that the opening overview mentions all 9 eras, leaving only the lower section incomplete).
  - `src/components/light-explorer/seo/JsonLd.tsx` sets `about.name` to the 1879 lamp only, and `src/app/sitemap.ts` exposes only `/`.

---

## 3. Era-by-Era Combined Breakdown (Historical/Code + Visual)

### 1. 1879 Menlo Park Carbon-Filament Lamp (`menlo`)
- **Historical / Code Gaps:**
  - `docs/1879-menlo-park/EDISON-1879-IMPROVEMENTS-V3.md:42` leaves one archival checkbox open: locate the drawing referenced by the November 24 order (December 22 *Sun* account unverified).
- **Visual Checks (`1440×897` & `360×780`):**
  - Welcome modal, Menlo Park yard, Upstairs Test Bench (`Assembly`, `Part pins`, `Night` mode, `Laboratory Notebook`, `Menlo Park campaign`, and `Achievement cabinet` showing `7 OF 34 DISCOVERED`) render cleanly on desktop.
  - **Campus SVG Label Overlap (`src/components/light-explorer/scene/menlo/MenloHud.tsx:27-38`):** `"Machine Shop"` extends past the shop rectangle into `Christie Street`, and `"Main Lab"` touches/overlaps `"Blacksmith Shed"`.
  - **Disassemble Clipping:** In `Disassemble` + `Part pins`, the raised glass bulb envelope and `+` pin rise into the top pill bar (`Lamp inspection & test bench` / `Part pins` / `Bench objects`) and clip at the top viewport edge.
  - **`360×780` Mobile Crowding:** With `Power experiment` open at the Test Bench, stacked header chips and the drawer cover ~85% of the viewport (hiding the 3D lamp), and the bottom `ModeBar` overflows horizontally with its leftmost button clipped behind the Next `N` badge.

### 2. 1904 Just & Hanaman Tungsten Lamp (`tungsten` / Újpest)
- **Historical / Code Gaps (Large Unimplemented Backlog):**
  - All 9 sections in `docs/1904-tungsten/TUNGSTEN-1904-IMPROVEMENTS.md:1-198` remain unbuilt:
    - `DepositionBench` is a passive 3-stage viewer rather than an interactive HUP 34,541 reactor chamber;
    - No `Steam + H₂` decarburization step in `src/components/light-explorer/scene/edison/campus-scenarios.ts:103-106`;
    - Static `PhotometryDisplay` (`Workshop.tsx:106-131`);
    - No `Html` part pins or focus tour highlights despite `TW_LOCAL_CENTERS` in `tungsten/lamp/shared.tsx:25-28`;
    - No prop inspection cards; no `110 V` / `Overload` presets in `TungstenPowerPanel`;
    - No 1911 Mazda B comparison toggle at bench `0`; no multi-chapter 1904 campaign or Fragile Bench.
  - Missing `shift-1904` trophy.
- **Visual Checks (`1440×897`):**
  - **Bottom Bar Overflow (`src/components/light-explorer/ui/tungsten/TungstenModeBar.tsx:24`):** 15 buttons force a horizontal scrollbar even on `1440px` desktop, clipping `"Assembly"` (`"ssmbly"`) behind the `N` badge on the left while pushing `"Vacuum bench"` and `"1910–1912 comparison"` off-screen right (and hiding `Assembly`/`Cutaway`/`Disassemble`/`X-Ray` when scrolled right).
  - **Header / Power Collision:** `Walk` and `Build a paste-filament lamp` overlap the top-left of `Power the lamp`.
  - **Yard & Room Issues:** Yard `"Glass, Sealing & Vacuum"` sign text sits right against its border; floating 3D `"Inspect bench"` label overlaps the top of `JustHanamanLamp`; clicking `"Deposit tungsten"` (`1904 patent bench`, stage 2 of 3) produces only a faint glow with minimal visible vapor/particle feedback.
  - `1910–1912 comparison` exhibit, `Sinter game` brick furnace, `OSRAM` photometry bench, and Night lighting render cleanly.

### 3. 1913 Langmuir Gas-Filled Lamp (`langmuir` / Schenectady)
- **Historical / Code Gaps:**
  - Missing `shift-1913` achievement. Minor unused lint symbols (`LANGMUIR_TOUR_STOPS` in `src/lib/store/slices/features.ts`, `fill` parameter in `src/lib/langmuir-physics.ts`).
- **Visual Checks (`1440×897`):**
  - **Left Drawer Overlap (`Gas` & `Power`):** `Gas Purification & Fill Manifold` / `Test & Photometry Bench` headings and `Walk` / `Build a prototype lamp` / `Exhibit notes` buttons sit directly over the left panel's header, close `×` button, and top copy.
  - **Yard Mini-Map & Timeline Labels:** Top-right mini-map amber dots cluster on top of the `"LAB"` building label; left timeline shows two consecutive bare `"1913"` pills.
  - **Doorway Arrival & Plaques:** Switching to `Winding game` arrives behind `"Wire & Tool Shop"` overhead banner; `"Archive Corner"` / `"GE RESEARCH · 1900–1955"` plaques mount across window mullions and collide behind HUD titles.
  - Lit `2874 K` nitrogen-filled coiled tungsten lamp renders cleanly in `Cutaway + Night`.

### 4. 1936 Coiled-Coil Incandescent Lamp (`incandescent-era`)
- **Historical / Code Gaps:**
  - `src/lib/coiled-coil.ts:3` carries an explicit shortcut comment: `// shortcut: illustrative radii and turn counts, use artifact measurements for a scale replica.`
  - Welcome modal tells users to *"click a part to inspect it"*, but Free Lab (`Assembly`, `Cutaway`, `Disassemble`, `X-Ray`, `Coil comparison`) has no per-part inspector or clickable component breakdown.
- **Visual Checks (`1440×897`):**
  - Bottom mode bar fits `1440px` without overflow; `Compare the coils` (`DOUBLE COIL`, `103%` relative light per watt) and `Cutaway + Night` glow render cleanly.
  - Room walls are bare aside from one clipped placard at the far right edge, and bench dial gauges lack scale markings.

### 5. 1938 Commercial Fluorescent Lamp (`fluorescent`)
- **Historical / Code Gaps:**
  - `src/components/light-explorer/scene/fluorescent/FluorescentLaboratory.tsx` is a standalone bench room with no per-part `Inspector` or clickable component selection.
- **Visual Checks (`1440×897`):**
  - Shared yard signboard `"Phosphor & Materials Shop"` touches/overflows its right plaque border.
  - Free-Lab left wall corner exhibits a floor-seam gap bleeding black (day) or pale blue-grey sky/backdrop (night).
  - Orange glowing cathode preheat, `Mercury discharge running` (`≈900 lm · 60 lm/W · 63 V across the lamp`), violet `253.7 nm` UV arc line, and green phosphor illumination render cleanly in `Cutaway + Night`.

### 6. 1959 GE Quartzline Tungsten-Halogen Lamp (`halogen`)
- **Historical / Code Gaps:**
  - `src/components/light-explorer/scene/halogen/HalogenLaboratory.tsx` has no per-part `Inspector` or clickable component selection and only switches between `'baseline'` (inert argon) and `'iodine'` (iodine + argon).
- **Visual Checks (`1440×897`):**
  - Shared yard right building sign `"Tungsten Coil & Lead S..."` extends past its signboard border; Free-Lab shares the bare room walls and left-corner floor seam bleed.
  - Tall `GE Quartzline test bench` right drawer shows a scrollbar and overlaps the right ceramic terminal and power block on the bench; energized `Cutaway + Night` coil and spacers render cleanly.

### 7. 1962–1965 High-Intensity Discharge (`hid` / Nela Park & Niskayuna Annex)
- **Historical / Code Gaps:**
  - Thorough source-backed implementation (`Campaign`, `Campus Records` with `Documented` / `Approximate` / `Interpretive` / `Simulated` labels). Uses the early-1900s avatar rig outdoors.
- **Visual Checks (`1440×897`):**
  - Dedicated Georgian quadrangle architecture and reflecting pool, clear Nela Park schematic SVG map, Lucalox 589 nm sodium self-reversal spectrum curve, functional 7-part `Lamp parts` focus zoom with source links, and golden-sodium Night Yard Floodlight render without HUD overlap.

### 8. 1980–1989 Philips SL-18 Compact Fluorescent (`cfl` / Terneuzen)
- **Historical / Code Gaps:**
  - Clear provenance separation in `PL-Line Engineering Desk` (`1986 TU/e` thesis vs. integral `SL-18`) and Kadaster-backed site layout; retains early-1900s avatar rig outdoors/indoors.
- **Visual Checks (`1440×897`):**
  - Terneuzen yard, Kadaster SVG map, dual 75 W GLS vs. SL-18 test bench (`Steady discharge 100%`), `520 g` Household Holder Fit Station, and 10-part cutaway revealing the magnetic choke inside the housing render well.
  - Minor sign tightness on `src/components/light-explorer/scene/cfl/CflFloor.tsx:162`: `"PL-LINE THESIS (NOT SL-18 PLAN)"` has its closing `)` touching the right border.
  - Rapid control + Night/Cutaway interaction in `SL-18 Test & Spec Bench` returned to `1971 Hall 3` walk mode.

### 9. 2000–2013 LED General Lighting (`led` / Anan Reconstruction & DOE L Prize Annex)
- **Historical / Code Gaps / Code Defects:**
  - `src/components/light-explorer/scene/led/LedHud.tsx:516` hardcodes `dimmer` to `1` in `ledThermalStatus`.
  - `src/components/light-explorer/scene/led/LedPackage.tsx:359-422` maps a direct 3D click on the right 2012 A19 dome to `'optics'` instead of `'phosphor'`.
- **Visual Checks (`1440×897` & `360×780`):**
  - **Heatsink Toggle Active State (`src/components/light-explorer/scene/led/LedHud.tsx:683-685`):** Button uses `aria-pressed={heatsinkMounted}`, highlighting `"Remove heat sink (sim)"` in active blue while the heat sink is installed (`62 °C`), rather than highlighting when heat sink removal is active.
  - **Campus Map SVG Label Fit:** `"OFF-SITE DOE ANNEX"` touches both edges of its amber box; `"PHOSPHOR PLANT"` extends slightly past its grey box edge.
  - **Directional Yard Dark Pad:** Before energizing the yard luminaire at night, the target projection disc renders as a dark circle on the white walkway.
  - **Station Exit on Night Toggle:** Clicking `Switch to night` in `White-Light Conversion Bench` dropped out of station focus to hallway walk mode facing an empty brown region.
  - `Two-Flow MOCVD & Bright Blue Emitter` (5-layer GaN stack + reactor glow), `White-Light Conversion Bench` spectrum graph, `Explode A19 stack`, `2011 Entry` (`9.7 W`, `910 lm`, `93.4 lm/W`, `2727 K · CRI 93`) vs `60 W` Photometric Bay, and `360×780` responsive stacking all render cleanly with zero desktop HUD overlap (and clean mobile wrap above the canvas).

---

## 4. Scope Boundaries & Priority Risks

- **What was skipped / not run end-to-end:** Narrow `360×780` mobile checks were run on Gateway (`/`), 1879 Menlo Park, and 2000 LED, not repeated on every intermediate era (`1904`–`1980`); guided multi-step assembly playthroughs (`Build a lamp`) were not run to completion across 1904/1936/1959/1962/1980 in the live browser (covered by the 74 automated tests). Pre-existing `src/graphify-out/` remains untracked on disk and `.next/standalone/` holds the fresh build output.
- **Highest-priority risks to fix first:**
  1. Left-drawer collisions behind `CampusHeader` in **1904 Power** and **1913 Gas/Power** (obscures drawer headers and close buttons on desktop).
  2. **1904** 15-button bottom `TungstenModeBar` clipping `"Assembly"` and `"1910–1912 comparison"` at `1440px`.
  3. **1980 & 2000** test-station unfocusing back into room walk mode when toggling Night/Cutaway controls.
  4. Unbuilt 1904 HUP 34,541 deposition/decarburization backlog (`docs/1904-tungsten/TUNGSTEN-1904-IMPROVEMENTS.md`), missing `shift-1904`/`shift-1913` achievements, 1879-only lab report export, and 7-of-9 Gateway card summary truncations (`line-clamp-2`).
