'use client'

/**
 * LangmuirWorkshop — the 1913 environment composition. Stations:
 *   center  — test bench + hero gas-filled lamp
 *   left    — gas station (nitrogen cylinder, manometer, pump)
 *   right   — comparison rack (aged bulbs, life-test rack)
 *   back    — plotting desk under the measured curves
 * Reuses the Budapest workshop's bench and a few atmosphere props —
 * same period, different room.
 */

import { Bench } from '../tungsten/workshop/Bench'
import {
  Floor,
  Walls,
  WindowWall,
  LightShaft,
  SceneLabel,
  CurvesChart,
} from './Room'
import {
  LampHolder,
  TestSwitch,
  MeteringPanel,
  TestWiring,
  GasStation,
  CompareBench,
  MeasureDesk,
  GroundingStrip,
} from './Stations'
import {
  Stool,
  WallClock,
  HangingWorkLamp,
  FireSandBucket,
  WorkshopDust,
} from '../tungsten/workshop/Atmosphere'
import { WindingBench } from './WindingBench'
import LangmuirDressing from './Dressing'

export { LabLights, SceneSky } from './LabLights'

export default function LangmuirWorkshop({ incandescent = false }: { incandescent?: boolean }) {
  return (
    <group>
      <Floor />
      <Walls incandescent={incandescent} />
      <WindowWall />
      <LightShaft />
      <SceneLabel incandescent={incandescent} />
      {!incandescent && <CurvesChart />}
      {/* Station E — test bench (hero) */}
      <Bench position={[0, 0, 0.35]} w={2.6} d={1.1} />
      <LampHolder />
      <TestSwitch />
      <MeteringPanel />
      <TestWiring />
      <Stool />
      <FireSandBucket />
      {/* Station A — gas (left back). The station is built in bench-local
          coordinates; this transform pairs it with its bench. */}
      <Bench position={[-2.75, 0, -0.75]} rotation={0.5} w={2.2} d={0.95} />
      <group position={[-2.75, 0, -0.75]} rotation={[0, 0.5, 0]}>
        <GasStation incandescent={incandescent} />
      </group>
      {/* Station B — comparison rack (right back) */}
      <Bench position={[2.85, 0, -0.45]} rotation={-0.35} w={2.2} d={0.95} />
      <group position={[2.85, 0, -0.45]} rotation={[0, -0.35, 0]}>
        <CompareBench incandescent={incandescent} />
      </group>
      {/* Station D — winding bench (front left): the coil-winding
          station the optional winding challenge plays on */}
      <Bench position={[-2.6, 0, 1.35]} rotation={-0.35} w={2.0} d={0.85} />
      <group position={[-2.6, 0, 1.35]} rotation={[0, -0.35, 0]}>
        <WindingBench incandescent={incandescent} />
      </group>
      {/* Station C — plotting desk (back wall) */}
      <MeasureDesk incandescent={incandescent} />
      {/* Room dressing */}
      <WallClock />
      <HangingWorkLamp />
      <GroundingStrip />
      <WorkshopDust />
      {/* the 1904-parity dressing pass: research board, chalk slate,
          glassware shelf, supply crate */}
      {!incandescent && <LangmuirDressing />}
    </group>
  )
}
