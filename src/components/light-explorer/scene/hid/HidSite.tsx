import { memo, useEffect, useMemo, useRef } from 'react'
import { Environment, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, CanvasTexture, DataTexture, DoubleSide, EquirectangularReflectionMapping, Float32BufferAttribute, Group, InstancedMesh, LinearFilter, MathUtils, Matrix4, Object3D, RepeatWrapping, SRGBColorSpace, type Color, type Texture } from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { getMoteGeometry, stepBallisticBody, type BallisticBody } from '@/lib/particle-physics'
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
const BRICK_GABLE = '#975b49'
const TREES: [number, number][] = [
  [-22, -13], [-21, 11], [-10.5, -19], [11, -17.5], [13.5, -15],
  [14, 12], [21, 12], [24, 3], [38, -20.5], [38, -5.5], [-13.5, 16],
]

function GeorgianWindow({ at, rotY = 0, w = 0.88, h = 1.38, night = false }: {
  at: [number, number, number]; rotY?: number; w?: number; h?: number; night?: boolean
}) {
  return <group position={at} rotation-y={rotY}>
    <Block at={[0, 0, 0]} size={[w, h, 0.085]} color={STONE} />
    <mesh position={[0, 0, 0.048]}>
      <boxGeometry args={[w - 0.12, h - 0.16, 0.04]} />
      <meshStandardMaterial color={night ? '#f4cd8a' : '#3e5965'} emissive="#ffb964" emissiveIntensity={night ? 0.52 : 0} roughness={0.3} />
    </mesh>
    {[-0.14, 0.14].map((x) => <Block key={x} at={[x, 0, 0.074]} size={[0.032, h - 0.15, 0.02]} color="#ede1c8" />)}
    {[-0.22, 0.22].map((y) => <Block key={y} at={[0, y, 0.075]} size={[w - 0.1, 0.032, 0.02]} color="#ede1c8" />)}
    <Block at={[0, -h / 2 + 0.01, 0.046]} size={[w + 0.14, 0.085, 0.19]} color={STONE} />
    <Block at={[0, h / 2 + 0.05, 0.046]} size={[w + 0.1, 0.12, 0.15]} color={STONE} />
    <Block at={[0, h / 2 + 0.07, 0.068]} size={[0.16, 0.18, 0.16]} color="#e2d5bc" />
  </group>
}

function RibbonWindow({ at, rotY = 0, length, height = 0.84, bays = 4, night = false }: {
  at: [number, number, number]; rotY?: number; length: number; height?: number; bays?: number; night?: boolean
}) {
  return <group position={at} rotation-y={rotY}>
    <Block at={[0, 0, 0]} size={[length, height + 0.08, 0.08]} color="#343d3d" />
    <mesh position-z={0.045}>
      <planeGeometry args={[length - 0.1, height - 0.04]} />
      <meshPhysicalMaterial color={night ? '#c8ded8' : '#678691'} emissive="#cbe5da" emissiveIntensity={night ? 0.35 : 0} roughness={0.16} clearcoat={0.7} metalness={0.15} />
    </mesh>
    {Array.from({ length: bays - 1 }, (_, i) => (
      <Block key={i} at={[-length / 2 + ((i + 1) * length) / bays, 0, 0.05]} size={[0.045, height, 0.03]} color="#2b3333" />
    ))}
    <Block at={[0, -height / 2 - 0.03, 0.05]} size={[length + 0.08, 0.06, 0.14]} color="#d7d2c2" />
  </group>
}

function Quoins({ w, d, h }: { w: number; d: number; h: number }) {
  const rows = Math.floor((h - 0.85) / 0.48)
  return <>
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
      Array.from({ length: rows }, (_, i) => {
        const wide = i % 2 === 0
        return <Block key={`${sx}:${sz}:${i}`}
          at={[sx * (w / 2 - (wide ? 0.16 : 0.09)), 0.78 + i * 0.48, sz * (d / 2 - (wide ? 0.09 : 0.16))]}
          size={[wide ? 0.4 : 0.24, 0.23, wide ? 0.24 : 0.4]} color={STONE} />
      }),
    ))}
  </>
}

