# Tech Tree Gateway — Implementation Reference

**Status:** Implemented and verified (tests, typecheck, lint, production build)  
**Default Gateway View:** Tech Tree (`Carousel` remains available via top-bar switcher)  
**Default Progression Mode:** Campaign (starts with `1879` unlocked and downstream eras locked; `Free Roam` toggle unlocks all eras)

---

## 1. Design Goals & Historical Rationale

Light Explorer spans nine playable 3D laboratories from 1879 to 2012. A linear timeline made the `1962` HID, `1980` CFL, and `1962–2012` LED eras appear sequential—causing confusion as to why 1962 HID and 1980 CFL workshops did not feature LED lighting.

The Tech Tree solves this by modeling electric lighting as a **three-branch directed acyclic graph (DAG)** rooted directly at **`1879` Edison Menlo Park** (with pre-1879 carbon-arc experiments documented as a precursor note inside `1879` rather than an unbuilt standalone era):

1. **Thermal Incandescence (`#b0761c`):**  
   `1879` Edison Menlo Park → `1904` Just & Hanaman Tungsten → `1913` Langmuir Gas-Filled → `1936` Coiled-Coil Incandescent → `1959` GE Quartzline Halogen
2. **Gas & Arc Discharge (`#3f6e8c`):**  
   `1913` Langmuir Gas-Filled → `1938` Commercial Fluorescent → forks to `1962` HID (Multi-Vapor & Lucalox) and `1980` Philips SL-18 CFL
3. **Solid-State LED (`#1f7a9c`):**  
   Forks at the **`1962` column** alongside HID (`1962` GaAsP Visible Red Indicator → `1993` Bright InGaN/GaN Blue → `1996` YAG Phosphor White → `2000–2012` LED General Lighting & L Prize). All four Solid-State nodes launch into the real LED 3D Campus and track chapters 1–6.

---

## 2. Architecture & File Map

