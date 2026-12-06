import { memo, useEffect, useMemo, useRef } from 'react'
import { Environment, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, CanvasTexture, DataTexture, DoubleSide, EquirectangularReflectionMapping, Float32BufferAttribute, Group, LinearFilter, MathUtils, Object3D, RepeatWrapping, SRGBColorSpace, type Color, type Texture } from 'three'
import { Block } from '../WorkshopAvatar'
import { FactorySign } from '../edison/FactoryProps'
import { brickTexture, groundGrainTexture, plasterTexture, steelTexture } from '../tungsten/period-textures'
import type { CampusPoint } from '../campus/campus-position'
import { HidDust } from './HidDust'
import { BUILDING_IDS, HID_BUILDINGS, HID_FOCUSES, POOL_RADIUS, hidDoor, type HidBuilding, type HidRoom } from './hid-layout'
import { hidFloodTarget } from './hid-simulation'

const STONE = '#d5c6aa'
const SLATE = '#425252'
const FLOOR = '#aaa38c'
const TREES = [[-22, -13], [-21, 11], [-9, -19], [10, -17], [13, -15], [14, 12], [21, 12], [24, 3], [36, -19], [36, -6], [-12, 16]]

function Sash({ x, z, y = 2.04 }: { x: number; z: number; y?: number }) {
  return <group position={[x, y, z]}>
    <Block at={[0, 0, 0]} size={[0.88, 1.44, 0.085]} color={STONE} />
    <Block at={[0, 0, 0.053]} size={[0.76, 1.26, 0.038]} color="#44616d" />
    <Block at={[0, 0, 0.08]} size={[0.045, 1.27, 0.018]} color="#ede1c8" />
    <Block at={[0, 0, 0.08]} size={[0.78, 0.045, 0.019]} color="#ede1c8" />
    <Block at={[0, -0.71, 0.042]} size={[1, 0.08, 0.18]} color={STONE} />
  </group>
}

function LaboratoryWall({ width }: { width: number }) {
  const window = 1.48
  return <>
    {[-1, 1].map((side) => <Block key={side} at={[side * (width + window) / 4, 1.889, 0]}
      size={[(width - window) / 2, 0.91, 0.13]} color="#c8c6b3" />)}
    <Block at={[0, 0.718, 0]} size={[width, 1.436, 0.13]} color="#c8c6b3" />
    <Block at={[0, 2.574, 0]} size={[width, 0.46, 0.13]} color="#c8c6b3" />
    <Block at={[0, 0.391, -0.074]} size={[width, 0.76, 0.025]} color="#768278" />
    <Block at={[0, 0.779, -0.087]} size={[width, 0.047, 0.05]} color="#8a9383" />
    <Block at={[0, 0.055, -0.092]} size={[width, 0.108, 0.066]} color="#616661" />
    <mesh position-y={1.889}>
      <planeGeometry args={[window, 0.92]} />
      <meshPhysicalMaterial color="#cfe3e3" transparent opacity={0.155} roughness={0.12} clearcoat={0.7} depthWrite={false} side={DoubleSide} />
    </mesh>
    {[-0.731, 0, 0.731].map((x) => <Block key={x} at={[x, 1.883, -0.041]} size={[0.048, 0.95, 0.13]} color="#e0dcc5" />)}
    {[1.435, 1.89, 2.344].map((y) => <Block key={y} at={[0, y, -0.041]} size={[1.51, 0.049, 0.13]} color="#e0dcc5" />)}
    <Block at={[0, 1.41, -0.074]} size={[1.67, 0.061, 0.22]} color="#c6bda8" />
  </>
}