function GeorgianPortico({ d, sign, night }: { d: number; sign: string; night: boolean }) {
  const pediment = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute([-2.05, 0, 0, 2.05, 0, 0, 0, 0.92, 0], 3))
    geometry.computeVertexNormals()
    return geometry
  }, [])
  return <group position={[0, 0, d / 2]}>
    <Block at={[0, 0.07, 0.68]} size={[4.2, 0.14, 1.4]} color={STONE} />
    <Block at={[0, 0.035, 1.48]} size={[3.6, 0.07, 0.36]} color="#c8baa0" />
    {[-1.72, -1.08, 1.08, 1.72].map((cx) => <group key={cx} position={[cx, 0.14, 1.1]}>
      <Block at={[0, 0.09, 0]} size={[0.3, 0.18, 0.3]} color={STONE} />
      <mesh position-y={1.65} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 2.96, 12]} />
        <meshStandardMaterial color="#e7dcc4" roughness={0.78} />
      </mesh>
      <Block at={[0, 3.19, 0]} size={[0.32, 0.14, 0.32]} color={STONE} />
    </group>)}
    <Block at={[0, 3.51, 0.65]} size={[4.22, 0.34, 1.38]} color={STONE} />
    <Block at={[0, 3.71, 0.65]} size={[4.36, 0.1, 1.4]} color="#e5dac0" />
    <mesh geometry={pediment} position={[0, 3.76, 1.32]}>
      <meshStandardMaterial color={BRICK_GABLE} side={DoubleSide} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 1.07, 4.24, 0.68]} rotation-z={-side * Math.atan2(0.92, 2.05)}>
      <boxGeometry args={[Math.hypot(2.05, 0.92) + 0.25, 0.12, 1.42]} />
      <meshStandardMaterial color={SLATE} roughness={0.86} />
    </mesh>)}
    <Block at={[0, 1.24, 0.03]} size={[2.06, 2.34, 0.1]} color="#354749" />
    <Block at={[0, 2.52, 0.05]} size={[2.16, 0.28, 0.12]} color={STONE} />
    {[-1.95, 1.95].map((sx) => <group key={sx} position={[sx, 2.35, 0.16]}>
      <Block at={[0, 0, 0]} size={[0.08, 0.24, 0.14]} color="#3c4645" />
      <mesh position={[0, 0.15, 0.07]}>
        <sphereGeometry args={[0.09, 12, 8]} />
        <meshStandardMaterial color="#f6e7c4" emissive="#ffd185" emissiveIntensity={night ? 2.2 : 0.15} />
      </mesh>
    </group>)}
    {[-2.48, 2.48].map((px) => <group key={px} position={[px, 0, 0.28]}>
      <Block at={[0, 0.18, 0]} size={[0.68, 0.36, 0.42]} color={STONE} />
      <Block at={[0, 0.48, 0]} size={[0.56, 0.28, 0.32]} color="#4d6846" />
    </group>)}
    <FactorySign name={sign} color="#f1e1c0" at={[0, 3.49, 1.385]} size={[3.7, 0.33]} />
  </group>
}

function LightingBellTower({ y }: { y: number }) {
  return <group position={[0, y, 0.2]} name="Lighting Institute 72-ft bell tower">
    <Block at={[0, 0.95, 0]} size={[2.55, 2.1, 2.55]} color="#d3b29d" />
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
      <Block key={`${sx}:${sz}`} at={[sx * 1.24, 0.95, sz * 1.24]} size={[0.24, 2.05, 0.24]} color={STONE} />
    )))}
    {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((rot, idx) => <group key={idx} rotation-y={rot}>
      <Block at={[0, 1.05, 1.29]} size={[0.84, 1.14, 0.06]} color={STONE} />
      <Block at={[0, 1.05, 1.31]} size={[0.68, 0.98, 0.06]} color="#334547" />
      <mesh position={[0, 1.2, 1.35]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.26, 0.26, 0.03, 18]} />
        <meshStandardMaterial color="#f0e5cc" roughness={0.5} />
      </mesh>
      <Block at={[0, 1.27, 1.37]} size={[0.03, 0.16, 0.02]} color="#252c2d" />
      <Block at={[0.06, 1.2, 1.37]} size={[0.13, 0.03, 0.02]} color="#252c2d" />
    </group>)}
    <Block at={[0, 2.08, 0]} size={[2.82, 0.2, 2.82]} color={STONE} />
    <Block at={[0, 2.32, 0]} size={[2.68, 0.28, 2.68]} color="#e5dac2" />
    {[-1.24, 1.24].flatMap((ux) => [-1.24, 1.24].map((uz) => (
      <mesh key={`urn:${ux}:${uz}`} position={[ux, 2.58, uz]}>
        <cylinderGeometry args={[0.08, 0.13, 0.26, 10]} />
        <meshStandardMaterial color={STONE} roughness={0.78} />
      </mesh>
    )))}
    <Block at={[0, 3.15, 0]} size={[1.65, 1.45, 1.65]} color="#2f3f41" />
    {[-0.86, 0, 0.86].flatMap((px) => [-0.86, 0.86].map((pz) => (
      <Block key={`${px}:${pz}`} at={[px, 3.15, pz]} size={[0.18, 1.5, 0.18]} color={STONE} />
    )))}
    {[-0.86, 0.86].map((px) => (
      <Block key={`mid:${px}`} at={[px, 3.15, 0]} size={[0.18, 1.5, 0.18]} color={STONE} />
    ))}
    <Block at={[0, 3.96, 0]} size={[2.12, 0.2, 2.12]} color={STONE} />
    <mesh position-y={5.15} rotation-y={Math.PI / 4} castShadow>
      <coneGeometry args={[1.36, 2.2, 4]} />
      <meshStandardMaterial color={SLATE} roughness={0.85} />
    </mesh>
    <mesh position-y={6.45}>
      <cylinderGeometry args={[0.03, 0.055, 0.52, 8]} />
      <meshStandardMaterial color="#caa65e" metalness={0.68} roughness={0.32} />
    </mesh>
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

