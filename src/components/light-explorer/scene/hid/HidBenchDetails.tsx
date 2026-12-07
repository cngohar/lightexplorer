import { useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Group, MathUtils, Object3D, TubeGeometry, Vector3 } from 'three'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { FactorySign } from '../edison/FactoryProps'
import { steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import { HID_BUILDINGS, type HidRoom } from './hid-layout'
import { useHidDrag } from './useHidDrag'

export type HidDrawer = 'quartz' | 'alumina'
export const HID_TASK_SWIVEL = 42
export type HidTaskLamp = { on: boolean; aim: number }

export function HidSpecimenCabinet({ open, toggle, reducedMotion }: {
  open: HidDrawer | null; toggle?: (id: HidDrawer) => void; reducedMotion: boolean
}) {
  const quartz = useRef<Group>(null)
  const alumina = useRef<Group>(null)
  useFrame((_, delta) => {
    for (const [id, ref] of [['quartz', quartz], ['alumina', alumina]] as const) {
      if (!ref.current) continue
      const z = open === id ? 0.9 : 0.59
      ref.current.position.z = reducedMotion ? z : MathUtils.damp(ref.current.position.z, z, 12, delta)
    }
  })
  return <group position-x={-0.48}>
    {[-0.43, 0.43].map((x) => <Block key={x} at={[x, 0.59, 0.51]} size={[0.07, 0.47, 0.66]} color="#596862" />)}
    <Block at={[0, 0.37, 0.51]} size={[0.86, 0.05, 0.66]} color="#5c6a63" />
    <Block at={[0, 0.82, 0.51]} size={[0.86, 0.055, 0.66]} color="#5c6a63" />
    {(['alumina', 'quartz'] as const).map((id, i) => <group key={id} ref={id === 'quartz' ? quartz : alumina}
      name={id === 'quartz' ? 'Quartz specimen drawer' : 'Alumina specimen drawer'} position={[0, 0.47 + i * 0.21, 0.59]}
      onClick={toggle && ((event) => { event.stopPropagation(); toggle(id) })}
      onPointerOver={toggle && ((event) => setSceneCursor(event, 'pointer'))} onPointerOut={toggle && ((event) => setSceneCursor(event, 'grab'))}>
      <Block at={[0, -0.056, 0]} size={[0.79, 0.04, 0.49]} color="#4b514a" />
      {[-0.38, 0.38].map((x) => <Block key={x} at={[x, 0, -0.012]} size={[0.035, 0.11, 0.46]} color="#75837a" />)}
      <RoundedBox args={[0.808, 0.181, 0.047]} position-z={0.247} radius={0.009} smoothness={2}>
        <meshStandardMaterial color="#64776f" bumpMap={steelTexture()} bumpScale={0.005} metalness={0.27} roughness={0.49} />
      </RoundedBox>
      <Block at={[0, -0.035, 0.293]} size={[0.19, 0.023, 0.026]} color="#b0a48a" />
      {[-0.078, 0.078].map((x) => <Block key={x} at={[x, -0.035, 0.279]} size={[0.023, 0.031, 0.05]} color="#a2977e" />)}
      <FactorySign name={id.toUpperCase()} color="#bdad8c" at={[0, 0.04, 0.272]} size={[0.23, 0.05]} />
      <Block at={[0, -0.027, 0.07]} size={[0.61, 0.021, 0.22]} color="#323e3a" />
      {[-0.017, 0.066, 0.151].map((z, n) => <mesh key={z} position={[-0.018 + n * 0.025, 0.025, z]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.031 - n * 0.004, 0.031 - n * 0.004, 0.41 - n * 0.06, 24, 1, true]} />
        <meshPhysicalMaterial color={id === 'quartz' ? '#c8dddd' : '#dfd6b6'} roughness={id === 'quartz' ? 0.16 : 0.54}
          clearcoat={0.48} side={DoubleSide} transparent={id === 'quartz'} opacity={id === 'quartz' ? 0.45 : 1} depthWrite={id === 'alumina'} />
      </mesh>)}
    </group>)}
  </group>
}

const ARM = new TubeGeometry(new CatmullRomCurve3([
  new Vector3(0, 0.063, 0), new Vector3(0, 0.42, 0), new Vector3(-0.085, 0.58, 0.033), new Vector3(-0.29, 0.606, 0.139),
]), 23, 0.019, 10)

