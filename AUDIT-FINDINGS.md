# Repository Audit & Improvement Findings

Audited on: 2026-12-01  
Scope: Whole repository (`src/`, `public/`, root configs, and `README.md`).  
Assumed load: Single-visitor client-side browser sessions (`localStorage` persistence, no backend).

## Baseline Checks

- `bun run test` (`bun test src`): **16 pass, 0 fail** across 5 files.
- `bunx tsc --noEmit`: **passed** (0 errors).
- `eslint src/app/page.tsx`: **passed** (0 errors).
- `eslint .` / `eslint src`: stalled past 30–45 s without completing; full-repo lint output was not obtained.
- `bun run build` and live WebGL browser verification: not run.

---

## Must Fix

### 1. Winding mini-game shows a fixed green target while the real target moves
- **Files:** `src/components/light-explorer/ui/langmuir/WindingGameCard.tsx` (lines 101–257), compare `src/components/light-explorer/ui/tungsten/SinterGameCard.tsx` (lines 88–91)
- **What this is:** The 1913 coil-winding challenge asks the player to hold a feed button to keep wire tension inside a green band.
- **Problem:** The animation loop drifts `center` (`BAND_CENTER + 0.045 * Math.sin(t * 0.4) + 0.02 * Math.sin(t * 0.17 + 1.2)`) and scores progress against `center`, while the UI computes `inBand` and the green target bar's `left` offset from static `BAND_CENTER` (`0.62`). It also uses `onPointerLeave` instead of `setPointerCapture` and lacks a `window` `blur` listener, so 1 px pointer drift stops winding and switching tabs mid-hold leaves `holding.current` stuck `true`.
- **Fix:** Store `bandCenter` in `GameMirror`, render the green band and `inBand` check from `m.bandCenter`, and add `setPointerCapture` plus a `blur` reset matching `SinterGameCard.tsx`.

### 2. Open Graph and Twitter share image URLs point to a missing file
- **Files:** `src/data/seo.ts` (line 16), `src/app/layout.tsx` (lines 50–64)
- **What this is:** Page metadata sets `LIGHT_EXPLORER_SEO.ogImage` to `/og/edison-light-explorer-og.png` for `openGraph.images` and `twitter.images`.
- **Problem:** `public/` only contains `icon.svg`, `logo.svg`, and `robots.txt`; there is no `public/og/` directory or PNG file.
- **Fix:** Add `public/og/edison-light-explorer-og.png` (1200×630) or update `ogImage` to point to an existing asset in `public/`.