function NelaBuilding({ id, open, walk, brick }: { id: HidBuilding; open: boolean; walk: (p: CampusPoint) => void; brick: Texture }) {
  const { x, z, turn, width: w, depth: d, sign } = HID_BUILDINGS[id]
  const annex = id === 'research'
  const gable = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute([0, 0, -d / 2, 0, 0, d / 2, 0, 1.04, 0], 3))
    geometry.computeVertexNormals()
    return geometry
  }, [d])
  const transition = (event: { stopPropagation: () => void }) => { event.stopPropagation(); walk(hidDoor(id)) }
  const wall = (at: [number, number, number], dims: [number, number, number]) => <mesh position={at} receiveShadow>
    <boxGeometry args={dims} />
    <meshStandardMaterial color={annex ? '#b9a88c' : '#d9b9a6'} map={annex ? undefined : brick} roughness={0.92} />
  </mesh>
  return <group position={[x, 0, z]} rotation-y={turn * Math.PI / 2}>
    <Block at={[0, -0.08, 0]} size={[w, 0.16, d]} color={FLOOR} />
    <Block at={[0, -0.035, d / 2 + 0.57]} size={[3.1, 0.07, 1.28]} color={STONE} />
    {[-1, 1].map((side) => <group key={side}>
      {wall([side * (w / 2 - 0.1), open ? 0.47 : 1.7, 0], [0.2, open ? 0.94 : 3.4, d])}
      {open && id === 'laboratory' ? <group position={[side * (w / 4 + 0.54), 0, d / 2 - 0.15]}><LaboratoryWall width={w / 2 - 1.08} /></group>
        : wall([side * (w / 4 + 0.54), open ? 0.25 : 1.7, d / 2 - 0.1], [w / 2 - 1.08, open ? 0.5 : 3.4, 0.2])}
      {!open && [0.21, 0.38].map((spacing) => <Sash key={spacing} x={side * w * spacing} z={d / 2 + 0.005} />)}
    </group>)}
    {wall([0, open && turn === 2 ? 0.42 : 1.7, -d / 2 + 0.1], [w, open && turn === 2 ? 0.84 : 3.4, 0.2])}
    {!open && <>
      {wall([0, 2.94, d / 2 - 0.1], [2.16, 0.92, 0.2])}
      <Block at={[0, 3.37, d / 2 + 0.01]} size={[w + 0.16, 0.17, 0.24]} color={STONE} />
      <Block at={[0, 3.37, -d / 2]} size={[w + 0.16, 0.17, 0.22]} color={STONE} />
      {annex ? <Block at={[0, 3.51, 0]} size={[w + 0.35, 0.22, d + 0.25]} color={SLATE} /> : <>
        {[-1, 1].map((side) => <group key={side}>
          <mesh geometry={gable} position={[side * (w / 2 - 0.07), 3.41, 0]}>
            <meshStandardMaterial color="#975b49" side={DoubleSide} />
          </mesh>
          <mesh position={[0, 3.92, side * d / 4]} rotation-x={side * Math.atan2(1.04, d / 2)} castShadow>
            <boxGeometry args={[w + 0.44, 0.17, Math.hypot(d / 2, 1.04) + 0.32]} />
            <meshStandardMaterial color={SLATE} roughness={0.87} />
          </mesh>
        </group>)}
      </>}
      {id === 'institute' && <group position={[0, 4.1, 0.32]}>
        <Block at={[0, 0.68, 0]} size={[1.72, 1.7, 1.72]} color="#dfd0b4" />
        <Block at={[0, 0.92, 0.87]} size={[0.58, 0.65, 0.05]} color="#364749" />
        <Block at={[0, 1.5, 0]} size={[1.91, 0.15, 1.91]} color={STONE} />
        <mesh position-y={1.93} rotation-y={Math.PI / 4}>
          <coneGeometry args={[1.2, 0.82, 4]} />
          <meshStandardMaterial color={SLATE} />
        </mesh>
        <Block at={[0, 2.42, 0]} size={[0.075, 0.25, 0.075]} color={STONE} />
      </group>}
    </>}
    <group onClick={transition}>
      {!open && <>
        {[-1, 1].map((side) => <Block key={side} at={[side * 1.16, 1.27, d / 2 + 0.046]} size={[0.23, 2.54, 0.25]} color={STONE} />)}
        <Block at={[0, 2.55, d / 2 + 0.071]} size={[2.58, 0.2, 0.32]} color={STONE} />
        <FactorySign name={sign} color={annex ? '#cbd6cd' : '#e5d0a7'} at={[0, 2.9, d / 2 + 0.065]} size={[annex ? 5.25 : 4.15, 0.48]} />
      </>}
      <mesh position={[0, 1.12, d / 2 + 0.12]}>
        <boxGeometry args={[2.15, 2.24, 0.1]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  </group>
}

