import { Pick } from '../davy/DavyParts'
import { Pump } from '../delarue/DeLaRuePump'
import { Cable } from './CheltenhamWorkshop'
import type { Vec } from '../davy/DavyParts'
import type { Trial } from './demoleyns-simulation'

const hose: Vec[] = [[-1.22, 0.075, 0], [-1.0, 0.085, -0.17], [-0.63, 0.035, -0.20], [-0.29, 0.035, -0.18], [0.24, 0.112, 0]]
export const PUMP_X = -1.04
export function DeMoleynsPump({ run, stroke }: { run: Trial; stroke: () => void }) {
  return <>
    <Cable points={hose} radius={0.016} />
    <group position-x={PUMP_X}>
      <Pump run={run} />
      <Pick at={[-0.15, 0.37, 0]} size={[0.26, 0.35, 0.18]} name="Work the piston handle" operate={stroke} />
    </group>
  </>
}
