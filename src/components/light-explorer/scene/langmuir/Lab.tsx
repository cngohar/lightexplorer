'use client'

/**
 * LangmuirWorkshop — the 1913 environment composition. Stations:
 *   center  — test bench + hero gas-filled lamp
 *   left    — gas station (nitrogen cylinder, manometer, pump) + the
 *             vacuum bench: McLeod gauge, liquid-air cold trap, heated
 *             copper-turnings O₂ scrubber (Phase C apparatus)
 *   right   — comparison rack (aged vacuum Mazda B vs clear nitrogen
 *             Mazda C, life-test rack)
 *   back    — plotting desk under the measured curves
 * The room shell (Room.tsx) is the Schenectady research-lab room; the
 * period bench and atmosphere props are shared with the 1904 workshop.
 * The 1900–1950 Archive Corner is taught in the notebook dialog here and
 * as the walk-up exhibit wall in the campus lab wing (SchenectadyScene);
 * items dated after 1914 appear ONLY there, labeled as archive entries.
 */

import { useExplorer } from '@/lib/explorer-store'
import { CopperScrubber, LiquidAirTrap, MazdaComparisonRack, McLeodGauge } from '../schenectady/Apparatus'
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
  // the Mazda C on the comparison rack burns with the visitor's circuit
  const powered = useExplorer((s) => s.powered && !s.broken)
  return (
    <group>
      <Floor />
      <Walls incandescent={incandescent} />
      <WindowWall />
      <LightShaft />
      <SceneLabel incandescent={incandescent} />
      {!incandescent && <CurvesChart />}
      {/* Vacuum bench (back-left corner, beside the gas station's cylinder):
          McLeod gauge, liquid-air cold trap, heated copper-turnings O₂ scrubber.
          Educational models — scales are painted, the mercury is static. */}
      {!incandescent && (
        <group name="1913 vacuum & gas apparatus (educational models)">
          <Bench position={[-4.5, 0, -2.95]} w={1.4} d={0.7} />
          <McLeodGauge position={[-5.0, 1.0, -2.99]} />
          <LiquidAirTrap position={[-4.5, 1.0, -2.95]} />
          <CopperScrubber position={[-4.02, 1.0, -2.93]} />
        </group>
      )}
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
        {/* Mazda B (vacuum, blackened) vs Mazda C (nitrogen, clear) — the C burns with the circuit */}
        {!incandescent && <MazdaComparisonRack position={[0.62, 1.0, 0.1]} rotation={-0.25} night={powered} />}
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
