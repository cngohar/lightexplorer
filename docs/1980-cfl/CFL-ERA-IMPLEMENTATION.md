# 1980 CFL Era — Implementation Summary

**Era marker:** 1980 (`cfl-era`)  
**Playable scene:** Philips Terneuzen SL Production Reconstruction (c. 1989)  
**Historical brief:** [CFL-ERA-RESEARCH.md](./CFL-ERA-RESEARCH.md)

## 1. Historical Accuracy & Guardrails

All copy, geometry labels, catalog specs, and interactive behaviors preserve the source boundaries established in `CFL-ERA-RESEARCH.md`:

- **Timeline position:** Inserted at **1980** between **HID (1962)** and **LED (2000)** in `src/data/eras.ts`.
- **Hero product:** Modeled as the **Philips SL-18**—a folded double-U discharge tube inside a prismatic/opal outer diffuser with integral magnetic control gear and E27/B22 cap—not GE’s spiral prototype.
- **Separate compact-lamp design paths:** Compared side by side at the *Compact Lamp Design Paths* desk:
  - **Philips SL-18 (1980 launch):** Folded tube + integral magnetic ballast + outer diffuser.
  - **Westinghouse Econ-Nova (1981):** Replaceable folded tube (“hook”) + separate ballast capsule.
  - **GE Edward Hammer Spiral (c. 1976–1977):** Shelved/unsold continuous spiral prototype.
- **Site attribution:** Eindhoven rare-earth/aluminate phosphor R&D (1974–1978, Vrenken et al.) and Jan Hasker’s 1976 SL1000 prototype are kept distinct from Terneuzen production (local *De Stem* 29 March 1980 claim attributed separately; 1985 warehouse, 1989 SL production photo, March 1989 SL*18D specimen).
- **Floor-plan & PL-line boundaries:** No dated 1980s Terneuzen room plan was recovered. The walkable complex (`yard` → `hall` → `testbay` → `warehouse`) is explicitly labeled as a **reconstruction**, and J.H.C. Reinders’ 1986 TU/e thesis appears at a dedicated *PL-Line Engineering Desk* labeled `PL-LINE MACHINE PLAN ONLY (NOT SL-18 FLOOR PLAN)`.
- **Date/market-specific manufacturer specs vs simulation:** The 1980 UK sheet (18 W vs 75 W GLS, 900 lm prismatic / 750 lm opal at 100 h vs 940 lm GLS, 5,000 h life, CRI Ra 80, `<2 s` start on 240 V, `160 × 72 mm`, `520 g`) is separated from the 1985 North American electronic `SL*18` (7,500 h) and 1989 UK `SL*D` / `SL*DE` family (8,000 h). Animated warm-up and 100 Hz modulation are explicitly labeled as simplified representations of collector-observed behavior (~3–4 min warm-up; twice-mains 100 Hz light modulation on 50 Hz mains).

## 2. Files Added & Updated

### Data, Sources & Shared Shell Wiring
- `src/data/sources.ts` — Registered 24 CFL and Terneuzen primary/secondary/collector sources (`si-cfl-timeline`, `si-vrenken`, `philips-tech-review-1977`, `patent-gb1517883a`, `lamptech-sl1000`, `lamptech-hammer`, `elpais-sl-1980`, `si-cfl-tech`, `si-nmah-751322`, `si-nmah-751318`, `si-nmah-751188`, `philips-sl18-1980-uk`, `philips-1985-us`, `philips-1989-uk`, `zelandeth-sl18`, `philips-flicker-guide`, `lamptech-dulux-el`, `philips-tech-review-1985`, `pnnl-cfl-america`, `zeeland-philips-terneuzen`, `streetlightonline-sl18d`, `tue-reinders-1986`, `sob-terneuzen-cart-1978`, `propertynl-terneuzen`).
- `src/data/cfl-era.ts` — `CFL_SOURCES`, `CFL_MILESTONES` (1973–2001+), `CFL_DESIGN_PATHS`, `CFL_SL18_VARIANTS`, `CFL_PARTS` (all 10 cutaway components), and `CFL_ADOPTION_BARRIERS`.
- `src/data/eras.ts`, `src/data/types.ts`, `src/data/seo.ts`, `src/components/light-explorer/seo/SemanticLayer.tsx` — Added `cfl-era` (1980) and updated SEO/semantic copy for eight playable eras.
- `src/lib/store/types.ts`, `src/lib/store/slices/shell.ts` — Added `'cfl'` to `EraId` and marked `cfl` as a walkable campus era.
- `src/components/light-explorer/gateway/workshops.ts`, `TimelineGateway.tsx`, `BulbSilhouette.tsx` — Added `cfl` gateway slot, tint, sizing, and an early integral SL-18 silhouette (folded double-U tube inside outer diffuser + gear collar + E27 cap).
- `src/components/light-explorer/LightExplorerApp.tsx`, `LaboratoryRuntime.tsx`, `CampusJobHud.tsx`, `campus-scenarios.ts`, `FactoryWorker.tsx`, `EraFreeLab.tsx`, `Dialogs.tsx`, `CoachMarks.tsx`, `scene-capture.ts` — Lazy-loaded `CflCampus`, transition/title/caption strings, and shared UI exclusions/wording.