function PoolWater({ night, reducedMotion }: { night: boolean; reducedMotion: boolean }) {
  const ripples = useMemo(() => {
    const size = 64
    const texels = new Uint8Array(size * size * 4)
    for (let row = 0; row < size; row++) for (let column = 0; column < size; column++) {
      const x = column / size * Math.PI * 2
      const y = row / size * Math.PI * 2
      const wave = Math.sin(x + 4 * y + Math.sin(3 * x - y)) * Math.cos(2 * x + y)
      const tone = Math.round(223 + 12 * wave)
      texels.set([tone, tone, tone, 255], 4 * (row * size + column))
    }
    const texture = new DataTexture(texels, size, size)
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.minFilter = texture.magFilter = LinearFilter
    texture.repeat.set(3, 3)
    texture.needsUpdate = true
    return texture
  }, [])
  useEffect(() => () => ripples.dispose(), [ripples])
  useFrame((_, delta) => {
    if (!reducedMotion) ripples.offset.set((ripples.offset.x + delta * 0.023) % 1, (ripples.offset.y + delta * 0.038) % 1)
  })
  return <mesh position-y={0.131} rotation-x={-Math.PI / 2}>
    <circleGeometry args={[POOL_RADIUS - 0.17, 64]} />
    <meshPhysicalMaterial color={night ? '#2b4963' : '#658e91'} map={ripples} bumpMap={ripples} bumpScale={0.072}
      roughness={0.26} metalness={0.19} clearcoat={0.68} />
  </mesh>
}