### Data & Progression Logic
- [src/data/tech-tree.ts](file:///home/ali-gohar/light-explorer/src/data/tech-tree.ts)
  - Exports `TECH_BRANCHES`, `TECH_NODES` (12 nodes), `TECH_NODE_MAP`, and `TECH_EDGES`.
  - Each `TechNode` specifies `id`, `eraId` (matching `EraId` / `LightEra['visual']`), optional `ledChapter`, grid coordinates (`col`, `row`), `prerequisites`, `researchAchievements`, optional `researchLedChapters`, historical/parallel/precursor notes, and `icon`.
- [src/lib/tech-tree.ts](file:///home/ali-gohar/light-explorer/src/lib/tech-tree.ts)
  - `resolveTechTreeStatuses(unlockedAchievements, ledCompletedChapters, freeRoam)` computes `'locked' | 'available' | 'researched'` per node.
  - `isNodeResearched` checks matching achievement unlocks in [src/lib/achievements.ts](file:///home/ali-gohar/light-explorer/src/lib/achievements.ts) (`shift-1879`, `sinter-won`/`drawn-wire`/`tour-1904`, `gas-recipe-win`/`coil-wound`/`tour-1913`, `shift-1936`/`photometry-1936`, `shift-1938`/`photometry-1938`, `shift-1959`/`comparison-1959`, `shift-1962`/`tour-1962`, `shift-1980`/`tour-1980`, `campaign-2000`) and LED chapter completion (`le-led-campaign-v1` via [src/components/light-explorer/scene/led/led-campaign.ts](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/led/led-campaign.ts)).
  - `isEraAccessible(eraId, statuses, freeRoam)` keeps Campaign locking consistent across both the Tech Tree and the Bulb Carousel.
  - Persists user gateway preferences (`gatewayView`, `freeRoam`) in `localStorage` under `le-tech-tree-v1` (`readTechTreePrefs` / `saveTechTreePrefs`).
  - Passes target LED chapter selection across the gateway → campus transition via `sessionStorage` key `le-led-target-chapter` (`setPendingLedChapter` / `consumePendingLedChapter`).
- [src/lib/tech-tree.test.ts](file:///home/ali-gohar/light-explorer/src/lib/tech-tree.test.ts)
  - Unit tests verifying DAG integrity, fresh Campaign locks at `1879`, parallel `1938 → (1962 HID, 1980 CFL, 1962 Red LED)` branching, LED chapter milestone unlocks, and `freeRoam` bypass behavior.

### Game-Themed UI & Artwork
- [public/tech-tree/drafting-board-bg.jpg](file:///home/ali-gohar/light-explorer/public/tech-tree/drafting-board-bg.jpg) — Warm parchment & brass drafting-table backdrop with corner protractors and subtle engineering grid.
- [public/tech-tree/led-wafer-emblem.jpg](file:///home/ali-gohar/light-explorer/public/tech-tree/led-wafer-emblem.jpg) — Sepia/brass medallion illustration of a glowing semiconductor LED die used on the Solid-State branch crest and `led-2000` dossier.
- [src/components/light-explorer/gateway/TechNodeIcon.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/gateway/TechNodeIcon.tsx)
  - Renders existing animated [BulbSilhouette.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/gateway/BulbSilhouette.tsx) illustrations for playable era nodes and custom SVG diode schematics (`diode-red`, `diode-blue`, `diode-white`) for the 1962/1993/1996 LED milestones.
- [src/components/light-explorer/gateway/TechTreeBoard.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/gateway/TechTreeBoard.tsx)
  - Virtual `1740 × 660` pannable/zoomable board with responsive fit-to-viewport scaling, mousewheel and button zoom (`44%–140%`), pointer drag panning, branch filter pills (`All Branches`, `Thermal Incandescence`, `Gas & Arc Discharge`, `Solid-State LED`), and era column markers (`1879` through `2000–2012`, highlighting the `1959–1962` fork).
  - Cubic-bezier SVG circuit traces render three visual states: dashed sepia (`locked`), animated pulsing steel-blue (`readyFlow`), and glowing warm amber (`energized`).
- [src/components/light-explorer/gateway/TechNodeDrawer.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/gateway/TechNodeDrawer.tsx)
  - Parchment patent dossier showing node icon, status, physics bottleneck solved, workshop breakthrough hint, parallel/precursor context notes, clickable parent/child navigation chips, and launch CTA (or one-click `Enable Free Roam to Visit Now` when locked).
- [src/components/light-explorer/gateway/TimelineGateway.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/gateway/TimelineGateway.tsx)
  - Integrates `TechTreeBoard` and `TechNodeDrawer` as the default `'tree'` view alongside the `'carousel'` view, adds the header progress counter (`X / 12 Researched`), `Free Roam` checkbox, and `Tech Tree / Carousel` switcher, and syncs client preferences on mount to avoid SSR hydration mismatch.
- [src/components/light-explorer/scene/led/LedCampus.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/led/LedCampus.tsx)
  - Initializes `activeChapterId` from `consumePendingLedChapter() ?? 1` so launching from `led-1962`, `led-1993`, `led-1996`, or `led-2000` focuses the corresponding chapter (`1`, `2`, `3`, or `4`).

---

## 3. How to Extend or Adjust Later

- **Adding a new era or sub-node:** Add an entry to `TECH_NODES` in [src/data/tech-tree.ts](file:///home/ali-gohar/light-explorer/src/data/tech-tree.ts) with a `(col, row)` coordinate, `prerequisites`, and `researchAchievements` (or `researchLedChapters`). `TECH_NODE_MAP` and `TECH_EDGES` derive automatically, and [src/lib/tech-tree.test.ts](file:///home/ali-gohar/light-explorer/src/lib/tech-tree.test.ts) checks edge validity and forward column flow.
- **Adjusting unlock requirements:** Update `researchAchievements` on any `TechNode` without touching UI components.
- **Rebuilding standalone/production bundle:** Run `bun test src`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` (note `npm run build` copies `public/` into `.next/standalone/`).

---

## 4. Verification Snapshot

- `bun test src` — **83 pass, 0 fail** across 13 test files (including 5 tests in `src/lib/tech-tree.test.ts`).
- `npx tsc --noEmit` — **0 errors**.
- `npm run lint` — **0 errors** (16 pre-existing warnings in unrelated files; 0 warnings in Tech Tree files).
- `npm run build` — **Succeeded** (`next build` + standalone asset copy exited with code `0`).
