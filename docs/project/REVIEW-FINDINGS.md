# Light Explorer Review Findings

Reviewed `cngohar/lightexplorer` at commit `fd81c2d`, matching GitHub `main`.

**Scope:** Static review of the client-side app, state and persistence, core utilities, tests, package scripts, and README. Assumed one visitor using browser-local storage, with no backend.

## Must fix

### 1. The history article is hidden in the normal WebGL path

**Files:** `src/components/light-explorer/ExplorerGate.tsx:39-43`, `src/components/light-explorer/scene/campus/CampusCanvas.tsx:38-39`

When WebGL2 works, `ExplorerGate` places the semantic article inside an element with the `hidden` attribute. The canvas is exposed as a single image, and the “Read the history” button is only available during loading or renderer failure.

**Why it matters:** Screen-reader users cannot reach the article’s structured history and source content in the normal app path.

**Suggested improvement:** Provide a persistent, accessible way to open the article from the normal app.

### 2. Re-entering Edison discards the saved filament choice

**Files:** `src/lib/store/slices/shell.ts:118-124`, `src/lib/store/boot.ts:25-34`, `src/lib/store/slices/experiment.ts:89-106`

The app saves the Materials Lab choice and restores it during boot, but every Edison entry resets the material to Bristol board.

**Why it matters:** Visitors lose their selected material after leaving and returning to the lab.

**Suggested improvement:** Honor the stored choice on entry while retaining Bristol board as the default. Add a store test for the re-entry path.

### 3. Challenge times can display `1 m 60 s`

**Files:** `src/lib/timed-records.ts:58-64`, `src/lib/explorer-physics.test.ts:88-114`

The formatter rounds the seconds after calculating minutes, without carrying 60 seconds into the next minute. For example, `119.9` seconds can display as `1 m 60 s`; values near a minute can display as `60.0 s`.

**Why it matters:** The sintering and winding challenge results can show impossible times.

**Suggested improvement:** Round the total time before splitting it into minutes and seconds. Add tests around 60 and 120 seconds; the current test only checks 63 seconds.

## Should fix

### 4. Server startup failures can exit successfully

**File:** `package.json:6-8`

The `dev` and `start` scripts pipe output through `tee`. With the default shell, the pipeline reports `tee`’s exit status, which can hide a failure from Next.js or Bun.

**Why it matters:** A failed server start may look successful to scripts or process supervisors.

**Suggested improvement:** Remove the pipes or configure the scripts to propagate the first command’s failure.

### 5. Achievement progress can be overwritten between tabs

**File:** `src/lib/achievements.ts:242-269`, `src/lib/achievements.ts:288-294`

Each tab loads its own achievement snapshot and writes the full map. If two tabs unlock different achievements, the later write can erase the earlier one from storage.

**Why it matters:** Visitors using multiple tabs can lose achievement progress.

**Suggested improvement:** Merge stored state before saving and reconcile storage changes. Add a cross-tab regression test.

### 6. There is no automated CI workflow

**Path:** `.github/workflows/` is absent. Available checks are listed in `package.json:5-10`.

The repository has lint, test, and build scripts, but no tracked workflow runs them on pushes or pull requests.

**Why it matters:** Regressions can reach the default branch without automated checks.

**Suggested improvement:** Add a minimal workflow that installs from `bun.lock` and runs lint, tests, and the production build.

### 7. The Node.js setup instructions do not cover all scripts

**Files:** `README.md:28-41`, `package.json:8-10`, `bun.lock`

The README accepts Node.js and shows npm commands, but `start` and `test` invoke Bun. The repository has a Bun lockfile but no npm lockfile.

**Why it matters:** Node-only contributors can follow the setup guide and hit `bun: command not found` when starting production or running tests.

**Suggested improvement:** Document Bun as required for those commands, or make the scripts Node-compatible and add an npm lockfile.

## Review limits

Tests and a browser/WebGL session were not run. These findings are from static review.
