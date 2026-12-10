import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils, Mesh } from 'three'
import { GASES, GAS_IDS } from '@/data/geissler-era'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Cable } from '../demoleyns/CheltenhamWorkshop'
import { GeisslerTubeRig } from './GeisslerTubeRig'
import type { Trial } from './geissler-simulation'

function GlassBulb({ radius, length }: { radius: number; length: number }) {
  return <mesh scale={[radius, length, radius]} renderOrder={2}><sphereGeometry args={[1, 24, 16]} />
    <meshPhysicalMaterial color="#d7ebe1" transparent opacity={0.26} depthWrite={false} roughness={0.18} clearcoat={0.85} /></mesh>
}
const mercury = '#acb9c0'
export function GeisslerMercuryPump({ run, reduced, tubeMounted }: { run: Trial; reduced: boolean; tubeMounted: boolean }) {
  const bulb = useRef<Group>(null), column = useRef<Mesh>(null), handle = useRef<Group>(null)
  const raised = run.pump === 'vessel' || run.pump === 'lower'
  useFrame((_, dt) => {
    const blend = reduced ? 1 : 1 - Math.exp(-9 * dt)
    if (bulb.current) bulb.current.position.y = MathUtils.lerp(bulb.current.position.y, raised ? 0.94 : 0.28, blend)
    if (column.current) {
      column.current.scale.y = MathUtils.lerp(column.current.scale.y, raised ? 0.53 : 0.12, blend)
      column.current.position.y = 0.13 + column.current.scale.y / 2
    }
    if (handle.current) handle.current.rotation.y = MathUtils.lerp(handle.current.rotation.y, run.pump === 'raise' || run.pump === 'vessel' ? Math.PI / 2 : 0, blend)
  })
  return <group name="Torricellian displacement pump">
    <Piece at={[-0.10, 0.04, 0]} size={[1.2, 0.08, 0.54]} color="#78583e" />
    <Pin at={[-0.29, 0.62, -0.11]} radius={0.026} height={1.17} />
    <Piece at={[-0.21, 0.87, -0.04]} size={[0.23, 0.04, 0.16]} color="#987d4e" metal={0.55} />
    <group position={[-0.13, 0.70, 0.015]}><GlassBulb radius={0.12} length={0.19} /></group>
    <mesh position={[-0.13, 0.36, 0.015]}><cylinderGeometry args={[0.033, 0.033, 0.48, 18, 1, true]} />
      <meshStandardMaterial color="#cadfd9" transparent opacity={0.38} depthWrite={false} /></mesh>
    <mesh ref={column} position={[-0.13, 0.19, 0.015]} scale-y={0.12}><cylinderGeometry args={[0.025, 0.025, 1, 18]} />
      <meshStandardMaterial color={mercury} metalness={0.75} roughness={0.21} /></mesh>
    <Pin at={[-0.13, 0.94, 0.015]} radius={0.022} height={0.15} color="#c4cccc" />
    <group ref={handle} position={[-0.13, 1.0, 0.055]}><Piece at={[0, 0, 0]} size={[0.19, 0.03, 0.045]} color="#959d92" /></group>
    <Cable radius={0.018} points={[[-0.13, 0.17, 0.015], [-0.12, 0.085, 0.14], [0.14, 0.08, 0.17], [0.24, 0.15, 0.08]]} />
    <Pin at={[0.24, 0.52, 0.08]} radius={0.014} height={0.84} color="#969b98" />
    <group ref={bulb} position={[0.24, 0.28, 0.08]}><GlassBulb radius={0.095} length={0.10} />
      <mesh scale={[0.087, 0.055, 0.087]} position-y={-0.027}><sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color={mercury} metalness={0.75} roughness={0.21} /></mesh>
      <Piece at={[0.08, 0, 0]} size={[0.12, 0.035, 0.05]} color="#806447" /></group>
    {tubeMounted && <group position={[-0.78, 0.01, 0.18]}><GeisslerTubeRig run={run} reduced={reduced} inspection="Assembly" /></group>}
    <Cable radius={0.012} color="#a4baba" points={[[-0.13, 0.95, 0.015], [-0.20, 0.98, 0.015], [-0.68, 0.98, 0.05], [-0.78, 0.86, 0.18], [-0.78, run.sealed || !tubeMounted ? 0.48 : 0.37, 0.18]]} />
    <Piece at={[-0.48, 0.55, -0.045]} size={[0.115, 0.98, 0.055]} color="#b4a17d" />
    {Array.from({ length: 10 }, (_, i) => <Piece key={i} at={[-0.48, 0.13 + 0.085 * i, -0.009]} size={[i % 3 ? 0.045 : 0.085, 0.006, 0.01]} color="#4b453c" />)}
    <mesh position={[-0.50, 0.51, -0.006]}><cylinderGeometry args={[0.016, 0.016, 0.77, 12]} />
      <meshStandardMaterial color="#c5d8d2" transparent opacity={0.4} depthWrite={false} /></mesh>
    <Pin at={[-0.50, 0.13 + run.mmHg / 2000, 0]} height={Math.max(0.001, run.mmHg / 1000)} radius={0.010} color={mercury} />
    <Plaque at={[-0.43, 0.20, 0.27]} width={0.43} text={run.mmHg.toFixed(run.mmHg < 10 ? 2 : 0) + ' mmHg'} />
    <group position={[0.65, 0, -0.03]}>
      {GAS_IDS.map((g, i) => <group key={g} position={[(i % 3 - 1) * 0.134, 0.12, Math.floor(i / 3) * 0.17]}>
        <GlassBulb radius={0.056} length={0.105} /><Pin at={[0, 0.12, 0]} radius={0.016} height={0.06} color="#98784c" />
        <Plaque at={[0, 0.005, 0.055]} width={0.092} text={GASES[g].symbol} />
      </group>)}
    </group>
  </group>
}