function NelaBuilding({ id, open, night, walk, brick }: { id: HidBuilding; open: boolean; night: boolean; walk: (p: CampusPoint) => void; brick: Texture }) {
  const { x, z, turn, width: w, depth: d, sign } = HID_BUILDINGS[id]
  const annex = id === 'research'
  const isLab = id === 'laboratory'
  const h = annex ? 4.5 : isLab ? 6.4 : 5.8
  const ridge = isLab ? 1.85 : 1.55
  const gable = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute([0, 0, -d / 2, 0, 0, d / 2, 0, ridge, 0], 3))
    geometry.computeVertexNormals()
    return geometry
  }, [d, ridge])
  const transition = (event: { stopPropagation: () => void }) => { event.stopPropagation(); walk(hidDoor(id)) }
  const wall = (at: [number, number, number], dims: [number, number, number]) => <mesh position={at} receiveShadow castShadow={!open}>
    <boxGeometry args={dims} />
    <meshStandardMaterial color={annex ? '#bfa98d' : '#cf9b87'} map={annex ? undefined : brick} roughness={0.9} />
  </mesh>
  const frontOffsets = isLab ? [0.19, 0.31, 0.42] : [0.22, 0.38]
  const sideOffsets = d >= 9 ? [-0.26, 0.26] : [0]
  return <group position={[x, 0, z]} rotation-y={turn * Math.PI / 2}>
    <Block at={[0, -0.08, 0]} size={[w, 0.16, d]} color={FLOOR} />
    <Block at={[0, -0.035, d / 2 + 0.57]} size={[3.6, 0.07, 1.32]} color={STONE} />
    {[-1, 1].map((side) => <group key={side}>
      {wall([side * (w / 2 - 0.1), open ? 0.47 : h / 2, 0], [0.2, open ? 0.94 : h, d])}
      {open && isLab ? <group position={[side * (w / 4 + 0.54), 0, d / 2 - 0.15]}><LaboratoryWall width={w / 2 - 1.08} /></group>
        : wall([side * (w / 4 + 0.54), open ? 0.25 : h / 2, d / 2 - 0.1], [w / 2 - 1.08, open ? 0.5 : h, 0.2])}
      {!open && !annex && <>
        {frontOffsets.map((spacing) => [1.78, 4.25].map((wy) => (
          <GeorgianWindow key={`${spacing}:${wy}`} at={[side * w * spacing, wy, d / 2 + 0.005]} night={night} />
        )))}
        {sideOffsets.map((sz) => [1.78, 4.25].map((wy) => (
          <GeorgianWindow key={`s:${sz}:${wy}`} at={[side * (w / 2 + 0.005), wy, sz * d]} rotY={side * Math.PI / 2} night={night} />
        )))}
      </>}
    </group>)}
    {wall([0, open && turn === 2 ? 0.42 : open ? 1.7 : h / 2, -d / 2 + 0.1], [w, open && turn === 2 ? 0.84 : open ? 3.4 : h, 0.2])}
    {!open && <>
      {wall([0, (h + 2.48) / 2, d / 2 - 0.1], [2.16, h - 2.48, 0.2])}
      {annex ? <>
        {/* 1950s Mid-Century Corporate Modernism for GE Research Niskayuna */}
        <RibbonWindow at={[0, 3.2, d / 2 + 0.01]} length={w - 1.6} bays={5} night={night} />
        {[-w * 0.29, w * 0.29].map((wx) => (
          <RibbonWindow key={`low:${wx}`} at={[wx, 1.55, d / 2 + 0.01]} length={w * 0.32} bays={2} night={night} />
        ))}
        {[-1, 1].map((side) => [1.55, 3.2].map((wy) => (
          <RibbonWindow key={`r:${side}:${wy}`} at={[side * (w / 2 + 0.01), wy, 0]} rotY={side * Math.PI / 2} length={d - 1.4} bays={3} night={night} />
        )))}
        <Block at={[0, 2.38, 0]} size={[w + 0.06, 0.42, d + 0.06]} color="#4d5c5c" />
        <Block at={[0, 0.28, 0]} size={[w + 0.12, 0.56, d + 0.12]} color="#9e998b" />
        <Block at={[0, h + 0.16, 0]} size={[w + 0.9, 0.32, d + 0.9]} color="#d7dacd" />
        <Block at={[0, h + 0.62, -0.9]} size={[w * 0.44, 0.62, d * 0.36]} color="#76807c" />
        {[-1.2, 1.2].map((sx) => (
          <mesh key={sx} position={[sx, h + 1.15, -0.9]}>
            <cylinderGeometry args={[0.14, 0.17, 0.62, 12]} />
            <meshStandardMaterial color="#8c9691" metalness={0.55} roughness={0.4} />
          </mesh>
        ))}
        {/* Cantilevered modernist entry canopy */}
        <Block at={[0, 2.75, d / 2 + 0.68]} size={[4.4, 0.22, 1.38]} color="#d7dacd" />
        {[-1.9, 1.9].map((cx) => <Block key={cx} at={[cx, 1.35, d / 2 + 1.24]} size={[0.09, 2.7, 0.09]} color="#3e4747" />)}
        <Block at={[0, 1.25, d / 2 + 0.04]} size={[2.12, 2.5, 0.08]} color="#495f66" />
        <FactorySign name={sign} color="#dde4db" at={[0, 2.77, d / 2 + 1.39]} size={[4.1, 0.34]} />
      </> : <>
        {/* Classical 1913–1921 Georgian Revival facade trim & pitched slate roofs */}
        <Block at={[0, 0.28, 0]} size={[w + 0.14, 0.56, d + 0.14]} color={STONE} />
        <Block at={[0, 3.04, 0]} size={[w + 0.18, 0.14, d + 0.18]} color={STONE} />
        <Block at={[0, h - 0.1, 0]} size={[w + 0.32, 0.24, d + 0.32]} color={STONE} />
        <Quoins w={w} d={d} h={h} />
        <GeorgianPortico d={d} sign={sign} night={night} />
        {id === 'engineering' && [-1, 1].flatMap((side) => frontOffsets.map((spacing) => [1.78, 4.25].map((wy) => (
          <GeorgianWindow key={`back:${side}:${spacing}:${wy}`} at={[side * w * spacing, wy, -d / 2 - 0.005]} rotY={Math.PI} night={night} />
        ))))}
        {id === 'engineering' && <Block at={[0, h - 0.85, -d / 2 - 0.06]} size={[3.8, 1.3, 0.14]} color={STONE} />}
        {[-1, 1].map((side) => <group key={side}>
          <mesh geometry={gable} position={[side * (w / 2 - 0.06), h, 0]}>
            <meshStandardMaterial color={BRICK_GABLE} side={DoubleSide} />
          </mesh>
          <mesh position={[0, h + ridge / 2, side * d / 4]} rotation-x={side * Math.atan2(ridge, d / 2)} castShadow>
            <boxGeometry args={[w + 0.54, 0.18, Math.hypot(d / 2, ridge) + 0.4]} />
            <meshStandardMaterial color={SLATE} roughness={0.87} />
          </mesh>
        </group>)}
        {(isLab || id === 'engineering') && <>
          {[-w * 0.38, w * 0.38].map((cx) => <group key={cx} position={[cx, h + ridge * 0.85, 0]}>
            <Block at={[0, 0.65, 0]} size={[0.72, 1.5, 0.72]} color={BRICK_GABLE} />
            <Block at={[0, 1.44, 0]} size={[0.86, 0.14, 0.86]} color={STONE} />
          </group>)}
          {(isLab ? [-0.28, 0, 0.28] : [-0.24, 0.24]).map((dx) => (
            <group key={dx} position={[dx * w, h + ridge * 0.46 + 0.36, d * 0.27]}>
              <Block at={[0, 0, 0]} size={[1.18, 0.82, 1.15]} color={STONE} />
              <Block at={[0, 0.02, 0.59]} size={[0.72, 0.6, 0.06]} color="#3c5661" />
              <Block at={[0, 0.46, 0.03]} size={[1.34, 0.16, 1.3]} color={SLATE} />
            </group>
          ))}
        </>}
        {id === 'institute' && <LightingBellTower y={h + ridge - 0.25} />}
      </>}
    </>}
    <group onClick={transition}>
      <mesh position={[0, 1.18, d / 2 + (open ? 0.12 : 0.72)]}>
        <boxGeometry args={[2.3, 2.36, 0.85]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  </group>
}

