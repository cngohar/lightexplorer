import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { ROD_ASSEMBLY } from '@/data/swan-survey'
import { Piece, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Cable } from '../demoleyns/CheltenhamWorkshop'
import { PUMP_PRESSURE, delivered, type Burner, type LampBurner, type Stage, type Trial } from './swan-simulation'

const brass = '#b18b4c', wood = '#67412e', glass = '#bad7cd'
function Envelope({ at, size, dark = false }: { at: Vec; size: Vec; dark?: boolean }) {
  return <mesh position={at} scale={size} renderOrder={2}><sphereGeometry args={[1, 32, 22]} />
    <meshPhysicalMaterial color={dark ? '#393632' : glass} roughness={0.13} metalness={0.05} clearcoat={1} transparent
      opacity={dark ? 0.79 : 0.21} depthWrite={false} />
  </mesh>
}
function Carbon({ material, lit, broken }: { material: LampBurner; lit?: boolean; broken?: boolean }) {
  const color = lit ? '#fff4b7' : '#302825'
  if (material === 'thread') return <Cable points={[[-0.017, 0.072, 0], [-0.017, 0.095, 0], [0, 0.118, 0], [0.017, 0.095, 0], [0.017, 0.072, 0]]} color={color} radius={0.00075} />
  return <group position-y={0.105}>
    {(broken ? [-0.012, 0.012] : [0]).map(x => <mesh key={x} position-x={x} rotation-z={Math.PI / 2}>
      <cylinderGeometry args={[0.00070, 0.00070, broken ? 0.013 : 0.036, 10]} />
      <meshStandardMaterial color={color} emissive="#ffac52" emissiveIntensity={lit ? 3.1 : 0} />
    </mesh>)}
  </group>
}
export const SwanLamp = memo(function SwanLamp({ material, lit = false, dark = false, broken = false }: {
  material: LampBurner; lit?: boolean; dark?: boolean; broken?: boolean
}) {
  const { height, width, depth } = ROD_ASSEMBLY
  return <group name={material === 'rod' ? '1878–79 carbon-pencil lamp' : '1880 thread burner'}>
    <Piece at={[0, 0.008, 0]} size={[width, 0.016, depth]} color={wood} />
    <Pin at={[0, 0.024, 0]} radius={0.023} height={0.016} color={brass} />
    <Envelope at={[0, 0.090, 0]} size={[0.032, 0.058, 0.031]} dark={dark} />
    <Pin at={[0, 0.148, 0]} radius={0.0025} height={2 * (height - 0.148)} color="#c4d9d2" />
    {[-1, 1].map(side => <group key={side}>
      <Pin at={[side * 0.055, 0.026, 0]} radius={0.0065} height={0.022} color={brass} />
      <Piece at={[side * 0.055, 0.034, 0]} size={[0.018, 0.004, 0.008]} color={brass} metal={0.55} />
      <Cable points={[[side * 0.055, 0.028, 0], [side * 0.042, 0.020, 0], [side * 0.012, 0.035, 0], [side * 0.018, material === 'rod' ? 0.105 : 0.072, 0]]} color="#8e8372" radius={0.0011} />
    </group>)}
    <Carbon material={material} lit={lit} broken={broken} />
    {lit && <pointLight position={[0, 0.104, 0.01]} color="#ffd092" distance={0.48} intensity={0.18} />}
  </group>
})
function TransitBox({ at, closed }: { at: Vec; closed: boolean }) {
  return <group position={at} name="Padded postal box">
    <Piece at={[0, 0.024, 0]} size={[0.44, 0.047, 0.29]} color={wood} />
    <Piece at={[0, 0.058, 0]} size={[0.39, 0.035, 0.25]} color="#c3aa78" />
    {[-1, 1].map(s => <group key={s}>
      <Piece at={[s * 0.211, 0.10, 0]} size={[0.022, 0.16, 0.29]} color="#a77f55" />
      <Piece at={[0, 0.10, s * 0.135]} size={[0.42, 0.16, 0.02]} color="#9b7550" />
    </group>)}
    <group position={[0, closed ? 0.19 : 0.29, closed ? 0 : -0.148]} rotation-x={closed ? 0 : -1.32}>
      <Piece at={[0, 0, 0]} size={[0.45, 0.026, 0.3]} color="#977450" />
      <Plaque at={[0, 0.015, 0]} tilt={-Math.PI / 2} width={0.24} text="GLASS · WITH CARE" />
    </group>
  </group>
}
export function BurnerBench({ selected, stage }: { selected: Burner; stage: Stage }) {
  return <group name="Swan’s preparation bench">
    <Piece at={[-0.28, 0.033, 0.04]} size={[0.94, 0.066, 0.49]} color="#685f4e" />
    <Piece at={[-0.54, 0.071, 0.06]} size={[0.15, 0.008, 0.065]} color={selected === 'paper' ? '#403831' : '#b59d74'} />
    <group position={[-0.29, 0.077, 0.06]} rotation-z={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.006} height={0.19} color="#3b322e" /></group>
    <Cable points={[[-0.10, 0.075, 0.11], [-0.09, 0.077, 0.025], [-0.03, 0.077, 0.008], [0.005, 0.075, 0.115]]} radius={0.003} color={selected === 'thread' && stage !== 'stock' && stage !== 'treated' ? '#332b29' : '#e4d4b2'} />
    <Pin at={[-0.95, 0.105, 0]} radius={0.115} height={0.21} color="#6d6153" />
    <Pin at={[-0.95, 0.216, 0]} radius={0.093} height={0.022} color="#302e28" />
    <Pin at={[0.34, 0.062, 0]} radius={0.125} height={0.124} color="#a89981" />
    <Pin at={[0.34, 0.126, 0]} radius={0.108} height={0.007} color="#9ea993" />
    <Plaque at={[0.34, 0.045, 0.124]} width={0.23} text="1880 · 2 to 1" />
    <TransitBox at={[0.90, 0, -0.005]} closed={stage === 'posted'} />
  </group>
}
function MercuryDrops({ reduced }: { reduced: boolean }) {
  const drops = useRef<Group>(null)
  useFrame(({ clock }) => { if (drops.current && !reduced) drops.current.position.y = -(clock.elapsedTime * 0.31 % 0.13) })
  return <group ref={drops} name="Mercury drops in the fall tube">{[0, 1, 2, 3, 4, 5].map(i =>
    <mesh key={i} position={[0.08, 1.0 - i * 0.13, 0.02]} scale={[0.011, 0.025, 0.011]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#a3afb5" metalness={0.8} roughness={0.25} /></mesh>)}</group>
}
export function PumpBench({ burner, stage, reduced }: { burner: LampBurner; stage: Stage; reduced: boolean }) {
  const pressure = PUMP_PRESSURE[stage]
  const hasGlobe = pressure !== undefined || stage.startsWith('sealed')
  return <group name="Stearn–Sprengel drop pump and Topham blowlamp">
    <Piece at={[0.15, 0.039, -0.02]} size={[0.85, 0.078, 0.48]} color={wood} />
    <Pin at={[-0.20, 0.69, -0.085]} radius={0.026} height={1.27} color={brass} />
    <Piece at={[-0.064, 1.16, -0.04]} size={[0.32, 0.043, 0.11]} color={brass} />
    <Envelope at={[0.08, 1.22, 0.02]} size={[0.125, 0.17, 0.125]} />
    <mesh position={[0.08, 1.18, 0.02]} scale={[0.115, 0.09, 0.115]}><sphereGeometry args={[1, 18, 10]} /><meshStandardMaterial color="#a4aeb2" metalness={0.76} /></mesh>
    <mesh position={[0.08, 0.60, 0.02]}><cylinderGeometry args={[0.021, 0.021, 1.0, 14, 1, true]} /><meshStandardMaterial color={glass} transparent opacity={0.52} depthWrite={false} /></mesh>
    {pressure !== undefined && <MercuryDrops reduced={reduced} />}
    <Pin at={[0.08, 0.115, 0.02]} radius={0.091} height={0.093} color="#a4aaa7" />
    <Pin at={[0.39, 0.24, 0]} radius={0.028} height={0.35} color={brass} />
    <Piece at={[0.39, 0.39, 0.03]} size={[0.21, 0.035, 0.045]} color="#654631" />
    <Cable points={[[0.08, 1.03, 0.02], [-0.05, 1.02, 0.02], [-0.42, 0.82, 0.04], [-0.54, 0.41, 0.08], [-0.54, 0.155, 0.08]]} radius={0.013} color="#a5bcb0" />
    {hasGlobe && <group position={[-0.54, 0, 0.08]}><SwanLamp material={burner} lit={stage === 'outgassed'} /></group>}
    <Pin at={[-0.89, 0.09, 0.03]} height={0.18} radius={0.083} color={brass} />
    <group position={[-0.83, 0.20, 0.03]} rotation-z={-0.98}><Pin at={[0, 0, 0]} height={0.22} radius={0.017} color="#554a3d" /></group>
    {stage === 'posted' && <mesh position={[-0.72, 0.27, 0.03]} rotation-z={-0.99}><coneGeometry args={[0.016, 0.12, 12]} /><meshBasicMaterial color="#ecbc77" /></mesh>}
    <TransitBox at={[0.90, 0, 0]} closed={stage === 'posted' || !!delivered(stage)} />
  </group>
}
export function LectureBench({ run }: { run: Trial }) {
  const lit = run.lecture === 'running' || run.lecture === 'steady'
  return <group name="Carbon-rod lecture apparatus">
    <SwanLamp material="rod" lit={lit} broken={run.lecture === 'burnout'} dark={run.lecture === 'blackened'} />
    {[-1, 1].map(side => <Cable key={side} points={[[side * 0.055, 0.031, 0], [side * 0.12, 0.013, -0.03], [side * 0.32, 0.014, -0.13], [side * 0.85, 0.05, -0.12]]} radius={0.006} color="#6f4e38" />)}
    <Piece at={[0.64, 0.031, -0.08]} size={[0.40, 0.062, 0.25]} color={wood} />
    <KnifeSwitch x={0.64} z={-0.08} on={lit} />
    <Plaque at={[0, 0.004, 0.092]} tilt={-Math.PI / 2} width={0.16} text="Carbon pencil · 1879" />
  </group>
}
function KnifeSwitch({ x, z, on }: { x: number; z: number; on: boolean }) {
  return <group position={[x, 0.068, z]}>
    {[-0.12, 0.12].map(off => <Pin key={off} at={[off, 0.036, 0]} radius={0.024} height={0.072} color={brass} />)}
    <group position={[-0.12, 0.082, 0]} rotation-z={on ? 0 : 0.75}>
      <Piece at={[0.13, 0, 0]} size={[0.26, 0.027, 0.036]} color={brass} metal={0.52} />
      <Piece at={[0.25, 0.027, 0]} size={[0.077, 0.044, 0.065]} color="#42382d" />
    </group>
  </group>
}
export function HallBoard({ run }: { run: Trial }) {
  return <group name="External feeder and gas stopcock">
    <Piece at={[0.2, 0.034, 0]} size={[0.65, 0.068, 0.32]} color={wood} />
    <KnifeSwitch x={0.20} z={0} on={run.hall === 'lit'} />
    <group position={[-0.77, 0, 0]}><SwanLamp material="thread" lit={run.hall === 'lit'} dark={run.hall === 'blackened'} /></group>
    <Pin at={[-0.39, 0.13, 0]} radius={0.031} height={0.26} color={brass} />
    <group position={[-0.39, 0.27, 0]} rotation-y={run.gas ? 0 : Math.PI / 2}><Piece at={[0, 0, 0]} size={[0.23, 0.05, 0.065]} color="#7e4b37" /></group>
    <Plaque at={[0.19, 0.006, 0.25]} tilt={-Math.PI / 2} width={0.44} text="EXTERNAL FEEDER" />
    <Piece at={[0.86, 0.036, 0]} size={[0.34, 0.072, 0.36]} color="#77694e" />
    <Plaque at={[0.86, 0.079, 0]} tilt={-Math.PI / 2} width={0.29} text="LECTURE LEDGER" />
  </group>
}
