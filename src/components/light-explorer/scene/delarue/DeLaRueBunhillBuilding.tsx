import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils } from 'three'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { OpenVolume } from '../lindsay/LindsayReadingRail'
import { BUNHILL_LAYOUT as venue } from './delarue-bunhill-layout'
import { block, Blocks, Brass, Floor, Worktable, type Block } from './LondonStreet'
import { TubeRig, type Inspection } from './DeLaRueTubeRig'
import { FahrenheitDial, Pump } from './DeLaRuePump'
import type { StopId } from './delarue-layout'
import type { VisitorWork } from '../campus/visitor-work'
import type { Action, Cells, Trial } from './delarue-simulation'

function Troughs({ cells }: { cells: Cells }) {
  const selector = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!selector.current) return
    const end = selector.current.position
    end.x = MathUtils.damp(end.x, ((cells <= 6 ? cells - 1 : 12 - cells) - 2.5) * 0.136, 10, dt)
    end.z = MathUtils.damp(end.z, cells <= 6 ? -0.0765 : 0.0765, 10, dt)
  })
  const blocks = useMemo(() => {
    const parts: Block[] = []
    for (let i = 0; i < 12; i++) {
      const row = Math.floor(i / 6),
        column = row === 0 ? i % 6 : 5 - (i % 6)
      const x = (column - 2.5) * 0.136,
        z = (row - 0.5) * 0.153
      parts.push(
        block([x, 0.055, z], [0.127, 0.11, 0.127], '#6c4f3a'),
        block([x, 0.113, z], [0.116, 0.012, 0.116], '#498991'),
        block([x, 0.122, z], [0.1016, 0.045, 0.009], '#b5afa0'),
        block([x + 0.058, 0.109, z + 0.034], [0.03, 0.016, 0.032], '#aa7650'),
        block([x, 0.14, z - 0.014], [0.108, 0.014, 0.012], '#856849'),
      )
      if (i < cells - 1) {
        const dz = i === 5 ? 0.153 : 0,
          dx = dz ? 0 : row === 0 ? 0.136 : -0.136
        parts.push(
          block([x + dx / 2, 0.155, z + dz / 2], [Math.hypot(dx, dz), 0.009, 0.016], '#d5b16a', -Math.atan2(dz, dx)),
        )
      }
    }
    parts.push(block([0, 0.022, 0.157], [0.86, 0.031, 0.039], '#997550'))
    return parts
  }, [cells])
  return (
    <group name="Twelve five-inch painted copper cells">
      <Blocks blocks={blocks} />
      <group ref={selector} name="Brass bridge selector" position={[0.068, 0.164, -0.0765]}>
        <Piece at={[0, 0, 0]} size={[0.055, 0.015, 0.045]} color="#e3ca83" metal={0.55} />
        <Pin at={[0, 0.020, 0]} height={0.033} radius={0.013} color="#826941" />
      </group>
      <mesh position={[-0.31, 0.24, -0.081]}>
        <cylinderGeometry args={[0.036, 0.005, 0.048, 16, 1, true]} />
        <meshStandardMaterial color="#a8b9a7" />
      </mesh>
      <Pin at={[-0.31, 0.18, -0.081]} radius={0.005} height={0.095} color="#9faea6" />
    </group>
  )
}
function SingleCell({ lit }: { lit: boolean }) {
  return (
    <group name="1836 single open-air cell">
      <Piece at={[0, 0.017, 0]} size={[0.25, 0.034, 0.19]} color="#67503e" />
      <Piece at={[0, 0.096, -0.028]} size={[0.075, 0.116, 0.067]} color="#a26d47" />
      <Piece at={[0, 0.156, -0.028]} size={[0.065, 0.006, 0.057]} color="#458593" />
      <Piece at={[0, 0.12, -0.028]} size={[0.0508, 0.1016, 0.004]} color="#aaa99b" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Brass at={[s * 0.014, 0.062, 0.061]} radius={0.004} height={0.056} />
          <Piece at={[s * 0.01, 0.088, 0.061]} size={[0.008, 0.004, 0.007]} color="#a88653" />
        </group>
      ))}
      <mesh position={[0, 0.088, 0.061]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.0254 / 60, 0.0254 / 60, 0.0127, 8]} />
        <meshStandardMaterial emissive="#e88741" color="#bab5a5" emissiveIntensity={lit ? 1.8 : 0} />
      </mesh>
    </group>
  )
}
const Books = memo(function Books() {
  const blocks = useMemo(
    () =>
      Array.from({ length: 3 }, (_, j) =>
        Array.from({ length: 9 }, (_, i) =>
          block(
            [-2.85 + i * 0.16, 1.32 + j * 0.35, -3.37],
            [0.125, 0.22 + (i % 3) * 0.025, 0.13],
            ['#634838', '#566456', '#7c5546'][i % 3],
          ),
        ),
      ).flat(),
    [],
  )
  return (
    <>
      <Blocks blocks={blocks} />
      {[0, 1, 2].map((i) => (
        <Piece key={i} at={[-2.2, 1.18 + i * 0.35, -3.36]} size={[1.67, 0.045, 0.26]} color="#735943" />
      ))}
    </>
  )
})
export function DeLaRueBunhillBuilding({
  run,
  work,
  inspection,
  select,
  operate,
  active,
  single,
  night,
}: {
  run: Trial
  work: VisitorWork
  inspection: Inspection
  select: (s: StopId) => void
  operate: (a: Action) => void
  active: StopId | null
  single: boolean
  night: boolean
}) {
  const [battery, pump, trial, ledger] = venue.obstacles
  return (
    <group name="110 Bunhill Row · reconstructed workshop section">
      <Floor outline={venue.outline} height={3.46} color="#e2cfab" ceiling />
      <Books />
      <pointLight position={[0, 2.85, -6]} color="#ffdfb1" intensity={night ? 9 : 17} distance={15} />
      <Worktable fixture={battery} select={() => select('battery')}>
        <group position-x={-0.64}>
          <SingleCell lit={single} />
          <Plaque text="1836 · ONE CELL" width={0.29} at={[0, 0.037, 0.165]} tilt={-1.25} />
        </group>
        <group position-x={0.17}>
          <Troughs cells={run.cells} />
        </group>
        <Plaque text="1837  ·  COPPER SULPHATE" width={0.57} at={[0.15, 0.03, 0.26]} tilt={-1.24} />
      </Worktable>
      <Worktable fixture={pump} select={() => select('pump')}>
        <group position-x={-0.44}>
          <TubeRig {...{ run, inspection }} work={active === 'pump' ? work : undefined}
            choose={active === 'pump' ? wire => operate(run.fused && wire === run.wire ? { type: 'replace' } : { type: 'wire', wire }) : undefined} />
        </group>
        <group
          position-x={0.54}
          onClick={(e) => {
            if (e.delta < 6 && active === 'pump') {
              e.stopPropagation()
              operate({ type: 'stroke' })
            }
          }}
        >
          <Pump run={run} />
        </group>
        <Piece at={[0.12, 0.067, 0]} size={[0.24, 0.016, 0.016]} color="#b08c52" />
      </Worktable>
      <Worktable fixture={trial} select={() => select('trial')}>
        <group position-x={-0.32}>
          <TubeRig {...{ run, inspection }} work={active === 'trial' ? work : undefined} />
        </group>
        <group position={[0.49, 0.195, -0.05]}>
          <FahrenheitDial kelvin={run.kelvin} />
        </group>
        <group
          position={[0.52, 0, 0.22]}
          onClick={(e) => {
            if (e.delta < 6 && active === 'trial') {
              e.stopPropagation()
              operate({ type: 'contact' })
            }
          }}
        >
          <Piece at={[0, 0.017, 0]} size={[0.22, 0.034, 0.092]} color="#4f3d2a" />
          {[-0.08, 0.08].map((x) => (
            <Brass key={x} at={[x, 0.054, 0]} radius={0.016} height={0.04} />
          ))}
          <group position={[-0.08, 0.075, 0]} rotation-z={run.closed ? 0 : 0.57}>
            <Piece at={[0.085, 0, 0]} size={[0.17, 0.016, 0.025]} color="#c7a368" />
          </group>
        </group>
      </Worktable>
      <Worktable fixture={ledger} select={() => select('ledger')}>
        <group rotation-x={-1.23} position={[0, 0.095, 0]}>
          <OpenVolume width={0.62} kind="ledger" />
        </group>
        <Brass at={[0.43, 0.05, -0.08]} radius={0.04} height={0.095} />
        <Plaque text="EVIDENCE & ACCOUNTS" width={0.49} at={[0, 0.025, 0.28]} tilt={-1.19} />
      </Worktable>
      <Plaque text="Section cut · Reconstructed assumption" width={1.64} at={[-1.85, 2.12, -3.425]} />
    </group>
  )
}