### 3. Fullscreen toggle can throw an unhandled promise rejection in 1904–1938 labs
- **Files:** `src/components/light-explorer/ui/tungsten/TungstenHud.tsx` (lines 65–68), `src/components/light-explorer/ui/langmuir/LangmuirHud.tsx` (lines 65–68), compare `src/components/light-explorer/ui/Hud.tsx` (lines 190–195)
- **What this is:** The `le:toggle-fullscreen` listener calls `document.documentElement.requestFullscreen()`.
- **Problem:** Unlike `Hud.tsx` (which attaches `.catch(() => {})`), `TungstenHud` and `LangmuirHud` call `void document.documentElement.requestFullscreen()` without error handling, and `exitFullscreen()` is also unguarded.
- **Fix:** Merge the three HUDs (see #9) or attach `.catch(() => {})` to both `requestFullscreen()` and `exitFullscreen()`.

### 4. 100-hour burn mini-game finishes instantly when switching tabs
- **Files:** `src/components/light-explorer/ui/langmuir/GasExperimentCard.tsx` (lines 64–109)
- **What this is:** The 1913 life-test card runs an accelerated 100-hour burn on the comparison rack lamp.
- **Problem:** It measures wall-clock time (`(now - startT.current) / 1000`) instead of accumulating capped `dt` like the other mini-games, so switching browser tabs for a few seconds jumps straight to completion. Its `useEffect` also omits `style` and `regulator` from its dependency array.
- **Fix:** Accumulate `Math.min(0.1, (now - last) / 1000)` per animation frame and include the active settings in the effect dependencies (or read them from a ref initialized when starting the run).

---

## Should Fix

### 5. ESLint disables core bug-catching rules, and `eslint .` stalls
- **Files:** `eslint.config.mjs` (lines 9–48), `package.json` (line 9)
- **What this is:** The project's `lint` script runs `eslint .` across the repository.
- **Problem:** `eslint.config.mjs` disables `@typescript-eslint/no-explicit-any`, `no-unused-vars`, `react-hooks/exhaustive-deps`, `no-undef`, `no-unreachable`, `no-fallthrough`, `prefer-const`, etc., hiding real issues like stale hook dependencies (`GasExperimentCard.tsx`) and unused variables (`active` in `TungstenTimelineRail.tsx` line 20 and `LangmuirTimelineRail.tsx` line 19). `eslint .` and `eslint src` also stalled past 30–45 s during verification.
- **Fix:** Re-enable at least `no-unused-vars`, `react-hooks/exhaustive-deps`, `no-unreachable`, and `no-undef`, and scope the lint target (`eslint src`) or narrow ignores so linting completes reliably.

### 6. Physics, simulation loop, achievements, and `localStorage` records have no tests
- **Files:** `src/lib/explorer-physics.ts`, `src/lib/langmuir-physics.ts`, `src/components/light-explorer/scene/SimulationRunner.tsx`, `src/lib/achievements.ts`, `src/lib/sinter-records.ts`, `src/lib/winding-records.ts`, `src/lib/filament-trials.ts`
- **What this is:** Existing tests (`16` across `5` files) cover campus pathfinding, factory job ordering, and a few store state transitions.
- **Problem:** Equilibrium heat solvers, stress/burnout rates, blackening/efficacy math, `SimulationRunner` throttling, and malformed-`localStorage` recovery in achievements and record stores have no automated tests.
- **Fix:** Add focused `node:test` tests for `equilibriumHeat`, `gasEquilibriumHeat`, `stressRateAt`, `blackeningRate`, and corrupt-JSON `localStorage` fallbacks.

### 7. Cross-era achievement and cabinet icon metadata are out of sync with the 5 eras
- **Files:** `src/lib/achievements.ts` (lines 120–182, 278–298), `src/components/light-explorer/ui/AchievementCabinet.tsx` (lines 51–74)
- **What this is:** `AchievementDirector` unlocks `traveled-light` via `recordEraVisit`, and `AchievementCabinet` picks an icon per achievement ID via `ACH_ICON`.
- **Problem:** `VISIT_FOR_VIEW` only maps `lab`, `tungsten`, and `langmuir` (ignoring `incandescent-era` and `fluorescent`), `traveled-light` says `"The three original laboratories visited."` while hinting at five, and `ACH_ICON` is missing `'coil-wound'` (falling back to `Trophy`).
- **Fix:** Add `'coil-wound': Cog` to `ACH_ICON` and clarify whether `traveled-light` tracks all five playable eras or keeps the three-original scope.

### 8. Dead gateway arrival scene and unused shadcn/hook files
- **Files (754 lines total with 0 references in `src/`):**
  - `src/components/light-explorer/gateway/EraArrival.tsx` (110 lines — unimported)
  - `src/components/light-explorer/gateway/ArrivalScene.tsx` (252 lines — only imported by `EraArrival.tsx`)
  - `src/components/ui/alert.tsx` (66 lines)
  - `src/components/ui/input.tsx` (21 lines)
  - `src/components/ui/sheet.tsx` (139 lines)
  - `src/components/ui/skeleton.tsx` (13 lines)
  - `src/components/ui/table.tsx` (116 lines)
  - `src/components/ui/textarea.tsx` (18 lines)
  - `src/hooks/use-mobile.ts` (19 lines)
  - Also `src/components/light-explorer/gateway/workshops.ts` (87 lines): `LightExplorerApp.tsx` only uses `hasWorkshop` and `WORKSHOPS[eraId].view`; all 10 visual/sign fields per era were only read by `EraArrival.tsx` and `ArrivalScene.tsx`.
- **Fix:** Delete the 9 dead files and slim `workshops.ts` down to an `EraId -> AppView` lookup (or inline it in `LightExplorerApp.tsx`).

### 9. Heavy duplication across era HUDs, build panels, timeline rails, mode bars, and record stores
- **Files:**
  - **HUDs (~896 lines):** `src/components/light-explorer/ui/Hud.tsx`, `src/components/light-explorer/ui/tungsten/TungstenHud.tsx`, `src/components/light-explorer/ui/langmuir/LangmuirHud.tsx`
  - **Build steppers (~290 lines):** `src/components/light-explorer/ui/BuildPanel.tsx`, `src/components/light-explorer/ui/tungsten/TungstenBuildPanel.tsx`, `src/components/light-explorer/ui/langmuir/LangmuirBuildPanel.tsx`
  - **Timeline rails (270 lines):** `src/components/light-explorer/ui/tungsten/TungstenTimelineRail.tsx`, `src/components/light-explorer/ui/langmuir/LangmuirTimelineRail.tsx`
  - **Mode bars (~502 lines):** `src/components/light-explorer/ui/ModeBar.tsx`, `src/components/light-explorer/ui/tungsten/TungstenModeBar.tsx`, `src/components/light-explorer/ui/langmuir/LangmuirModeBar.tsx`
  - **Timed record stores (149 lines):** `src/lib/sinter-records.ts`, `src/lib/winding-records.ts`
  - **Scene helpers:** `SceneCursor` duplicated in `src/components/light-explorer/scene/tungsten/TungstenLaboratory.tsx` and `src/components/light-explorer/scene/langmuir/LangmuirLaboratory.tsx`; camera directors (`CameraDirector.tsx`, `TungstenCameraDirector.tsx`, `LangmuirCameraDirector.tsx`) duplicate `__leControls`/`__lePose` hooks and `useFrame` damping.
- **Problem:** Fixes already drift across copies (e.g., `Hud.tsx` catches `requestFullscreen()` rejections while `TungstenHud`/`LangmuirHud` do not; `SinterGameCard` has a `blur` handler while `WindingGameCard` does not).
- **Fix:** Consolidate into shared parameterized components (`LabHud`, `BuildPanel`, `TimelineRail`, `SceneCursor`) and a shared `createTimedRecordStore` helper.

---

## Nice to Have

### 10. Outdated `README.md` structure, dev-only package in `dependencies`, and `reactStrictMode: false`
- **Files:** `README.md` (lines 45–65), `package.json` (line 18), `next.config.ts` (line 5)
- **Problem:** `README.md` still references removed/renamed scene directories (`edison*/`, `langmuir/, gas/`) and omits `menlo/`, `campus/`, and `fluorescent/`; `@types/three` is listed in `dependencies` instead of `devDependencies`; and `reactStrictMode: false` disables React's dev double-effect checks for leaked listeners and timers.
- **Fix:** Update the tree in `README.md`, move `@types/three` to `devDependencies`, and test enabling `reactStrictMode: true` in development.