export const HidSite = memo(function HidSite({ interior, night, reducedMotion, walk }: {
  interior: HidRoom; night: boolean; reducedMotion: boolean; walk: (p: CampusPoint) => void
}) {
  const brick = useMemo(() => {
    const texture = brickTexture(7).clone()
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(5, 4)
    return texture
  }, [])
  const paving = useMemo(() => {
    const texture = plasterTexture(6).clone()
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(4, 4)
    return texture
  }, [])
  const ground = useMemo(() => groundGrainTexture(1962), [])
  const reflections = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createLinearGradient(0, 0, 0, 128)
    gradient.addColorStop(0, '#a9b4b7')
    gradient.addColorStop(0.45, '#7f8e8d')
    gradient.addColorStop(0.63, '#3c4745')
    gradient.addColorStop(1, '#575446')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#f3f2e2'
    for (const x of [42, 53, 64, 182, 194]) {
      ctx.fillRect(x, 35, 8, 13)
      ctx.fillRect(x, 51, 8, 14)
    }
    ctx.fillStyle = '#fff6dc'
    ctx.fillRect(101, 23, 54, 8)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.mapping = EquirectangularReflectionMapping
    return texture
  }, [])
  useEffect(() => () => { brick.dispose(); paving.dispose(); reflections.dispose() }, [brick, paving, reflections])
  return <>
    <Environment map={reflections} environmentIntensity={night ? 0.31 : 0.57} />
    <color attach="background" args={[night ? '#0f1c2d' : '#adc5cb']} />
    <fog attach="fog" args={[night ? '#142337' : '#afc2c0', 36, 88]} />
    <hemisphereLight color={night ? '#aabfff' : '#fff3e1'} groundColor={night ? '#524759' : '#817b68'} intensity={night ? 0.54 : 1.39} />
    <directionalLight position={[-15, 24, 13]} color={night ? '#acc7ff' : '#ffedce'} intensity={night ? 0.45 : 1.92} castShadow={!night}
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={23} shadow-camera-bottom={-23} shadow-normalBias={0.035} />
    <mesh rotation-x={-Math.PI / 2} position-y={-0.035} receiveShadow onClick={(event) => {
      event.stopPropagation()
      walk({ x: event.point.x, z: event.point.z })
    }}>
      <planeGeometry args={[160, 160]} />
      <meshStandardMaterial color="#617855" map={ground} bumpMap={ground} bumpScale={0.009} roughness={1} />
    </mesh>
    <mesh position-y={-0.015} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[25.2, 23.9]} />
      <meshStandardMaterial color="#8b946c" roughness={1} />
    </mesh>
    <mesh position-y={-0.002} rotation-x={-Math.PI / 2} receiveShadow>
      <ringGeometry args={[4.03, 6.23, 64]} />
      <meshStandardMaterial color="#c8bba1" map={paving} roughness={0.96} />
    </mesh>
    {[-1, 1].map((side) => <group key={side}>
      <Block at={[side * 9, -0.043, 0]} size={[9.2, 0.085, 2.06]} color="#c9b99d" />
      <Block at={[0, -0.043, side * 7.6]} size={[2.1, 0.085, 6.8]} color="#c9b99d" />
    </group>)}
    <Block at={[23, -0.056, -11.6]} size={[10.5, 0.108, 2.05]} color="#aa9f8c" />
    <Block at={[23, -0.056, 0]} size={[2.05, 0.108, 23.9]} color="#aa9f8c" />
    <group position={[26, 0, -10.02]}>
      <Block at={[0, 0.77, 0]} size={[0.11, 1.54, 0.11]} color="#575c59" />
      <FactorySign name="OFF-SITE EXHIBIT · NISKAYUNA, NY" color="#d7dbba" at={[0, 1.44, 0.04]} size={[4.4, 0.5]} />
    </group>
    <mesh position-y={0.046}>
      <cylinderGeometry args={[POOL_RADIUS, POOL_RADIUS, 0.16, 64]} />
      <meshStandardMaterial color="#b7ad93" roughness={0.86} />
    </mesh>
    <mesh position-y={0.145} rotation-x={-Math.PI / 2}>
      <torusGeometry args={[POOL_RADIUS - 0.12, 0.13, 7, 64]} />
      <meshStandardMaterial color={STONE} roughness={0.78} />
    </mesh>
    <PoolWater night={night} reducedMotion={reducedMotion} />
    {TREES.map(([x, z], i) => <group key={x + ',' + z} position={[x, 0, z]}>
      <Block at={[0, 0.89, 0]} size={[0.29, 1.78, 0.29]} color="#665344" />
      <mesh position-y={2.55} scale={[1.45, 1.87, 1.37]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={['#5d7750', '#708355', '#4c6c51'][i % 3]} flatShading roughness={0.96} />
      </mesh>
    </group>)}
    {BUILDING_IDS.map((id) => <NelaBuilding key={id} id={id} open={interior === id} walk={walk} brick={brick} />)}
  </>
})