### 3D Scene, Gameplay & Micro-Detail (`src/components/light-explorer/scene/cfl/`)
- `cfl-layout.ts` — Walkable coordinate graph and collision-free routing across Haarmanweg Arrival Yard (`yard`), SL Production Hall (`hall`), Lamp Test & Fit Bay (`testbay`), and 1985 Lamp Warehouse (`warehouse`), with 6 stations (`paths`, `engineering`, `assembly`, `test`, `fit`, `dispatch`) and 3 job benches (`stores`, `assembly`, `test`).
- `cfl-simulation.ts` — Deterministic starter preheat (`CFL_IGNITION_S = 1.6 s`), compressed simulated run-up (`CFL_WARMUP_S = 12 s`), cooling curve (`CFL_COOL_S = 16 s`), and `evaluateCflFit` checking `160 × 72 mm` dimensions and `520 g` mass across three household holders.
- `cfl-evidence.ts` — Room-by-room evidence claims (`Documented`, `Interpretation`, `Simulated`, `Approximate`) and the 6-stop guided tour (`CFL_TOUR`).
- `cfl-scenario.ts` & `src/components/light-explorer/scene/edison/factory-work.ts` — 12-step simplified worker-based SL-18 assembly job (`coat` → `fit` → `seal` → `solder` → `light`).
- `cfl-textures.ts` — Cached procedural canvas textures: Dutch clinker brick (`terneuzenBrickTexture`), galvanized corrugated steel cladding (`corrugatedCladdingTexture`), poured factory concrete (`concreteFloorTexture`), speckled bench laminate (`benchLaminateTexture`), stenciled corrugated cartons (`cartonTexture`), enameled copper winding (`copperWindingTexture`), stacked iron laminations (`laminatedIronTexture`), phosphor powder grain (`phosphorGrainTexture`), prismatic diffuser flutes (`prismaticGlassTexture`), and dado wall tiles (`dadoTileTexture`).
- `CflLamp.tsx` — Full 3D cutaway SL-18 with 10 clickable parts (`outerBulb`, `tube`, `phosphor`, `electrodes`, `choke`, `starter`, `capacitor`, `thermalCutout`, `housing`, `cap`), Fresnel rim glazing, printed collar band (`PHILIPS SL 18W · 240V 50Hz · CRI 80`), tipped-off glass exhaust pip, electrode pinch seals, glowing plasma arc core + strike flash, magnetic glow-starter bimetal/neon preheat flicker (disabled on the 1985 electronic variant), 50 Hz magnetic choke micro-tremor, 75 W GLS coiled-filament reference bulb with thermal inertia, turntable design-path prototypes, and animated `CflJobPiece` choreography.
- `CflInstruments.tsx` — 240 V test console (`CflSwitchgear`) with spring-damped `SL-18 WATTS` and `REL. OUTPUT %` analog dials, live 16-bar `ModulationTrace` (preheat spike, 100 Hz twice-mains ripple on magnetic ballasts, flat high-frequency trace on 1985 electronic), slotted bezel screws, cord grommets, `CRI Ra 80 COLOR TEST` swatches; manual `CflAssemblyTools` with pulsing jig LEDs, phosphor slurry ripple, solder wisps, and aimable swivel work light; `CflFitRig` with physical `160 mm` height gauge, `520 g` brass reference weight, enclosed-bowl interference bob, and underdamped spring sag + sway on the unreinforced pendant cord.
- `CflSite.tsx`, `CflFloor.tsx`, `CflHud.tsx`, `CflCampus.tsx` — Procedural `EquirectangularReflectionMapping` environment map, full-campus shadows, interior conduit & dado wainscoting, sawtooth skylights with spinning roof exhaust ventilator, overhead twin-tube startup shimmer, yard streetlamp & drifting dust motes, 1978-style material cart prop, warehouse racking & adoption chart board, and interactive station/map/records/tour HUD.
- `cfl.test.ts` (and neighbor-year update in `src/components/light-explorer/scene/hid/hid.test.ts`) — Unit tests for timeline ordering, registered sources for all claims/parts/variants/tour stops, collision-free routing across all rooms and stations, complete SL-18 assembly job execution, starter/warm-up simulation, and 520 g holder fit checks.

## 3. Verification

- `bun test src`: **60 pass, 0 fail** across 9 test files (including 4 test suites in `cfl.test.ts`).
- `npx tsc --noEmit`: **0 errors**.
- `npm run lint`: **0 errors** (0 warnings in all CFL files).
- `npm run build`: **Passed** (`next build` + standalone asset copy).
