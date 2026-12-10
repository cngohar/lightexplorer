import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, InstancedMesh, MathUtils, Matrix4, Mesh, Sphere, Vector3 } from 'three'
import type { Inspection } from '@/data/davy-era'
import { PLATE_SIDE } from './davy-layout'
import { batteryReady, currentAmps, LINKS, TROUGHS, type DavyControls, type DavyRun, type LinkId } from './davy-simulation'
import { Piece, Pin, Pick, type Vec } from './DavyParts'
import { Plaque } from './DavyPlaque'
import { BindingPost, ContactHinge, WoodBlock } from '../voltaic/VoltaicParts'
import { CellBubbles } from '../voltaic/VoltaicParticles'
import type { DetailProps } from '../voltaic/apparatus-detail'
import { canDraw, canPour } from '../voltaic/battery-charge'
import { ChargingJug, ChargingVessels } from '../voltaic/ChargingVessels'

function PlateRow({ index, stockX, stockZ, installed, quality, reduced }: DetailProps & {
  index: number; stockX: number; stockZ: number; installed: boolean
}) {
  const anodes = useRef<InstancedMesh>(null), cathodes = useRef<InstancedMesh>(null)
  const progress = useRef(Number(installed))
  const pose = useMemo(() => new Matrix4(), [])
  const write = useCallback((time: number) => {
    if (!anodes.current || !cathodes.current) return
    for (let i = 0; i < 50; i++) {
      // Take the uppermost pair off each stack first, then bring it upright in the box.
      const pile = Math.floor(i / 10), depth = 9 - i % 10
      const t = MathUtils.smoothstep(time * 1.8 - 0.8 * i / 49, 0, 1)
      const angle = (1 - t) * Math.PI / 2
      const x = MathUtils.lerp(stockX + (pile % 3 - 1) * 0.113, (i - 24.5) * 0.022, t)
      const y = MathUtils.lerp(0.015 + depth * 0.0065, 0.098, t) + 0.19 * Math.sin(t * Math.PI)
      const z = MathUtils.lerp(stockZ + (Math.floor(pile / 3) - 0.5) * 0.11, 0, t)
      pose.makeRotationZ(angle)
      anodes.current.setMatrixAt(i, pose.setPosition(x, y, z))
      cathodes.current.setMatrixAt(i, pose.setPosition(x + 0.0035 * Math.cos(angle), y + 0.0035 * Math.sin(angle), z))
    }
    for (const ref of [anodes, cathodes]) {
      ref.current!.instanceMatrix.needsUpdate = true
      // Include the loose stock, the fitted row, and the short lift between them.
      ref.current!.boundingSphere ??= new Sphere(new Vector3(stockX / 2, 0.14, stockZ / 2), 1.5)
    }
  }, [pose, stockX, stockZ])
  useLayoutEffect(() => {
    if (!installed || reduced || quality === 'low') progress.current = Number(installed)
    write(progress.current)
  }, [installed, quality, reduced, write])
  useFrame((_, dt) => {
    if (!installed || progress.current >= 1) return
    progress.current = Math.min(1, progress.current + dt / 1.05)
    write(progress.current)
  })
  return <>
    <instancedMesh ref={anodes} args={[undefined, undefined, 50]} name={index === 3 ? 'Silver plates' : 'Copper plates'}><boxGeometry args={[0.003, PLATE_SIDE, PLATE_SIDE]} /><meshStandardMaterial color={index === 3 ? '#d9d8d1' : '#bd7b4e'} metalness={0.63} roughness={0.35} /></instancedMesh>
    <instancedMesh ref={cathodes} args={[undefined, undefined, 50]}><boxGeometry args={[0.003, PLATE_SIDE, PLATE_SIDE]} /><meshStandardMaterial color="#899693" metalness={0.49} roughness={0.45} /></instancedMesh>
  </>
}
function CoatedJar({ examine }: { examine?: () => void }) {
  // Davy also mentions transferring charge to coated jars. The form is reconstructed.
  return <group position={[0.96, 0, -0.44]}>
    <Pin at={[0, 0.085, 0]} radius={0.070} height={0.17} color="#87918b" />
    <mesh position-y={0.19}><cylinderGeometry args={[0.059, 0.069, 0.065, 18]} /><meshStandardMaterial color="#a3b8ae" transparent opacity={0.63} roughness={0.2} /></mesh>
    <Pin at={[0, 0.23, 0]} radius={0.059} height={0.018} color="#785840" />
    <Pin at={[0, 0.273, 0]} radius={0.006} height={0.09} />
    <mesh position-y={0.326}><sphereGeometry args={[0.017, 12, 8]} /><meshStandardMaterial color="#b69a61" metalness={0.48} /></mesh>
    {examine && <Pick name="Examine the coated jar" at={[0, 0.164, 0]} size={[0.16, 0.35, 0.16]} operate={examine} />}
  </group>
}

