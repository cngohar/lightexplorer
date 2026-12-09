import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Group, InstancedMesh, Matrix4, Mesh, Vector2 } from 'three'
import type { Inspection } from '@/data/davy-era'
import { PLATE_SIDE } from './davy-layout'
import { LINKS, TROUGHS, type DavyControls, type DavyRun, type LinkId } from './davy-simulation'
import { Piece, Pin, Pick, type Vec } from './DavyParts'
import { Plaque } from './DavyPlaque'

function PlateRow({ silver, lift }: { silver: boolean; lift: number }) {
  const anodes = useRef<InstancedMesh>(null), cathodes = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const pose = new Matrix4()
    for (let i = 0; i < 50; i++) {
      const x = (i - 24.5) * 0.022
      anodes.current!.setMatrixAt(i, pose.makeTranslation(x, 0.098 + lift, 0))
      cathodes.current!.setMatrixAt(i, pose.makeTranslation(x + 0.0035, 0.098 + lift, 0))
    }
    for (const ref of [anodes, cathodes]) {
      ref.current!.instanceMatrix.needsUpdate = true
      ref.current!.computeBoundingSphere()
    }
  }, [lift])
  return <>
    <instancedMesh ref={anodes} args={[undefined, undefined, 50]}><boxGeometry args={[0.003, PLATE_SIDE, PLATE_SIDE]} /><meshStandardMaterial color={silver ? '#d9d8d1' : '#bd7b4e'} metalness={0.63} roughness={0.35} /></instancedMesh>
    <instancedMesh ref={cathodes} args={[undefined, undefined, 50]}><boxGeometry args={[0.003, PLATE_SIDE, PLATE_SIDE]} /><meshStandardMaterial color="#899693" metalness={0.49} roughness={0.45} /></instancedMesh>
  </>
}
function CoatedJar() {
  // Davy also mentions transferring charge to coated jars. The form is reconstructed.
  return <group position={[0.96, 0, -0.44]}>
    <Pin at={[0, 0.085, 0]} radius={0.070} height={0.17} color="#87918b" />
    <mesh position-y={0.19}><cylinderGeometry args={[0.059, 0.069, 0.065, 18]} /><meshStandardMaterial color="#a3b8ae" transparent opacity={0.63} roughness={0.2} /></mesh>
    <Pin at={[0, 0.23, 0]} radius={0.059} height={0.018} color="#785840" />
    <Pin at={[0, 0.273, 0]} radius={0.006} height={0.09} />
    <mesh position-y={0.326}><sphereGeometry args={[0.017, 12, 8]} /><meshStandardMaterial color="#b69a61" metalness={0.48} /></mesh>
  </group>
}

// Numbering follows the connected bank around the table, starting at the rear left.
const boxes: Vec[] = [[-0.67, 0, -0.225], [0.67, 0, -0.225], [0.67, 0, 0.225], [-0.67, 0, 0.225]]
const bridges: { id: LinkId; pivot: Vec; length: number; yaw: number }[] = [
  { id: LINKS[0], pivot: [-0.116, 0.188, -0.15], length: 0.232, yaw: 0 },
  { id: LINKS[1], pivot: [1.224, 0.188, -0.15], length: 0.45, yaw: -Math.PI / 2 },
  { id: LINKS[2], pivot: [0.116, 0.188, 0.30], length: 0.232, yaw: Math.PI },
]
const jugProfile = [[0.045, 0], [0.065, 0.012], [0.082, 0.055], [0.079, 0.112], [0.056, 0.153], [0.059, 0.186], [0.064, 0.193], [0.056, 0.193], [0.050, 0.168]].map(([r, h]) => new Vector2(r, h))

