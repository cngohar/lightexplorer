# Davy Era Prologue & Epilogue — Detailed Implementation Plan

## Goal & Scope

Add an atmospheric, historically grounded **Prologue** and **Epilogue** for the already-built **`1802` Davy chapter (`davy-1802`)** inside `src/components/light-explorer/scene/davy/`, while designing the system **once** so it cleanly supports **both**:

1. **Both Davy Chapters at 21 Albemarle Street:**
   - **Built:** `davy-1802` — *Davy’s Platinum-Strip Experiment* (`1802`, 4 wooden troughs, 200 pairs, theatre lecture bench).
   - **Planned:** `davy-1808` (`arc-1809`) — *Davy Carbon-Arc Demonstration* (`1808–1810`, 2,000 double plates in the sunk chemical laboratory, 4-inch ascending carbon arc; see [PLAN-1808-DAVY-CARBON-ARC.md](../1808-davy-carbon-arc/PLAN-1808-DAVY-CARBON-ARC.md)).
2. **Both Bookends & Both Visitor Archetypes:**
   - A symmetric **Prologue + Epilogue** contract driven by data rather than hardcoded per-era modals.
   - An Epilogue trigger model that works cleanly for **Explorers** (who want to keep roaming the 4-story building and testing specimens) *and* **Tech-Tree Sprinters** (who click back to the tech tree immediately after platinum fusion without walking out to Albemarle Street).
3. **Both Entry Points & Both Accessibility Tiers:**
   - Identical entry choreography from both `TechNodeDrawer` (*"Enter 1802 Workshop"*) and `TimelineGateway` carousel (*"Enter Workshop"*).
   - Full parity across standard WebGL, mobile portrait/landscape, `prefers-reduced-motion`, and the non-WebGL `SemanticLayer` text guide.

---

## Historical Grounding & Evidence Discipline

Following [PLAN-1802-DAVY-PLATINUM.md](./PLAN-1802-DAVY-PLATINUM.md) and [PLAN-1808-DAVY-CARBON-ARC.md](../1808-davy-carbon-arc/PLAN-1808-DAVY-CARBON-ARC.md), every prologue/epilogue image, SVG, and line of copy tracks **Documented** vs. **Reconstructed / Interpretive** vs. **Simulated**:

### `1802` — Davy’s Platinum-Strip Experiment (`davy-1802`)
- **Documented (1802 primary report, in `src/data/davy-era.ts`):**
  - Thomas Webster’s Royal Institution lecture theatre at 21 Albemarle Street was completed in **1800**; Davy lectured there in **1801**.
  - Battery (`davy-battery-1802`, [*Journal of the Royal Institution*, vol. I, p. 165](https://iiif.wellcomecollection.org/image/b21299031_0189.jp2/full/1100,/0/default.jpg)): **150 copper–zinc and 50 silver–zinc series** of four-inch-square plates cemented into four wooden boxes. The report specifies water with about 1/100 its weight of nitric acid.
  - Specimens (`davy-specimens-1802`, [p. 166](https://iiif.wellcomecollection.org/image/b21299031_0190.jp2/full/1100,/0/default.jpg)): thin platinum slips became white-hot, fused, and scintillated at the edges (Davy left oxide formation unresolved); four inches of steel wire was red throughout and intensely white-hot at its connection; copper leaf ignited green at the edges and became red-hot; well-burned charcoal produced a vivid white contact spark, then stayed red-hot and threw off sparks.
  - Arc chronology (`davy-petrov-arcs`): Vasily Petrov's 1802 continuous-arc experiments were published in **1803**. Davy and colleagues made a carbon arc during trials at John George Children's Ferox Hall laboratory in **August 1808**. This preceded construction of the Royal Institution's separate subscription battery: its components entered service in 1809, all 2,000 double plates were mentioned in a 1810 paper, and Davy published the four-inch "ascending arch" account in 1812. The 1808 Tonbridge trial should not be presented as a public demonstration using the later RI battery. ([Anders](https://www.osti.gov/servlets/purl/823202); [James, “Instruments from Scratch”](https://discovery.ucl.ac.uk/id/eprint/10122862/1/RI5%20Instruments%20from%20Scratch.pdf); [Unwin & Unwin](https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf))
- **Interpretive / Reconstructed (must be clearly labeled, never presented as period photography):**
  - The 1802 street elevation of No. 21 Albemarle Street (Lewis Vulliamy’s columned façade dates to **1837**), candlelight/twilight street ambiance, wooden box finish, hinged links, tongs, clamps, and the curatorial bridge connecting 1802 open-air heating to 1808–1810 arcs and 1879 evacuated filaments.
- **No anachronisms in `1802`:**
  - The `1802` Prologue stays strictly in **1802** (Volta's 1800 pile and the open question of galvanic heating). The Royal Institution's 1800 theatre design included a roof cupola intended to admit daylight; the exact artificial-lighting arrangement is not established here. It does **not** preview the 2,000-plate 1808–10 battery as already built.

### `1808–1810` — Davy Carbon-Arc Demonstration (`davy-1808` / `arc-1809`)
- **Documented (when implemented per `PLAN-1808-DAVY-CARBON-ARC.md`):**
  - On 30 June 1808 Davy reported that the battery then in service was *"quite worn out"*. On 11 July he petitioned the Managers to launch a subscription for a more powerful apparatus for laboratory research; the subscription was advertised later in July and remained open into March 1809. Davy's 1812 description specifies **200 porcelain-cell instruments × 10 double plates** (2,000 double plates, 32 sq in per individual plate / 128,000 sq in total), using 60:1:1 water/nitric/sulphuric acid. The sources place the battery in the RI Laboratory, but its precise room placement is unsettled; the `level: -2` scene layout is a reconstruction. ([Unwin & Unwin](https://wrap.warwick.ac.uk/665/1/WRAP_Unwin_devotion_experimental.pdf); [Davy, *Elements of Chemical Philosophy* (1812)](https://library.si.edu/digital-library/book/elementschemicavol1davy))
  - 1810 *Phil. Trans.* (12 July 1810) first mentions experiments with all 2,000 double plates; **1812** *Elements of Chemical Philosophy* (pp. 85–86) prints the 4-inch *"ascending arch of light"* in air and 6–7 inch purple discharge in an exhausted receiver at ¼ in Hg.
- **Interpretive:**
  - Exact battery-room placement, porcelain trough bank layout, copper-bus routing to the `level: 0` lecture bench, and atmospheric vault illustration.

---

## Part 1 — Prologue Plan (Two-Beat Motion Curtain + Silent 3D Preload)

### Current Flow vs. Target Flow

Currently in `src/components/light-explorer/LightExplorerApp.tsx`:
1. User clicks **“Enter 1802 Workshop”** in `TechNodeDrawer` (or **Enter** in `TimelineGateway`).
2. `enterWorkshop(eraId)` calls `st.startTransition(WORKSHOPS[eraId].view)` and after `650 ms` calls `st.enterEra(eraId)`.
3. `TransitionOverlay` shows `"Entering / 1802 — Royal Institution, London"` on a static `#f6efe0` screen while `DavyCampus` lazy-loads only *after* `enterEra` fires.

With the Prologue Curtain:

```text
Click "Enter 1802 Workshop" (TechNodeDrawer or TimelineGateway)
  │
  ├──► Immediately prefetch DavyCampus chunk + mount DavyBookendCurtain (Beat 1)
  ├──► After brief fade-in, enterEra('davy-1802') mounts <DavyCampus> BEHIND curtain
  │      with input blocked (v.blocked = true) while <Canvas> compiles WebGL quietly
  │
  ▼
[Beat 1: Era Title Card (~3.5s, or click/Space/Skip)]
  │  Generated image 1 (1802 Albemarle St dusk) + Ken Burns drift + staggered serif title
  ▼
[Beat 2: Historical Hook & Animated Schematic]
  │  Generated image 2 (4 troughs + brass bench plate) + Animated SVG (circuit pulse + platinum glow/fusion)
  │  3 short narrative beats + evidence caption + "Enter the lab" button
  ▼
Click "Enter the lab" (enabled as soon as onCreated fires sceneReady)
  │
  ▼
Smooth curtain dissolve (0.55s, or 0s under reduced motion) → Albemarle Street facing No. 21
```

### Detailed Prologue Beats (`davy-1802`)

#### Beat 1 — Era Title Card
- **Visual:** `public/davy/davy-1802-street-prologue.png` (generated via `image-generator` / Nano Banana) behind a warm dark-sepia radial gradient scrim (`rgba(28, 22, 16, 0.58)` → `rgba(28, 22, 16, 0.86)`).
- **Motion:**
  - Slow Ken Burns drift (`scale: 1.06 → 1.0`, `translateY: 8px → 0`, `14s` ease-out). Under `useReducedMotion()`, static `scale: 1`.
  - Staggered text entrance (`0.15s` / `0.3s` / `0.45s` delays):
    - Eyebrow: `LONDON · 1802 · BEFORE THE ELECTRIC LAMP`
    - Heading (`font-serif`): `Davy’s Platinum-Strip Experiment`
    - Subhead: `21 Albemarle Street · The Royal Institution`
    - Subtle caption (bottom-left): `Interpretive view of No. 21 before Vulliamy’s 1837 façade`
- **Controls during Beat 1:**
  - Auto-advances to Beat 2 after `~3.4 s` (cancelled if user clicks anywhere on card, presses `Enter`/`Space`, or clicks `Next`).
  - Subtle `Skip prologue` button in top-right (always reachable by keyboard `Tab` or `Esc`).

#### Beat 2 — The Historical Question & Animated Apparatus Plate
- **Visual Split (responsive: side-by-side on desktop, stacked on mobile `<= 800px`):**
  - **Left/Top Visual Frame:**
    - Base layer: `public/davy/davy-1802-apparatus-plate.png` — copperplate/ink-wash archival plate on `#f6efe0` showing the four wooden troughs and brass bench posts.
    - Overlay layer (**Animated SVG**, crisp vector in the spirit of `BulbSilhouette.tsx`):
      1. Copper-tone dashed/glowing current pulse traveling from the 4-box trough bank into two brass contact posts (`0.0s → 1.1s`).
      2. Thin horizontal platinum strip bridging the posts shifts color along a thermal ramp: metallic `#c8c4bc` → dull red `#b53d24` → orange-gold `#f2a649` → blinding white `#fff8e2` (`1.1s → 2.4s`).
      3. Micro-sparkle flare + gentle downward sag & center break (`2.4s → 2.9s`), then settles into a clean hold (or subtle slow loop; static final lit frame under `useReducedMotion()`).
  - **Right/Bottom Narrative Column:**
    - Heading: `Can galvanic current turn metal into light?`
    - Copy (3 crisp sentences, line-by-line fade-in):
      1. *“In 1802, there is no practical electric lamp. Plans for Webster’s new theatre show a roof cupola intended to admit daylight.”*
      2. *“Using Alessandro Volta’s two-year-old pile, Humphry Davy wired four wooden troughs—200 metal pairs in dilute nitric acid—to a pair of brass bench posts.”*
      3. *“Enter No. 21, charge the bank, and see what happens when thin platinum, steel, copper, and charcoal close the circuit in open air.”*
    - Evidence note (`text-xs`): `Battery scale and specimen effects follow Davy’s 1802 report (pp. 165–166); the street, bench layout, wiring, and handling sequence are reconstructed. The thermal ramp and timing are illustrative, not measurements from the report.`
- **Primary Action:**
  - **“Enter the lab”** (`#304d3e` forest green button matching `DavyCampus.module.css` `.primary`).
  - Uses a `sceneReady` flag wired from `<CampusCanvas>`’s `onCreated` callback (via `DavyCampus`). If WebGL is still compiling on a slower mobile GPU, displays `Preparing theatre…` with a gentle pulse until `sceneReady === true` (usually already ready during Beat 1/2).
  - Also includes a `1 / 2` step indicator so the user can step back to Beat 1 if desired.

### Background 3D Preloading & Safety Invariants
1. **No `AnimatePresence` wedge:** Keep the invariant documented in `src/lib/store/slices/shell.ts` lines 96–104 (`gateway → era` via `enterEra`). `LightExplorerApp` still moves `view` from `'gateway'` to `'davy-1802'`—the difference is that for `'davy-1802'` (and `'davy-1808'` later), `enterWorkshop` skips the 650 ms `TransitionOverlay` timer when the Prologue Curtain is active so the user sees Beat 1 **immediately** while `DavyCampus` loads beneath it.
2. **Input & Simulation Lock:** While `overlay === 'prologue'`:
   - `input.current.blocked = true` in `DavyCampus.tsx` (disables WASD, pointer drag, `E`, `G`, `Space`).
   - `DavyNavigation` stays stationary at `streetArrival()`.
   - `visit.entered` stays `false` and `davyObjective` starts cleanly at `'enter'` as soon as the curtain dissolves.
3. **WebGL Failure Safety:** If `<Canvas>` fails (`onRendererError` → `onReadHistory`), `DavyCampus` unmounts and `ExplorerGate` falls back to the text guide cleanly—the curtain never orphans over a broken canvas.
4. **Repeat Visits:**
   - Track `localStorage` key `'le-davy-1802-prologue-seen'` (`'1'` set when user dismisses/completes Beat 2 or clicks Skip).
   - On subsequent visits, `enterWorkshop` uses the normal fast `TransitionOverlay` and lands directly on Albemarle Street—while a **“Chapter briefing / Replay prologue”** button inside the `Settings` (`Visitor controls`) dialog lets anyone replay the animated Prologue anytime.

---

## Part 2 — Epilogue Plan (Solving Explorers vs. Tech-Tree Sprinters)

### The UX Problem
Once platinum fuses (`visit.fused === true`), visitors split into two behaviors:
- **Explorers** want to read the Reading-Room Folio (`DavyArchive`), walk out onto Albemarle Street, or go back to the tray to test steel wire, copper leaf, and charcoal contacts, or inspect the sunk laboratory and upper gallery. Interrupting them with a fullscreen popup mid-room or immediately upon closing `DavyArchive` causes modal fatigue.
- **Tech-Tree Sprinters** skip walking back outside to Albemarle Street and immediately click the top-left `<ChevronLeft>` (**Return to tech tree**) button in `DavyCampus.tsx` (`back()`). Without a hook there, they never see the epilogue or the historical bridge explaining *why* Davy’s 1802 glow didn’t yet make a lamp.

### The Solution: Dual Natural Trigger (Once Per Visit, Never Mid-Room)

Maintain two lightweight refs/states in `DavyCampus.tsx`:
- `epilogueShownThisVisit` (`useRef(false)`) — guarantees the Epilogue auto-opens **at most once** per campus visit.
- `epilogueExitOnContinue` (`useState(false)`) — remembers whether the Epilogue was opened via `<ChevronLeft>` (so its primary button reads **“Continue to Tech Tree”**) vs. opened via walking onto Albemarle Street or clicking **“View epilogue”**.

Trigger rules:

1. **Never interrupt inside the building:**
   - When platinum fuses, keep the current non-blocking achievement toast + `ObjectiveCard` progression (`find-folio` → `read` → `leave`).
   - Opening/closing `DavyArchive` inside the Principal Reading Room never auto-triggers the Epilogue.

2. **Trigger A — Explorer Path (Walking out onto Albemarle Street):**
   - When `visit.left` transitions from `false` to `true` (the visitor completed fusion and walked back out through either street door onto Albemarle Street) and `!epilogueShownThisVisit.current`:
     - Set `epilogueShownThisVisit.current = true`
     - Set `overlay = 'epilogue'` (`epilogueExitOnContinue = false`).
   - Note: preserve the guard already in `DavyCampus.tsx` line 62 (`alreadyOutside`): only trigger when crossing into `STREET` after fusion, never if somehow triggered while standing outside.

3. **Trigger B — Tech-Tree Sprinter Path (Clicking `<ChevronLeft>` early):**
   - Update `back()` in `DavyCampus.tsx`:
     - If `!visit.fused || epilogueShownThisVisit.current`: call `useExplorer.getState().returnToGateway()` immediately (zero friction).
     - If `visit.fused && !epilogueShownThisVisit.current`: set `epilogueShownThisVisit.current = true`, `epilogueExitOnContinue = true`, and `setOverlay('epilogue')`.

4. **Always-Available Replay / Manual Trigger:**
   - When `objective.id === 'finished'` in `DavyObjective.tsx`, render a compact **“View epilogue”** button inside `ObjectiveCard`.
   - Also expose **“View epilogue”** (disabled until `visit.fused` or achievement `'davy-platinum-fusion'` is unlocked) inside the `Settings` dialog if helpful.

### Epilogue Curtain Content & Layout (`davy-1802`)

1. **Header & Visual Motif:**
   - Eyebrow: `CHAPTER EPILOGUE · 1802`
   - Title: `White Heat in Open Air`
   - Subtle watermarked animated/static SVG emblem on the left: the fused platinum slip separating into two glowing beads, paired with warm amber-parchment styling.

2. **Your Recorded Observations (Dynamic Live Checklist):**
   - Reads live from `useUnlockedAchievements()` and `useLabMilestones()` (matching `DavyArchive` in `DavyHud.tsx`):
     - **Platinum slip fused** (`davy-platinum-fusion`) — *Recorded / Open*
     - **Steel wire burned white at contact** (`davy-steel-contact`)
     - **Copper leaf flared green at edges** (`davy-copper-edges`)
     - **Charcoal contact white spark** (`charcoal-spark-observed`)
     - **Reading-room lecture note** (`davy-lecture-note`)
   - Gently nudges Explorers if optional specimens are still `Open` (*“3 more recorded specimens remain on the tray if you’d like to stay and test them.”*).

3. **Two-Column Synthesis — Proved vs. Unsolved:**
   - **What 1802 Demonstrated:** Galvanic current could make a thin platinum slip white-hot and fuse it; Davy also recorded ignition and sparks from other materials. These were specimen experiments, not a practical electric lamp.
   - **What Remained Unsolved:** Davy recorded effects rather than a durable lamp: platinum fused, steel burned at its connection, copper leaf ignited at its edges, and charcoal produced a contact spark before remaining red-hot. His report gives no duration for the effects and does not say that this 200-pair battery rapidly exhausted.

4. **Tech-Tree Bridge (Looking Forward):**
   - Displays the two next branches unlocked from `davy-1802` in `src/data/tech-tree.ts` (`prerequisites: ['davy-1802']`):
     - **1808–12 · Davy Carbon-Arc Demonstration (`arc-1809`)** — Davy's 1808 Tonbridge arc trials preceded the RI subscription battery; Davy later described a four-inch open-air arc using charcoal electrodes in *Elements of Chemical Philosophy* (1812). Petrov's 1802 experiments, published in 1803, came first. Keep the apparatus-to-demonstration chronology explicit.
     - **1879 · Edison Carbon-Filament Lamp (`edison-1879`)** — carbonized cotton thread in an evacuated glass bulb limited oxidation; Edison designed his lighting system around high-resistance lamps.

5. **Action Footer (Dual Choice):**
   - **Primary CTA:** `Continue to Tech Tree` (or `Return to Tech Tree`) → calls `useExplorer.getState().returnToGateway()`.
   - **Secondary CTA:** `Stay & explore No. 21` → closes `overlay` (`setOverlay(null)`) so the visitor stays in 3D on Albemarle Street or inside the building with the prepared battery intact.

---

## Part 3 — Unified Architecture "For Both" (`davy-1802` + `davy-1808`)

To avoid duplicating dialog shells, animations, or trigger plumbing when `davy-1808` (`arc-1809`) is implemented:

### 1. Shared Data Schema (`src/data/davy-bookends.ts`)

```ts
export type DavyEraKey = 'davy-1802' | 'davy-1808'

export interface DavyPrologueScript {
  storageKey: string
  eyebrow: string
  title: string
  subtitle: string
  streetImage: string
  streetAlt: string
  streetCaption: string
  plateImage: string
  plateAlt: string
  svgVariant: 'platinum-fusion' | 'carbon-arc'
  hookHeading: string
  lines: readonly string[]
  evidenceNote: string
  enterLabel: string
}

export interface DavyEpilogueScript {
  eyebrow: string
  title: string
  subtitle: string
  svgVariant: 'platinum-fusion' | 'carbon-arc'
  proved: string
  unsolved: string
  observations: readonly {
    label: string
    source: 'achievement' | 'milestone'
    id: string
  }[]
  nextNodes: readonly {
    nodeId: TechNodeId
    yearLabel: string
    title: string
    summary: string
  }[]
}

export interface DavyBookendConfig {
  prologue: DavyPrologueScript
  epilogue: DavyEpilogueScript
}
```

### 2. How `davy-1808` Plugs In Later (Zero Component Rewrite)
When `PLAN-1808-DAVY-CARBON-ARC.md` is built:
- Add `'davy-1808'` entry in `src/data/davy-bookends.ts`:
  - **Beat 1 Image (`davy-1808-vault-prologue.png`):** Sunk Chemical Laboratory vault (`level: -2`) at 21 Albemarle Street with brick arches, furnace bays, and porcelain trough racks.
  - **Beat 2 Image + SVG (`davy-1808-arc-plate.png` + `'carbon-arc'` SVG):** Two charcoal rods in insulated brass pillars with an animated SVG upward-bowed plasma arch (*"ascending arch of light"*) stretching across a 4-inch gap.
  - **Epilogue (`davy-1808`):** Checks off `2,000-plate bank charged`, `4-inch open-air arc (davy-carbon-arc-1808)`, `Exhausted receiver purple discharge (davy-vacuum-arc)`, and `Reading-room note`; explains why blinding open-air arcs went outdoors to streetlamps while parlours waited for `edison-1879`.
- `<DavyBookendCurtain>` and the dual-trigger Epilogue hook work identically for both `DavyCampus` (`davy-1802`) and `DavyArcCampus` (`davy-1808`).

---

## Part 4 — File & Asset Touchpoints (When Approved)

### Generated Images (`image-generator` / Nano Banana → `public/davy/`)
1. `public/davy/davy-1802-street-prologue.png` — Interpretive 1802 No. 21 Albemarle Street dusk exterior, Georgian brick townhouse, glowing sash windows, and period oil streetlamps. The 1837 Vulliamy façade must not appear; the exact earlier frontage and lamp placement are not documented.
2. `public/davy/davy-1802-apparatus-plate.png` — Archival copperplate/ink-wash plate on `#f6efe0` parchment depicting four wooden troughs and brass lecture-bench posts.

### Code Changes
1. **New `src/data/davy-bookends.ts`:** `DAVY_BOOKENDS` config for `'davy-1802'` (with `'davy-1808'` type slot ready).
2. **New `src/components/light-explorer/scene/davy/DavyBookendCurtain.tsx`:**
   - Renders Beat 1, Beat 2 (with animated platinum-fusion SVG), and Epilogue modes.
   - Respects `useReducedMotion()` (instant crossfades, static images/SVG final frame).
   - Keyboard-accessible (`Esc` skips/closes, `Enter`/`Space` advances Beat 1 → Beat 2, focus trapped cleanly via accessible dialog/curtain semantics).
3. **Update `src/components/light-explorer/LightExplorerApp.tsx`:**
   - Export/call a `DavyCampus` chunk prefetcher inside `enterWorkshop('davy-1802')`.
   - When entering `'davy-1802'` with unseen prologue (`!localStorage.getItem('le-davy-1802-prologue-seen')`), call `enterEra('davy-1802')` immediately so `<DavyCampus>` mounts behind `DavyBookendCurtain` without waiting on the plain 650 ms `TransitionOverlay`.
4. **Update `src/components/light-explorer/scene/davy/DavyCampus.tsx` & `CampusCanvas.tsx`:**
   - Optional `onSceneReady?: () => void` prop on `CampusCanvas` called inside `onCreated`.
   - Extend `overlay` union to `'prologue' | 'epilogue' | 'map' | 'archive' | 'controls' | null`.
   - Wire `epilogueShownThisVisit` ref + dual trigger (`visit.left` transition and `<ChevronLeft>` `back()` intercept when `visit.fused`).
   - Add **“Replay prologue”** button in the `Visitor controls` dialog.
5. **Update `src/components/light-explorer/scene/davy/DavyObjective.tsx` & `DavyCampus.module.css`:**
   - Render a **“View epilogue”** button in `ObjectiveCard` when `objective.id === 'finished'`.
   - Add responsive Beat 1 / Beat 2 / Epilogue styles matching the existing Georgian parchment & forest-green HUD tokens.
6. **Update `src/components/light-explorer/seo/SemanticLayer.tsx`:**
   - Ensure the 1802 Prologue framing and Epilogue historical bridge are readable in the non-WebGL text guide.

---

## Verification Plan (Once Implemented)

1. **Automated Tests (`bun test src`):**
   - Existing `src/components/light-explorer/scene/davy/davy.test.ts` and `src/lib/tech-tree.test.ts` pass unmodified.
   - Add unit coverage for `DavyBookend` script config / observation mapping and `epilogue` trigger conditions (fused vs. unfused `back()`, first-time `visit.left`, no double-fire).
2. **Static Checks:** `npx tsc --noEmit`, `bun run lint`, and `bun run build`.
3. **Browser Walkthrough (Desktop + Mobile + Reduced Motion):**
   - **Fresh visit from Tech Tree Drawer:** Click *“Enter 1802 Workshop”* → verify Beat 1 renders immediately with generated backdrop → transitions to Beat 2 with generated plate + animated platinum SVG while 3D canvas loads silently behind → click *“Enter the lab”* → verify smooth reveal onto Albemarle Street with `Enter the Royal Institution` objective intact.
   - **Repeat visit & Timeline Carousel:** Verify Prologue auto-skip on second visit and replay via `Visitor controls`.
   - **Epilogue Path A (Explorer):** Fuse platinum → read folio → walk out street door → verify Epilogue opens once → click *“Stay & explore No. 21”* → verify battery remains usable for steel/copper/charcoal and *“View epilogue”* sits on `ObjectiveCard`.
   - **Epilogue Path B (Sprinter):** Fuse platinum → immediately click `<ChevronLeft>` without walking outside → verify Epilogue intercepts once → click *“Continue to Tech Tree”* → verify clean return to gateway.
   - **Reduced motion & `390×844` mobile:** Verify zero overflow, readable text, and non-animated fallback states.
