# Light Explorer — An Interactive 3D History of Electric Lighting

Step into eight working laboratories and relive the inventions that turned electricity into light:

- **1879 — Edison's Menlo Park**: the carbonized cotton-thread experiment, Bristol-board demonstration lamp, filament trials, and vacuum work
- **1904 — The Tungsten Filament**: sintering, ductile wire drawing, the 1910 ductile-tungsten corner
- **1913 — Langmuir's Gas-Filled Lamp**: inert gas filling, coil filaments, the gas cabinet with projected lamp life, the winding challenge
- **1936 — Coiled-Coil Incandescent Lamp**: two-pass winding, argon-rich fill, and a single-versus-double-coil photometry challenge
- **1938 — Commercial Fluorescent Lamp**: phosphor coating, mercury and argon filling, a preheat starter, and white-versus-green photometry from Inman’s 1938 report
- **1959 — GE Quartzline Tungsten-Halogen**: fused-quartz T3 tube (`500T3Q/CL`), iodine-argon dosing, simulated wall blackening vs. regenerative tungsten-iodine return, and period GE 1960 catalog output comparison
- **1962–1965 — High-Intensity Discharge Lamps**: Build Multi-Vapor and Lucalox at Nela Park, move the photometer, probe the spectrum, time a hot restart, fire an alumina sample, and aim the yard floodlight.
- **1980–1989 — Philips SL-18 Compact Fluorescent**: Explore a reconstructed 1989 Terneuzen hall, compare folded/modular/spiral design paths, assemble the integral SL-18, observe the starter preheat and simulated run-up against a 75 W GLS reference, and test the 520 g household holder fit.

Each era is a full 3D scene (React Three Fiber) with day/night mode, guided tours, photo mode,
and interactive experiments. The Achievement Cabinet tracks discoveries across the timeline.

## Tech Stack

| Layer      | Choice                                                    |
| ---------- | --------------------------------------------------------- |
| Framework  | Next.js 16 (App Router) + TypeScript 5                    |
| 3D         | Three.js via @react-three/fiber + @react-three/drei       |
| Styling    | Tailwind CSS 4 + shadcn/ui (New York)                     |
| State      | Zustand (store slices under `src/lib/store/`)             |
| Animation  | Framer Motion                                             |
| Audio      | Web Audio API (`src/lib/explorer-audio.ts`)               |

## Quick Start

Use Node.js 20.9+ with npm, or Bun 1.2+. The test suite uses Bun.

**With Bun:**

```bash
bun install
bun run dev        # → http://localhost:3000
```

**With npm:**

```bash
npm install
npm run dev        # → http://localhost:3000
```

## Project Structure

```
src/
├── app/                      # App Router entry (page, layout, sitemap)
├── components/
│   └── light-explorer/
│       ├── ExplorerGate.tsx      # WebGL2 gate & semantic fallback
│       ├── LightExplorerApp.tsx  # app shell, keyboard shortcuts, dialogs
│       ├── gateway/              # era carousel gateway UI
│       ├── scene/
│       │   ├── campus/           # shared campus walking, job & canvas hooks
│       │   ├── menlo/            # 1879 Menlo Park walkable campus
│       │   ├── edison/           # shared factory floor, scenarios & props
│       │   ├── tungsten/         # 1904 workshop (+ lamp/, workshop/, 1910 corner)
│       │   ├── langmuir/         # 1913 & 1936 gas-filled labs (+ lamp2/)
│       │   ├── fluorescent/      # 1938 Nela Park fluorescent lab
│       │   ├── halogen/          # 1959 Nela Park GE Quartzline lab
│       │   ├── hid/              # 1960s Nela Park HID campus
│       │   ├── cfl/              # 1980–1989 Terneuzen CFL reconstruction
│       │   ├── lamp/             # 1879 Edison lamp model
│       │   └── …                 # shared Bench*, directors, runtime, audio
│       ├── ui/                   # shared HUDs, dialogs, panels, AchievementCabinet
│       └── seo/                  # JSON-LD + semantic layer
├── data/                     # era content, tours, history facts, experiments
├── lib/
│   ├── store/                # Zustand slices (shell, experiment, features…)
│   ├── *.ts                  # physics, audio, quality, textures, records
└── hooks/                    # shared hooks
```

## Scripts

| Script             | What it does                                |
| ------------------ | ------------------------------------------- |
| `dev`              | Next dev server on port 3000                |
| `build` / `start`  | Production build (standalone) and run       |
| `lint`             | ESLint                                      |
| `test`             | Run the test suite with `bun run test`      |

## Notes

- All interaction state (achievements, best times, coach-mark seen flags) is stored
  in `localStorage` — clearing site data resets progress.
- The 3D scene benefits from hardware acceleration; on weak devices the quality
  auto-scales (see `src/lib/device-capability.ts`).