function Trough({ index, level, inspection, pour }: { index: number; level: number; inspection: Inspection; pour: () => void }) {
  const exploded = inspection === 'Disassemble', cutaway = inspection === 'Cutaway' || exploded
  const liquidHeight = 0.119 * level
  const wood = '#805538'
  return <group position={boxes[index]}>
    <Piece at={[0, 0.013, 0]} size={[1.2, 0.026, 0.215]} color={wood} />
    <Piece at={[0, 0.077, -0.1]} size={[1.2, 0.14, 0.018]} color={wood} />
    {!cutaway && <Piece at={[0, 0.072, 0.1]} size={[1.2, 0.135, 0.018]} color={wood} />}
    {[-1, 1].map((s) => <group key={s}>
      <Piece at={[s * (exploded ? 0.67 : 0.59), 0.078, 0]} size={[0.023, 0.151, 0.216]} color={wood} />
      <Pin at={[s * 0.554, 0.161, 0.075]} radius={0.024} height={0.065} />
      <Piece at={[s * 0.45, 0.070, 0.111]} size={[0.035, 0.13, 0.006]} color="#514536" metal={0.42} />
    </group>)}
    {level > 0 && <mesh position={[0, 0.026 + liquidHeight / 2, 0]} scale-y={liquidHeight}>
      <boxGeometry args={[1.145, 1, 0.182]} /><meshStandardMaterial color="#8ebca9" transparent opacity={cutaway ? 0.54 : 0.76} depthWrite={false} roughness={0.19} />
    </mesh>}
    <PlateRow silver={index === 3} lift={exploded ? 0.22 : 0} />
    <Plaque text={'Trough ' + TROUGHS[index]} at={[0, 0.091, 0.116]} width={0.32} tilt={-0.45} />
    <Pick name={'Trough ' + TROUGHS[index]} at={[0, exploded ? 0.23 : 0.125, 0]} size={[1.10, exploded ? 0.35 : 0.12, 0.21]} operate={pour} />
  </group>
}
function CopperLink({ bridge, joined, reduced, toggle }: { bridge: typeof bridges[number]; joined: boolean; reduced: boolean; toggle: () => void }) {
  const strip = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!strip.current) return
    const target = joined ? 0 : 0.84
    strip.current.rotation.z += (target - strip.current.rotation.z) * (reduced ? 1 : 1 - Math.exp(-12 * dt))
  })
  const { id, pivot, length, yaw } = bridge
  return <group position={pivot} rotation-y={yaw}>
    <group ref={strip} rotation-z={0.84}>
      <Piece at={[length / 2, 0.006, 0]} size={[length, 0.016, 0.039]} color="#bc784e" metal={0.53} />
      <Pin at={[length - 0.008, 0.016, 0]} radius={0.019} height={0.018} color="#d8a56b" />
      <Pick name={'Copper link ' + id} at={[length / 2, 0.012, 0]} size={[length + 0.02, 0.085, 0.11]} operate={toggle} />
    </group>
    <Pin at={[0, 0.016, 0]} radius={0.015} height={0.028} />
  </group>
}
function PouringJug({ run, reduced }: { run: DavyRun; reduced: boolean }) {
  const jug = useRef<Group>(null), stream = useRef<Mesh>(null)
  useFrame((_, dt) => {
    const pot = jug.current, water = stream.current
    if (!pot || !water) return
    const box = run.pouring === null ? null : boxes[TROUGHS.indexOf(run.pouring)]
    const ease = reduced ? 1 : 1 - Math.exp(-14 * dt)
    const x = box ? box[0] - 0.20 : -0.93, y = box ? 0.32 : 0, z = box ? box[2] : -0.45
    pot.position.x += (x - pot.position.x) * ease
    pot.position.y += (y - pot.position.y) * ease
    pot.position.z += (z - pot.position.z) * ease
    pot.rotation.z += ((box ? -1.08 : 0) - pot.rotation.z) * ease
    water.visible = box !== null && pot.rotation.z < -0.76 && Math.abs(pot.position.x - x) < 0.08 && Math.abs(pot.position.z - z) < 0.06
    if (water.visible && run.pouring) {
      // The stream follows the actual lip as the jug tips.
      const angle = pot.rotation.z
      const lipX = pot.position.x + 0.13 * Math.cos(angle) - 0.172 * Math.sin(angle)
      const lipY = pot.position.y + 0.13 * Math.sin(angle) + 0.172 * Math.cos(angle)
      const surface = 0.027 + 0.119 * run.levels[run.pouring]
      water.position.set(lipX, (lipY + surface) / 2, pot.position.z)
      water.scale.y = Math.max(0.001, lipY - surface)
    }
  })
  return <>
    <group ref={jug} position={[-0.93, 0, -0.45]}>
      <mesh><latheGeometry args={[jugProfile, 28]} /><meshStandardMaterial color="#ded2b6" roughness={0.35} side={DoubleSide} /></mesh>
      <mesh position={[-0.075, 0.103, 0]} scale={[0.72, 1, 1]}><torusGeometry args={[0.057, 0.012, 8, 22]} /><meshStandardMaterial color="#cabea3" /></mesh>
      <mesh position={[0.089, 0.146, 0]} rotation-z={-1}><cylinderGeometry args={[0.021, 0.030, 0.104, 16, 1, true]} /><meshStandardMaterial color="#ded2b6" side={DoubleSide} /></mesh>
    </group>
    <mesh ref={stream} visible={false}><cylinderGeometry args={[0.008, 0.011, 1, 8]} /><meshStandardMaterial color="#a8d6c7" transparent opacity={0.8} roughness={0.18} /></mesh>
  </>
}
export function DavyBattery({ run, inspection, reduced, controls }: { run: DavyRun; inspection: Inspection; reduced: boolean; controls: DavyControls }) {
  return <group position={[0, 0.986, -7.64]}>
    {TROUGHS.map((id, i) => <Trough key={id} index={i} level={run.levels[id]} inspection={inspection} pour={() => controls.pour(id)} />)}
    {bridges.map((b) => <CopperLink key={b.id} bridge={b} joined={run.links.includes(b.id)} reduced={reduced} toggle={() => controls.link(b.id)} />)}
    <PouringJug run={run} reduced={reduced} />
    <CoatedJar />
    <Plaque text="Voltaic troughs" width={0.75} at={[0, -0.111, 0.615]} />
  </group>
}
