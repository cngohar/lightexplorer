# Repository Audit & Improvement Findings

Audited on: 2026-12-01  
**Status:** All 10 findings **RESOLVED** on 2026-12-02 (committed and pushed in `240b793`)  
Scope: Whole repository (`src/`, `public/`, root configs, and `README.md`).  
Assumed load: Single-visitor client-side browser sessions (`localStorage` persistence, no backend).

## Verification

- `bun run test` (`bun test src`): **20 pass, 0 fail** across 6 files (16 original + 4 new physics/records/achievements tests).
- `bunx tsc --noEmit`: **passed** (0 errors).
- `bun run lint` (`eslint --cache src`): **passed** (0 errors; 39 pre-existing warnings).
- `bun run build`: **passed** (`next build` + standalone asset copy).
- Live WebGL/browser smoke testing: not run.

---

## Must Fix

### 1. [SOLVED] Winding mini-game shows a fixed green target while the real target moves
- **Status:** Solved in `240b793` (`src/components/light-explorer/ui/langmuir/WindingGameCard.tsx`)
- **Resolution:** Added `bandCenter` to `GameMirror`, rendered the green band and `inBand` state from `m.bandCenter`, switched the hold button to `setPointerCapture`, and added a `window` `blur` reset plus clean reopen initialization.

### 2. [SOLVED] Open Graph and Twitter share image URLs point to a missing file
- **Status:** Solved in `240b793` (`public/og/edison-light-explorer-og.png`)
- **Resolution:** Generated a 1200×630 PNG preview image at `public/og/edison-light-explorer-og.png` matching `LIGHT_EXPLORER_SEO.ogImage`.

### 3. [SOLVED] Fullscreen toggle can throw an unhandled promise rejection in 1904–1938 labs
- **Status:** Solved in `240b793` (`src/components/light-explorer/ui/Hud.tsx`, `src/components/light-explorer/ui/EraHud.tsx`)
- **Resolution:** Extracted `useFullscreenState()` with `.catch(() => {})` on both `requestFullscreen()` and `exitFullscreen()`, and unified `TungstenHud`/`LangmuirHud` into `EraHud`.

### 4. [SOLVED] 100-hour burn mini-game finishes instantly when switching tabs
- **Status:** Solved in `240b793` (`src/components/light-explorer/ui/langmuir/GasExperimentCard.tsx`)
- **Resolution:** Switched the animation loop from wall-clock elapsed time to capped per-frame `dt` accumulation, reset `liveGasGame` at run start, and added `[phase, style, regulator]` to the `useEffect` dependency array.

---

## Should Fix

### 5. [SOLVED] ESLint disables core bug-catching rules, and `eslint .` stalls
- **Status:** Solved in `240b793` (`eslint.config.mjs`, `package.json`, `.gitignore`)
- **Resolution:** Re-enabled `no-unreachable`, `no-fallthrough`, `no-redeclare`, `no-debugger`, `prefer-const`, `react-hooks/exhaustive-deps`, and `@typescript-eslint/no-unused-vars`, switched `lint` to `eslint --cache src`, and ignored `.eslintcache`.

### 6. [SOLVED] Physics, simulation loop, achievements, and `localStorage` records have no tests
- **Status:** Solved in `240b793` (`src/lib/explorer-physics.test.ts`)
- **Resolution:** Added unit tests covering `equilibriumHeat`, `gasEquilibriumHeat`, `stressRateAt`, `blackeningRate`, `lifeDrainRate`, malformed-`localStorage` recovery for all three record stores, and `achievements.ts` unlock/visit behavior. (Note: `SimulationRunner.tsx` frame loop itself remains untested without a WebGL/R3F test harness.)

### 7. [SOLVED] Cross-era achievement and cabinet icon metadata are out of sync with the 5 eras
- **Status:** Solved in `240b793` (`src/lib/achievements.ts`, `src/components/light-explorer/ui/AchievementCabinet.tsx`)
- **Resolution:** Updated `VISIT_FOR_VIEW` and `traveled-light` to cover all five playable labs (`lab`, `tungsten`, `langmuir`, `incandescent-era`, `fluorescent`) and mapped `'coil-wound': Cog` in `ACH_ICON`.

### 8. [SOLVED] Dead gateway arrival scene and unused shadcn/hook files
- **Status:** Solved in `240b793` (`src/components/light-explorer/gateway/workshops.ts`)
- **Resolution:** Deleted the 9 unreferenced files (`EraArrival.tsx`, `ArrivalScene.tsx`, `use-mobile.ts`, and unused `src/components/ui/{alert,input,sheet,skeleton,table,textarea}.tsx`) and slimmed `workshops.ts` down to the `EraId -> view` map.

### 9. [SOLVED] Heavy duplication across era HUDs, build panels, timeline rails, mode bars, and record stores
- **Status:** Solved in `240b793`
- **Resolution:** Consolidated into `src/components/light-explorer/ui/EraHud.tsx`, parameterized `BuildPanel.tsx`, `TimelineRail.tsx`, `ModeBarShell` in `ModeBar.tsx`, `src/components/light-explorer/scene/SceneCursor.tsx`, and `src/lib/timed-records.ts` (deleting `TungstenHud.tsx`, `LangmuirHud.tsx`, `TungstenBuildPanel.tsx`, `LangmuirBuildPanel.tsx`, `TungstenTimelineRail.tsx`, and `LangmuirTimelineRail.tsx`). Camera director consolidation was deferred pending browser verification.

---

## Nice to Have

### 10. [SOLVED] Outdated `README.md` structure, dev-only package in `dependencies`, and `reactStrictMode: false`
- **Status:** Solved in `240b793` (`README.md`, `package.json`, `next.config.ts`)
- **Resolution:** Updated the `src/` tree in `README.md`, moved `@types/three` to `devDependencies`, and enabled `reactStrictMode: true`.
