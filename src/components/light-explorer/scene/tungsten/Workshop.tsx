'use client'

/**
 * TungstenWorkshop — the 1904 environment: an evidence-based
 * reconstruction of the TYPE of workshop the Just–Hanaman process
 * required (era plan §5, §6). Five stations:
 *   A. Filament preparation bench  (powder, binder, mixing, balance…)
 *   B. Forming station             (die press — paste through a die)
 *   C. Heating / sintering station (muffle furnace + gas)
 *   D. Vacuum / lamp processing    (hand pump, bell jar, gauges)
 *   E. Electrical test bench       (hero lamp, switch, source, meter)
 *
 * Nothing here claims to be the surviving room: the wall card labels
 * the scene "Historical reconstruction".
 *
 * Implementation note: the room is split into per-station modules under
 * `workshop/` — this root is only the composition. Station groups own
 * their internals; cross-station primitives (materials, wire helpers)
 * live in `workshop/shared`.
 */

import { Bench } from './workshop/Bench'
import {
  Floor,
  Walls,
  WindowView,
  LightShaft,
  SceneLabel,
  FilamentBlueprint,
} from './workshop/RoomShell'
import {
  PowderJar,
  BinderStation,
  MortarPestle,
  Balance,
  SampleTrays,
  DiePress,
  PrepNotebooks,
} from './workshop/PrepBench'
import { Furnace, GasLine, FurnaceScrap } from './workshop/FurnaceStation'
import { VacuumStation, ExhaustHose } from './workshop/VacuumStation'
import {
  TestSwitch,
  SourceBox,
  TestMeter,
  TestWiring,
  LampHolder,
  TestNotebook,
} from './workshop/TestBench'
import {
  SpareLamps,
  Stool,
  HangingWorkLamp,
  WallClock,
  ToolBoard,
  TimingWatch,
  SlateBoard,
  FireSandBucket,
  Matchbox,
  WireClippings,
  InkWell,
  FilamentVial,
  WorkshopDust,
} from './workshop/Atmosphere'
import OsramSign from './workshop/OsramSign'
import DuctileCorner from './workshop/DuctileCorner'
import { WorkshopGrounding } from './workshop/Grounding'

export { WorkshopLights } from './workshop/WorkshopLights'

export default function TungstenWorkshop() {
  return (
    <group>
      <Floor />
      <Walls />
      <WindowView />
      <LightShaft />
      <SceneLabel />
      <FilamentBlueprint />
      {/* Station E — test bench (hero) */}
      <Bench position={[0, 0, 0.35]} w={2.6} d={1.1} />
      <LampHolder />
      <TestSwitch />
      <SourceBox />
      <TestMeter />
      <TestWiring />
      <SpareLamps />
      <TestNotebook />
      <Stool />
      <FilamentVial />
      <TimingWatch />
      <Matchbox />
      <WireClippings />
      <InkWell />
      <HangingWorkLamp />
      {/* Station A + B — preparation & forming */}
      <Bench position={[-2.75, 0, -0.75]} rotation={0.5} w={2.2} d={0.95} />
      <PowderJar />
      <BinderStation />
      <MortarPestle />
      <Balance />
      <SampleTrays />
      <PrepNotebooks />
      <DiePress />
      {/* Station C + D — furnace & vacuum */}
      <Bench position={[2.85, 0, -0.45]} rotation={-0.35} w={2.2} d={0.95} />
      <Furnace />
      <VacuumStation />
      {/* stage-08-only exhaust line (lamp tip → station stopcock) */}
      <ExhaustHose />
      <FurnaceScrap />
      <FireSandBucket />
      <GasLine />
      {/* Room dressing */}
      <WallClock />
      <ToolBoard />
      <SlateBoard />
      {/* painted OSRAM wordmark + its three-click charm (the typed
          "osram" spell lives in the app's keyboard layer) */}
      <OsramSign />
      {/* "The Next Chapter · 1910" display — ductile tungsten kept
          honestly OUTSIDE the 1904 story, as a corner teaser */}
      <DuctileCorner />
      <WorkshopGrounding />
      <WorkshopDust />
    </group>
  )
}
