# Playable-era visual detail pass

This note records the visual and interaction changes made after the repository baseline was pushed as `13c7e83`. The pass targets the eight playable eras. The LED roadmap entry remains unchanged.

Historical records guide the subjects and mechanisms. Particles, surface finishes, timing, and exact scene choreography are identified as simulated or interpretive where the records do not establish those details.

## Shared campus effects and surfaces

| Area | Files | Change |
| --- | --- | --- |
| Campus atmosphere | `CampusCanvas.tsx`, `HidDust.tsx` | Added camera-following, era-tinted motes across playable campus views. The motes curl slightly around the pointer and stop under reduced motion. They represent light-catching air, not lamp fill or emitted light. |
| Period ground | `period-textures.ts`, `CampusScene.tsx`, `MenloScene.tsx`, `HidSite.tsx` | Added a deterministic, cached grain texture to reconstructed yards and paths, seeded by era/year. The exact historic paving is undocumented, so the finish remains an interpretive surface treatment. |

## Era details

| Era | Files | Change |
| --- | --- | --- |
| 1879 Menlo Park | `MenloScene.tsx`, `EdisonLamp.tsx`, `VacuumPanel.tsx` | Collecting the documented lampblack sample triggers four rising soot motes. The glass exhaust tip stays open while the pump is connected; deterministic illustrative air tracers drift through it and fade as the vacuum forms. The interface clarifies that air is invisible. Exact particle choreography is interpretive. |
| 1904 tungsten | `Workshop.tsx`, `DepositionCard.tsx` | The patent-based deposition exhibit warms its carbon filament, animates simulated vapor toward it, and gradually changes the filament to a tungsten appearance. The card labels the apparatus reconstruction as simulated. |
| 1913 and 1936 gas-filled lamps | `PeriodEquipment.tsx`, `Effects.tsx` | Four simulated tracers follow the existing manifold during the gas-fill action. The Langmuir gas-mote field now uses repeatable positions, speeds, and phases; its idle rotation also stops under reduced motion. The tracers do not imply that nitrogen or argon is visible. |
| 1938 fluorescent | `FluorescentTube.tsx` | A small simulated pulse sweeps back and forth along the discharge core in a running cutaway. It marks the normally invisible UV discharge and remains still with reduced motion. |
| 1959 halogen | `QuartzlineTube.tsx`, `HalogenBench.tsx` | Baseline cutaway specks drift from the hot coil toward darkening quartz. In iodine mode, cycle particles now travel radially from the coil to the warm wall and back; the UI labels this path schematic, and reduced motion holds particles still. |
| 1962 HID | `HidSite.tsx`, `HidDust.tsx` | Added period-seeded ground grain to the site. The shared dust effect also honors the global reduced-motion preference. |
| 1980 CFL | `CflLamp.tsx` | Added reconstructed starter contacts. The bimetal closes them during preheat and releases them after ignition; reduced motion shows the correct static preheat position. |

## Checks and limits

- The earlier visual pass passed `npx tsc --noEmit`; this follow-up was not typechecked.
- `git diff --check` passed for the current worktree.
- No tests or browser visual review were run. The halogen cycle path, pump-tracer path, particle placement, CFL contact alignment, and animation timing still need an in-scene visual review.
- Ground grain and scene choreography are reconstructions where the records do not specify exact materials or movements.