const POOL_DROP_CAP = 18
const poolDummy = new Matrix4()
const poolDrops: BallisticBody[] = Array.from({ length: POOL_DROP_CAP }, (_, i) => {
  const a = (i / POOL_DROP_CAP) * Math.PI * 2
  const r = 0.05 + (i % 3) * 0.025
  return { x: Math.cos(a) * r, y: 1.48, z: Math.sin(a) * r, vx: Math.cos(a) * 0.55, vy: 0.7, vz: Math.sin(a) * 0.55, bounces: 0 }
})

function PoolWater({ night, reducedMotion }: { night: boolean; reducedMotion: boolean }) {
  const quality = useQualityRank()
  const rippleRes = quality === 2 ? 256 : quality === 1 ? 128 : 64
  const ripples = useMemo(() => {
    const texels = new Uint8Array(rippleRes * rippleRes * 4)
    for (let row = 0; row < rippleRes; row++) for (let column = 0; column < rippleRes; column++) {
      const x = column / rippleRes * Math.PI * 2
      const y = row / rippleRes * Math.PI * 2
      const wave = Math.sin(x + 4 * y + Math.sin(3 * x - y)) * Math.cos(2 * x + y)
        + (quality === 2 ? 0.35 * Math.sin(5 * x - 3 * y) : 0)
      const tone = Math.round(223 + 10 * wave)
      texels.set([tone, tone, tone, 255], 4 * (row * rippleRes + column))
    }
    const texture = new DataTexture(texels, rippleRes, rippleRes)
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.minFilter = texture.magFilter = LinearFilter
    texture.repeat.set(3, 3)
    texture.needsUpdate = true
    return texture
  }, [quality, rippleRes])
  const dropGeo = useMemo(() => getMoteGeometry(quality), [quality])
  const dropCount = quality === 2 ? POOL_DROP_CAP : quality === 1 ? 8 : 0
  const plume = useRef<Group>(null)
  const dropsRef = useRef<InstancedMesh>(null)
  const sprayAge = useRef(0)
  useEffect(() => () => ripples.dispose(), [ripples])
  useFrame(({ clock }, delta) => {
    if (reducedMotion) {
      if (dropsRef.current) dropsRef.current.count = 0
      return
    }
    const dt = Math.min(delta, 0.08)
    ripples.offset.set((ripples.offset.x + dt * 0.023) % 1, (ripples.offset.y + dt * 0.038) % 1)
    if (plume.current) plume.current.scale.y = 0.92 + 0.1 * Math.sin(clock.elapsedTime * 5.2)

    if (dropsRef.current && dropCount > 0) {
      sprayAge.current += dt
      dropsRef.current.count = dropCount
      for (let i = 0; i < dropCount; i++) {
        const b = poolDrops[i]
        const cycle = (sprayAge.current * (0.85 + (i % 4) * 0.12) + i / dropCount) % 1
        if (cycle < dt * 2.2 || b.y <= 0.135) {
          const a = (i / dropCount) * Math.PI * 2 + sprayAge.current * 0.9
          const spd = 0.42 + ((i * 5) % 4) * 0.16
          b.x = Math.cos(a) * 0.04
          b.y = 1.48
          b.z = Math.sin(a) * 0.04
          b.vx = Math.cos(a) * spd
          b.vy = 0.65 + ((i * 3) % 4) * 0.24
          b.vz = Math.sin(a) * spd
          b.bounces = 0
        } else {
          stepBallisticBody(b, dt, { gravity: 3.6, drag: 0.4, floorY: 0.135, restitution: 0.22, maxBounces: 1 })
        }
        const sc = 0.024 + (i % 3) * 0.008
        poolDummy.makeScale(sc, sc * 1.35, sc)
        poolDummy.setPosition(b.x, b.y, b.z)
        dropsRef.current.setMatrixAt(i, poolDummy)
      }
      dropsRef.current.instanceMatrix.needsUpdate = true
    }
  })
  return <>
    <mesh position-y={0.131} rotation-x={-Math.PI / 2}>
      <circleGeometry args={[POOL_RADIUS - 0.17, quality === 2 ? 72 : 48]} />
      <meshPhysicalMaterial color={night ? '#2b4963' : '#658e91'} map={ripples} bumpMap={ripples} bumpScale={quality === 2 ? 0.088 : 0.068}
        roughness={0.26} metalness={0.19} clearcoat={0.68} />
    </mesh>
    <group position-y={0.13}>
      <mesh position-y={0.16}><cylinderGeometry args={[0.45, 0.56, 0.32, 24]} /><meshStandardMaterial color={STONE} roughness={0.8} /></mesh>
      <mesh position-y={0.44}><cylinderGeometry args={[0.14, 0.22, 0.36, 16]} /><meshStandardMaterial color={STONE} roughness={0.78} /></mesh>
      <group ref={plume} position-y={0.62}>
        <mesh position-y={0.46}><cylinderGeometry args={[0.025, 0.075, 0.92, 12]} />
          <meshPhysicalMaterial color="#dceff2" transparent opacity={0.55} roughness={0.14} clearcoat={0.7} />
        </mesh>
      </group>
    </group>
    <instancedMesh ref={dropsRef} args={[dropGeo, undefined, POOL_DROP_CAP]} count={0} frustumCulled={false}>
      <meshPhysicalMaterial color="#dceff2" transparent opacity={0.65} roughness={0.12} clearcoat={0.75} />
    </instancedMesh>
  </>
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
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-26} shadow-camera-right={38} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-normalBias={0.035} />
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
      <mesh position={[side * 9, -0.043, 0]} receiveShadow>
        <boxGeometry args={[9.2, 0.085, 2.06]} />
        <meshStandardMaterial color="#c8bba1" map={paving} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.043, side * 7.6]} receiveShadow>
        <boxGeometry args={[2.1, 0.085, 6.8]} />
        <meshStandardMaterial color="#c8bba1" map={paving} roughness={0.95} />
      </mesh>
    </group>)}
    {[-10.6, 10.6].flatMap((lx) => [-7.6, 7.6].map((lz) => <group key={`lamp:${lx}:${lz}`} position={[lx, 0, lz]}>
      <Block at={[0, 0.16, 0]} size={[0.32, 0.32, 0.32]} color="#3a4545" />
      <mesh position-y={1.65} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 2.8, 10]} />
        <meshStandardMaterial color="#2f3a3a" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position-y={3.14}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color="#f5e7c6" emissive="#ffd185" emissiveIntensity={night ? 2.4 : 0.18} />
      </mesh>
      {night && <pointLight position={[0, 3.1, 0]} color="#ffd58e" intensity={4.5} distance={14} />}
    </group>))}
    <Block at={[25.1, -0.056, -13]} size={[6.3, 0.108, 2.05]} color="#aa9f8c" />
    <Block at={[23, -0.056, -1.04]} size={[2.05, 0.108, 25.97]} color="#aa9f8c" />
    <group position={[25.8, 0, -10.95]}>
      <Block at={[0, 0.77, 0]} size={[0.11, 1.54, 0.11]} color="#575c59" />
      <FactorySign name="OFF-SITE EXHIBIT · NISKAYUNA, NY" color="#d7dbba" at={[0, 1.44, 0.04]} size={[3.2, 0.42]} />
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
    {BUILDING_IDS.map((id) => <NelaBuilding key={id} id={id} open={interior === id} night={night} walk={walk} brick={brick} />)}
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
          <HidDust name="Dust in the yard beam" length={11} radius={3.32} size={0.059} color={color} opacity={output * 0.76} reducedMotion={reducedMotion} interactive />
        </group>}
      </group>
    </group>
  </>
}