export function YardFloodlight({ color, output, aim, night, reducedMotion, visit }: {
  color: Color; output: number; aim: number; night: boolean; reducedMotion: boolean; visit: () => void
}) {
  const origin = HID_FOCUSES.yard
  const { x, z } = origin
  const head = useRef<Group>(null)
  const angle = useRef(0)
  const target = useMemo(() => new Object3D(), [])
  useFrame((_, delta) => {
    angle.current = reducedMotion ? aim : MathUtils.damp(angle.current, aim, 7, delta)
    const destination = hidFloodTarget(origin, angle.current)
    target.position.set(destination.x, 0, destination.z)
    target.updateMatrixWorld()
    head.current?.lookAt(target.position)
  })
  return <>
    <primitive object={target} name="Floodlight aim point" />
    <spotLight name="HID yard beam" position={[x, 3.75, z]} target={target} color={color} intensity={output * 425} distance={25} angle={0.36} penumbra={0.59} />
    <group position={[x, 0, z]} onClick={(event) => { event.stopPropagation(); visit() }}>
      <Block at={[0, 0.095, 0]} size={[0.44, 0.19, 0.44]} color="#6a7061" />
      <RoundedBox args={[0.14, 0.23, 0.14]} position={[0.103, 1.04, 0]} radius={0.011} smoothness={2}>
        <meshStandardMaterial color="#495956" roughness={0.56} metalness={0.29} />
      </RoundedBox>
      <mesh position-y={1.89}>
        <cylinderGeometry args={[0.067, 0.109, 3.76, 12]} />
        <meshStandardMaterial color="#676f69" metalness={0.68} roughness={0.36} />
      </mesh>
      <group ref={head} name="Floodlight head" position-y={3.75}>
        <RoundedBox args={[0.73, 0.48, 0.27]} position-z={-0.028} radius={0.033} smoothness={2}>
          <meshStandardMaterial color="#414b4b" bumpMap={steelTexture()} bumpScale={0.009} roughness={0.52} metalness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.76, 0.052, 0.38]} position={[0, 0.223, 0.094]} radius={0.011} smoothness={2}>
          <meshStandardMaterial color="#54625d" roughness={0.48} metalness={0.31} />
        </RoundedBox>
        <Block at={[0, 0, 0.172]} size={[0.66, 0.388, 0.046]} color="#888e80" />
        <mesh position-z={0.202}>
          <planeGeometry args={[0.588, 0.321]} />
          <meshStandardMaterial color="#535d5a" metalness={0.57} roughness={0.44} emissive={color} emissiveIntensity={output * 1.5} />
        </mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[0, side * 0.105, 0.211]} rotation-x={side * 0.29}>
          <planeGeometry args={[0.556, 0.088]} />
          <meshStandardMaterial color="#c5c8b9" metalness={0.78} roughness={0.26} emissive={color} emissiveIntensity={output * 1.10} />
        </mesh>)}
        <mesh position-z={0.232} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.038, 0.372, 8, 18]} />
          <meshPhysicalMaterial color="#c8cabe" roughness={0.27} clearcoat={0.72} emissive={color} emissiveIntensity={output * 3.1} />
        </mesh>
        <mesh position-z={0.278}>
          <planeGeometry args={[0.586, 0.321]} />
          <meshPhysicalMaterial color="#d5ddd2" roughness={0.18} clearcoat={0.85} transparent opacity={0.17} depthWrite={false} />
        </mesh>
        {[-1, 1].map((side) => <group key={side}>
          <Block at={[side * 0.37, -0.15, -0.047]} size={[0.044, 0.3, 0.145]} color="#6e786d" />
          <mesh position={[side * 0.397, -0.043, -0.047]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.049, 0.049, 0.019, 8]} />
            <meshStandardMaterial color="#aaa997" metalness={0.71} roughness={0.43} />
          </mesh>
        </group>)}
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.248 + i * 0.062, 0, 0.279]}>
          <cylinderGeometry args={[0.003, 0.003, 0.312, 6]} />
          <meshPhysicalMaterial color="#c6cabc" roughness={0.32} clearcoat={0.66} transparent opacity={0.52} depthWrite={false} />
        </mesh>)}
        {[-1, 1].flatMap((side) => [-0.18, 0.18].map((y) => <mesh key={side + ':' + y} position={[side * 0.312, y, 0.202]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.013, 0.014, 0.01, 8]} /><meshStandardMaterial color="#a7a493" metalness={0.65} roughness={0.34} />
        </mesh>))}
        {night && output > 0 && <group position-z={0.28}>
          <HidDust name="Dust in the yard beam" length={11} radius={3.32} size={0.059} color={color} opacity={output * 0.76} reducedMotion={reducedMotion} />
        </group>}
      </group>
    </group>
  </>
}