// Numbering follows the connected bank around the table, starting at the rear left.
const boxes: Vec[] = [[-0.67, 0, -0.225], [0.67, 0, -0.225], [0.67, 0, 0.225], [-0.67, 0, 0.225]]
const SHELF_HEIGHT = 0.24
const bridges: { id: LinkId; pivot: Vec; length: number; yaw: number }[] = [
  { id: LINKS[0], pivot: [-0.116, 0.188, -0.15], length: 0.232, yaw: 0 },
  { id: LINKS[1], pivot: [1.224, 0.188, -0.15], length: 0.45, yaw: -Math.PI / 2 },
  { id: LINKS[2], pivot: [0.116, 0.188, 0.30], length: 0.232, yaw: Math.PI },
]

const bubbleSites: Vec[] = [-0.44, -0.18, 0.08, 0.37].map(x => [x, 0, 0])
function Trough({ index, level, installed, inspection, action, activity, quality, reduced }: DetailProps & {
  index: number; level: number; installed: boolean; inspection: Inspection; action?: () => void; activity: number
}) {
  const exploded = inspection === 'Disassemble', cutaway = inspection === 'Cutaway' || exploded
  const liquidHeight = 0.119 * level
  const wood = '#805538'
  const stockX = (index - 1.5) * 0.64 - boxes[index][0], stockZ = 0.465 - boxes[index][2]
  return <group position={boxes[index]}>
    <Piece at={[0, 0.013, 0]} size={[1.2, 0.026, 0.215]} color={wood} />
    <WoodBlock at={[0, 0.077, -0.1]} size={[1.2, 0.14, 0.018]} quality={quality} />
    {!cutaway && <WoodBlock at={[0, 0.072, 0.1]} size={[1.2, 0.135, 0.018]} quality={quality} />}
    {[-1, 1].map((s) => <group key={s}>
      <Piece at={[s * (exploded ? 0.67 : 0.59), 0.078, 0]} size={[0.023, 0.151, 0.216]} color={wood} />
      <BindingPost at={[s * 0.554, 0.129, 0.075]} radius={0.024} height={0.065} quality={quality} />
      <Piece at={[s * 0.45, 0.070, 0.111]} size={[0.035, 0.13, 0.006]} color="#514536" metal={0.42} />
    </group>)}
    {level > 0 && <mesh position={[0, 0.026 + liquidHeight / 2, 0]} scale-y={liquidHeight}>
      <boxGeometry args={[1.145, 1, 0.182]} /><meshStandardMaterial color="#8ebca9" transparent opacity={cutaway ? 0.54 : 0.76} depthWrite={false} roughness={0.19} />
    </mesh>}
    {activity > 0 && level > 0.05 && !exploded && <CellBubbles sites={bubbleSites} bottom={0.031} surface={0.026 + liquidHeight}
      spread={0.044} radius={0.004} {...{ quality, reduced, activity }} />}
    <WoodBlock at={[stockX, 0.006, stockZ]} size={[0.358, 0.012, 0.227]} quality={quality} />
    <PlateRow {...{ index, stockX, stockZ, installed, quality, reduced }} />
    {!installed && action && <Pick name={'Fit loose plates ' + TROUGHS[index]} at={[stockX, 0.040, stockZ]}
      size={[0.35, 0.078, 0.215]} operate={action} />}
    {installed && <>
      <Piece at={[0,0.083,-0.072]} size={[1.14,0.108,0.043]} color="#493a2e" />
      {!cutaway && <Piece at={[0,0.083,0.072]} size={[1.14,0.108,0.043]} color="#493a2e" />}
    </>}
    <Plaque text={'Trough ' + TROUGHS[index]} at={[0, 0.091, 0.116]} width={0.32} tilt={-0.45} />
    {action && <Pick name={(installed ? 'Pour trough ' : 'Cement plates ') + TROUGHS[index]} at={[0,0.125,0]} size={[1.10,0.12,0.21]} operate={action} />}
  </group>
}
function CopperLink({ bridge, joined, quality, reduced, toggle }: DetailProps & { bridge: typeof bridges[number]; joined: boolean; toggle: () => void }) {
  const { id, pivot, length, yaw } = bridge
  return <group position={pivot} rotation-y={yaw}>
    <ContactHinge at={[0, 0, 0]} angle={joined ? 0 : 0.84} {...{ quality, reduced }}>
      <Piece at={[length / 2, 0.006, 0]} size={[length, 0.016, 0.039]} color="#bc784e" metal={0.53} />
      <Pin at={[length - 0.008, 0.016, 0]} radius={0.019} height={0.018} color="#d8a56b" />
      <Pick name={'Copper link ' + id} at={[length / 2, 0.012, 0]} size={[length + 0.02, 0.085, 0.11]} operate={toggle} />
    </ContactHinge>
    <Pin at={[0, 0.016, 0]} radius={0.015} height={0.028} />
  </group>
}
function PouringJug({ run, quality, reduced, draw }: DetailProps & { run: DavyRun; draw?: () => void }) {
  const jug = useRef<Group>(null), stream = useRef<Mesh>(null)
  useFrame((_, dt) => {
    const pot = jug.current, water = stream.current
    if (!pot || !water) return
    const box = run.pouring === null ? null : boxes[TROUGHS.indexOf(run.pouring)]
    const ease = reduced ? 1 : 1 - Math.exp(-14 * dt)
    const x = box ? box[0] - 0.20 : -0.93, y = box ? 0.32 : SHELF_HEIGHT, z = box ? box[2] : -0.45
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
    <group ref={jug} position={[-0.93, SHELF_HEIGHT, -0.45]}>
      <ChargingJug level={run.jug} {...{ quality, draw }} />
    </group>
    <mesh ref={stream} visible={false}><cylinderGeometry args={[0.008, 0.011, 1, 8]} /><meshStandardMaterial color="#a8d6c7" transparent opacity={0.8} roughness={0.18} /></mesh>
  </>
}
export function DavyBattery({ run, inspection, quality, reduced, controls }: DetailProps & { run: DavyRun; inspection: Inspection; controls: DavyControls }) {
  return <group position={[0, 0.986, -7.64]}>
    {TROUGHS.map((id, i) => <Trough key={id} index={i} level={run.levels[id]} installed={run.installed.includes(id)} {...{ inspection, quality, reduced }}
      activity={run.pouring === id ? 0.5 : currentAmps(run) / 12} action={!run.installed.includes(id) ? () => controls.prepare({ type:'plates', bank:id })
        : canPour(run,'wood',id) ? () => controls.pour(id) : undefined} />)}
    {bridges.map((b) => <CopperLink key={b.id} bridge={b} joined={run.links.includes(b.id)} {...{ quality, reduced }} toggle={() => controls.link(b.id)} />)}
    <group position={[-0.57, SHELF_HEIGHT, -0.45]} name="Charging shelf">
      <WoodBlock at={[-0.045, -0.013, 0]} size={[1.16, 0.026, 0.275]} quality={quality} />
      {[-0.53, 0.44].map(x => <Piece key={x} at={[x, -0.132, 0]} size={[0.034, 0.216, 0.21]} color="#725035" />)}
      <ChargingVessels {...{ run, quality, reduced }} design="wood" prepare={controls.prepare} />
    </group>
    <PouringJug {...{ run, quality, reduced }} draw={canDraw(run,'wood') ? () => controls.prepare({ type:'draw' }) : undefined} />
    <CoatedJar examine={batteryReady(run) ? controls.examineJar : undefined} />
    <Plaque text="Voltaic troughs" width={0.75} at={[0, -0.111, 0.615]} />
  </group>
}