export function HidWorkLamp({ lamp, reducedMotion, aim, toggle }: {
  lamp: HidTaskLamp; reducedMotion: boolean; aim?: (angle: number) => void; toggle?: () => void
}) {
  const joint = useRef<Group>(null)
  const target = useMemo(() => new Object3D(), [])
  const drag = useHidDrag(aim && ((event) => {
    const start = event.nativeEvent.clientX
    let angle = lamp.aim
    return (pointer) => {
      const next = MathUtils.clamp(Math.round(lamp.aim + (pointer.clientX - start) * 0.64), -HID_TASK_SWIVEL, HID_TASK_SWIVEL)
      if (next !== angle) { angle = next; aim(next) }
    }
  }))
  useFrame((_, delta) => {
    if (!joint.current) return
    const angle = MathUtils.degToRad(lamp.aim)
    joint.current.rotation.y = reducedMotion ? angle : MathUtils.damp(joint.current.rotation.y, angle, 13, delta)
  })
  return <group position={[0.565, 0, -0.865]}>
    <mesh position-y={0.029}>
      <cylinderGeometry args={[0.13, 0.142, 0.055, 24]} /><meshStandardMaterial color="#414e4a" metalness={0.47} roughness={0.44} />
    </mesh>
    <group name="Work light switch" position={[0.074, 0.057, 0.073]} onClick={toggle && ((event) => { event.stopPropagation(); toggle() })}
      onPointerOver={toggle && ((event) => setSceneCursor(event, 'pointer'))} onPointerOut={toggle && ((event) => setSceneCursor(event, 'grab'))}>
      <Block at={[0, 0, 0]} size={[0.046, 0.022, 0.04]} color="#272d29" />
      <Block at={[0, 0.016, 0]} size={[0.032, 0.022, 0.022]} color={lamp.on ? '#cdab66' : '#76684a'} />
      {toggle && <mesh><boxGeometry args={[0.095, 0.065, 0.085]} /><meshBasicMaterial visible={false} /></mesh>}
    </group>
    <group ref={joint} name="Work light swivel">
      <mesh geometry={ARM}><meshStandardMaterial color="#88918a" metalness={0.68} roughness={0.39} /></mesh>
      <group position={[-0.32, 0.584, 0.16]} name="Work light shade" {...drag}>
        <mesh>
          <cylinderGeometry args={[0.041, 0.14, 0.12, 32, 1, true]} />
          <meshPhysicalMaterial color="#566a54" metalness={0.23} roughness={0.47} clearcoat={0.44} side={DoubleSide} />
        </mesh>
        <mesh position-y={0.067}>
          <cylinderGeometry args={[0.039, 0.044, 0.026, 20]} /><meshStandardMaterial color="#606e52" metalness={0.32} roughness={0.4} />
        </mesh>
        <mesh position-y={-0.061} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.138, 0.006, 7, 28]} /><meshStandardMaterial color="#a1a692" metalness={0.47} roughness={0.37} />
        </mesh>
        <mesh position-y={-0.031} scale={[0.062, 0.038, 0.062]}>
          <sphereGeometry args={[1, 16, 10]} />
          <meshStandardMaterial color="#e6d9ad" emissive="#f7bb71" emissiveIntensity={lamp.on ? 1.65 : 0} />
        </mesh>
      </group>
      <primitive object={target} position={[-0.40, 0.03, 0.29]} />
      <spotLight name="Work light beam" position={[-0.32, 0.527, 0.16]} target={target} color="#ffdfac" distance={1.9}
        intensity={lamp.on ? 5 : 0} angle={0.61} penumbra={0.71} />
    </group>
  </group>
}

export function HidLabConduit({ room }: { room: HidRoom }) {
  if (room !== 'laboratory' && room !== 'engineering') return null
  const laboratory = room === 'laboratory'
  // Mount conduit along the north interior wall of each room regardless of building depth.
  const z = laboratory
    ? HID_BUILDINGS.laboratory.z - HID_BUILDINGS.laboratory.depth / 2 + 0.26
    : HID_BUILDINGS.engineering.z - HID_BUILDINGS.engineering.depth / 2 + 0.18
  return <group position-z={z}>
    {[-1, 1].map((side) => <group key={side} position-x={side * 4.25}>
      <mesh position-y={1.03} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.024, 0.024, 5.87, 12]} />
        <meshStandardMaterial color="#909185" metalness={0.53} roughness={0.42} />
      </mesh>
      {[-2.66, -1.28, 0.1, 1.48, 2.72].map((x) => <mesh key={x} position={[x, 1.03, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.034, 0.034, 0.047, 12]} /><meshStandardMaterial color="#737a73" metalness={0.65} roughness={0.42} />
      </mesh>)}
      <RoundedBox args={[0.12, 0.135, 0.063]} radius={0.008} smoothness={2} position={[-side * 2.895, 1.03, 0.018]}>
        <meshStandardMaterial color="#969b8d" metalness={0.52} roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[0.17, 0.221, 0.067]} radius={0.008} smoothness={2} position={[side * 0.64, 1.03, 0.042]}>
        <meshStandardMaterial color="#a9a99b" metalness={0.47} roughness={0.45} />
      </RoundedBox>
      {[-0.043, 0.043].flatMap((x) => [0.984, 1.078].map((y) => <Block key={x + ':' + y}
        at={[side * 0.64 + x * 0.63, y, 0.08]} size={[0.013, 0.036, 0.006]} color="#3f443f" />))}
    </group>)}
  </group>
}
