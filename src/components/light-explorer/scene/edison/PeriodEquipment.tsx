'use client'

import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CatmullRomCurve3, Group, InstancedMesh, LatheGeometry, MathUtils, Matrix4, Mesh, MeshStandardMaterial, PointLight, TubeGeometry, Vector2, Vector3,
} from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { getDiatomicGeometry, getMoteGeometry } from '@/lib/particle-physics'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'
import { Block } from '../WorkshopAvatar'
import { SWITCH_CONTACT } from './FactoryProps'
import { coiledCoilPath } from '@/lib/coiled-coil'
import type { Effect, Portable, SlotId, StationId } from './factory-work'

const IRON = '#494744'
const BRASS = '#a58751'
const STEEL = '#a6a39b'
const GLASS = '#e7eee3'
const TUNGSTEN = '#65605b'
const HOT = '#ff9c46'
const MANIFOLD_MOTE_CAP = 12
const manifoldDummy = new Matrix4()
const manifoldPos = new Vector3()
const manifoldScale = new Vector3()

function tube(points: Vector3[], radius: number) {
  return new TubeGeometry(new CatmullRomCurve3(points), points.length * 2, radius, 6, false)
}

const HELIX = tube(Array.from({ length: 161 }, (_, i) => {
  const turn = i / 160
  return new Vector3(-0.19 + turn * 0.38, Math.sin(turn * Math.PI * 20) * 0.04, Math.cos(turn * Math.PI * 20) * 0.04)
}), 0.008)
const DOUBLE_HELIX = new TubeGeometry(coiledCoilPath(new Vector3(-0.19, 0.008, 0), new Vector3(0.19, 0.008, 0), 0.034, 0.011), 630, 0.004, 6)

const FITTED_HELICES = Array.from({ length: 10 }, (_, i) => tube(Array.from({ length: 161 }, (_, p) => {
  const turn = p / 160
  const x = turn * 0.38 - 0.19
  const valley = (1 - Math.abs(x) / 0.19) * (i / 9) * 0.15
  return new Vector3(x, valley + Math.sin(turn * Math.PI * 20) * 0.022, Math.cos(turn * Math.PI * 20) * 0.022)
}), 0.007))
const ARCH = tube([
  new Vector3(-0.145, -0.29, 0), new Vector3(-0.145, 0.18, 0), new Vector3(-0.105, 0.31, 0),
  new Vector3(0, 0.35, 0), new Vector3(0.105, 0.31, 0), new Vector3(0.145, 0.18, 0), new Vector3(0.145, -0.29, 0),
], 0.008)

const GLASS_SHAPES = [
  new LatheGeometry([[0.104, 0], [0.139, 0.06], [0.163, 0.18], [0.192, 0.38], [0.226, 0.63], [0.235, 0.75], [0.202, 0.84], [0.134, 0.90], [0.023, 0.924]].map(([r, y]) => new Vector2(r, y)), 30),
  new LatheGeometry([[0.09, 0], [0.134, 0.05], [0.145, 0.15], [0.247, 0.22], [0.329, 0.37], [0.354, 0.53], [0.326, 0.69], [0.235, 0.83], [0.12, 0.90], [0.023, 0.92]].map(([r, y]) => new Vector2(r, y)), 34),
  new LatheGeometry([[0.09, 0], [0.115, 0.1], [0.132, 0.24], [0.23, 0.43], [0.29, 0.57], [0.28, 0.69], [0.219, 0.81], [0.132, 0.89], [0.023, 0.924]].map(([r, y]) => new Vector2(r, y)), 34),
]
const SCREW_THREAD = tube(Array.from({ length: 55 }, (_, i) => {
  const a = i / 54 * Math.PI * 8
  return new Vector3(Math.sin(a) * 0.103, 0.018 + i / 54 * 0.115, Math.cos(a) * 0.103)
}), 0.007)

function MetalCylinder({ at, size, color = IRON }: {
  at: [number, number, number]; size: [number, number, number]; color?: string
}) {
  const quality = useQualityRank()
  const brushed = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  return <mesh position={at}>
    <cylinderGeometry args={[...size, quality === 2 ? 24 : quality === 1 ? 18 : 12]} />
    <meshStandardMaterial color={color} metalness={0.43} roughness={0.52} bumpMap={brushed} bumpScale={brushed ? 0.002 : 0} />
  </mesh>
}

function GlassEnvelope({ gas, sealed, doubleCoil }: { gas: boolean; sealed: boolean; doubleCoil: boolean }) {
  return <>
    <mesh geometry={GLASS_SHAPES[doubleCoil ? 2 : Number(gas)]} renderOrder={10}>
      <meshPhysicalMaterial color={GLASS} opacity={0.28} transparent depthWrite={false} side={2} metalness={0.23} roughness={0.19} clearcoat={0.95} />
    </mesh>
    <mesh position-y={sealed ? 0.928 : 0.981}>
      <cylinderGeometry args={[sealed ? 0.011 : 0.017, 0.025, sealed ? 0.028 : 0.138, 12, 1, !sealed]} />
      <meshStandardMaterial color={GLASS} transparent opacity={0.57} roughness={0.19} />
    </mesh>
  </>
}

function ScrewCap() {
  return <>
    <MetalCylinder at={[0, 0.078, 0]} size={[0.106, 0.101, 0.153]} color={BRASS} />
    <mesh geometry={SCREW_THREAD}><meshStandardMaterial color="#bea474" metalness={0.48} roughness={0.41} /></mesh>
    <MetalCylinder at={[0, 0.005, 0]} size={[0.087, 0.081, 0.023]} />
    <MetalCylinder at={[0, -0.008, 0]} size={[0.031, 0.03, 0.014]} color="#c9a265" />
  </>
}

function Stem({ gas, mounted = false }: { gas: boolean; mounted?: boolean }) {
  return <>
    <MetalCylinder at={[0, 0.063, 0]} size={[0.072, 0.092, 0.12]} color="#b6bdb4" />
    <MetalCylinder at={[0, 0.18, 0]} size={[0.028, 0.034, 0.18]} color="#a3aca3" />
    {[-1, 1].map((side) => (
      <group key={side} position-x={side * (gas && mounted ? 0.19 : 0.114)}>
        <MetalCylinder at={[0, 0.282, 0]} size={[0.009, 0.01, 0.37]} color={STEEL} />
        <mesh position={[side * -0.035, 0.13, 0]} rotation-z={side * -0.53}>
          <cylinderGeometry args={[0.01, 0.01, 0.18, 8]} /><meshStandardMaterial color="#a08060" />
        </mesh>
      </group>
    ))}
    {!gas && mounted && <group rotation-z={Math.PI / 2} position-y={0.6}><MetalCylinder at={[0, 0, 0]} size={[0.012, 0.012, 0.33]} color={STEEL} /></group>}
  </>
}

function MetalFilament({ gas, doubleCoil = false, lit = false, ramp, color = TUNGSTEN, mounted = false, forming }: {
  gas: boolean; doubleCoil?: boolean; lit?: boolean; ramp?: RefObject<number>; color?: string; mounted?: boolean; forming?: RefObject<number>
}) {
  const material = useRef<MeshStandardMaterial>(null)
  const mesh = useRef<Mesh>(null)
  const spill = useRef<PointLight>(null)
  useFrame(() => {
    const glow = lit ? MathUtils.smoothstep(ramp?.current ?? 1, SWITCH_CONTACT, 0.95) : 0
    if (forming && mesh.current) mesh.current.geometry = FITTED_HELICES[Math.round(MathUtils.smoothstep(forming.current, 0.10, 0.78) * 9)]
    if (material.current) material.current.emissiveIntensity = glow * 4.7
    if (spill.current) spill.current.intensity = glow * (gas ? 4.4 : 3.1)
  })
  return (
    <group name={doubleCoil ? 'Double-helical filament' : gas ? 'Single helical filament' : 'Four tungsten arches in series'}>
      {gas ? <mesh ref={mesh} geometry={doubleCoil ? DOUBLE_HELIX : mounted ? FITTED_HELICES[9] : HELIX}>
        <meshStandardMaterial ref={material} color={color} emissive="#ffb96a" emissiveIntensity={lit && !ramp ? 4.7 : 0} />
      </mesh> : (
        <instancedMesh args={[undefined, undefined, 4]}
          ref={(mesh) => {
            if (!mesh) return
            const placement = new Group()
            for (let i = 0; i < 4; i++) {
              const a = (i + 0.5) * Math.PI / 2
              placement.position.set(0.145 * Math.cos(a), 0, 0.145 * Math.sin(a))
              placement.rotation.y = Math.PI / 2 - a
              placement.updateMatrix()
              mesh.setMatrixAt(i, placement.matrix)
            }
            mesh.instanceMatrix.needsUpdate = true
          }}
          geometry={ARCH}>
          <meshStandardMaterial ref={material} color={color} emissive="#ffb46b" emissiveIntensity={lit && !ramp ? 4.7 : 0} />
        </instancedMesh>
      )}
      {lit && <pointLight ref={spill} name="Tungsten first light" color="#ffbd7b" intensity={0} distance={2.1} />}
    </group>
  )
}

export function PeriodPiece({ part, gas, doubleCoil, slot, sealed, lit, ramp, bound }: {
  part: Portable; gas: boolean; doubleCoil: boolean; slot?: SlotId; sealed: boolean; lit: boolean; ramp?: RefObject<number>; bound?: boolean
}) {
  switch (part) {
    case 'powder':
    case 'binder':
      return <>
        <MetalCylinder at={[0, 0.064, 0]} size={[0.109, 0.085, 0.13]} color={part === 'powder' ? STEEL : BRASS} />
        <MetalCylinder at={[0, 0.132, 0]} size={[0.095, 0.094, 0.012]} color={part === 'powder' ? '#626568' : '#64462d'} />
      </>
    case 'paste':
      return <group scale={[0.137, 0.055, 0.121]} position-y={0.053}>
        <mesh><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#6a5b4a" roughness={0.9} /></mesh>
      </group>
    case 'wire':
      return <group rotation-z={Math.PI / 2} position-y={0.12}>
        <MetalCylinder at={[0, 0, 0]} size={[0.098, 0.098, 0.18]} color={STEEL} />
        {[-0.10, 0.10].map((y) => <MetalCylinder key={y} at={[0, y, 0]} size={[0.123, 0.123, 0.023]} color={BRASS} />)}
      </group>
    case 'coil':
      return <group position-y={slot === 'die' ? 0.22 : slot === 'mountFilament' ? 0 : 0.03}><MetalFilament gas forming={ramp} /></group>
    case 'doubleCoil':
      return <group position-y={slot === 'die' ? 0.22 : slot === 'mountFilament' ? 0 : 0.05}><MetalFilament gas doubleCoil /></group>
    case 'archA':
    case 'archB':
    case 'archC':
    case 'archD': {
      const mounted = slot?.startsWith('archMount')
      const number = part.charCodeAt(4) - 65
      return <mesh geometry={ARCH} rotation={[0, mounted ? (0.5 - number) * Math.PI / 2 : Math.PI / 2, mounted ? 0 : -Math.PI / 2]}
        position-y={mounted ? 0 : 0.061} scale={mounted ? 1 : 0.56}>
        <meshStandardMaterial color={TUNGSTEN} metalness={0.48} roughness={0.5} />
      </mesh>
    }
    case 'arches':
    case 'greenArches':
    case 'bakedArches':
      return <group position-y={slot === 'mountFilament' ? 0 : 0.13} scale={slot === 'mountFilament' ? 1 : 0.64}>
        <MetalFilament gas={false} color={part === 'greenArches' ? '#806a58' : part === 'bakedArches' ? '#55473d' : TUNGSTEN} />
      </group>
    case 'tube':
      return <group rotation-z={Math.PI / 2} position-y={0.047}>
        <mesh><cylinderGeometry args={[0.043, 0.043, 0.42, 12, 1, true]} /><meshStandardMaterial color={GLASS} transparent opacity={0.63} side={2} /></mesh>
      </group>
    case 'leads':
      return <group rotation-z={Math.PI / 2} position-y={0.055}>
        {[-0.074, 0, 0.074].map((z) => <MetalCylinder key={z} at={[0, 0, z]} size={[0.012, 0.013, 0.39]} color={z === 0 ? BRASS : STEEL} />)}
      </group>
    case 'stem':
      return <Stem gas={gas} />
    case 'mount':
      return <><Stem gas={gas} mounted /><group position-y={0.45}><MetalFilament gas={gas} doubleCoil={doubleCoil} mounted /></group></>
    case 'globe':
      return <GlassEnvelope gas={gas} doubleCoil={doubleCoil} sealed={false} />
    case 'base':
      return <ScrewCap />
    case 'lamp':
      return <group name={doubleCoil ? 'Coiled-coil incandescent lamp' : gas ? 'Langmuir nitrogen lamp' : 'Just vacuum lamp · c. 1908 reference'}>
        {bound && <ScrewCap />}
        <GlassEnvelope gas={gas} doubleCoil={doubleCoil} sealed={sealed} />
        <Stem gas={gas} mounted />
        <group position-y={0.45}><MetalFilament gas={gas} doubleCoil={doubleCoil} mounted lit={lit} ramp={ramp} /></group>
      </group>
    default:
      return null
  }
}

export function PeriodApparatus({ station, gas, doubleCoil, lowPressure = false, effect, fraction, reducedMotion, lit, filled, evacuating }: {
  station: StationId; gas: boolean; doubleCoil: boolean; lowPressure?: boolean; effect?: Effect; fraction: RefObject<number>; reducedMotion: boolean; lit: boolean; filled: boolean; evacuating: boolean
}) {
  const quality = useQualityRank()
  const moteGeo = useMemo(
    () => (quality >= 2 ? getDiatomicGeometry(quality) : getMoteGeometry(quality)),
    [quality],
  )
  const moteCount = quality === 2 ? MANIFOLD_MOTE_CAP : quality === 1 ? 6 : 2
  const winding = effect === 'wind' || effect === 'rewind'
  const movement = useRef<Group>(null)
  const detail = useRef<Group>(null)
  const pressure = useRef<Group>(null)
  const heat = useRef<PointLight>(null)
  const element = useRef<MeshStandardMaterial>(null)
  const slack = useRef<Group>(null)
  const needle = useRef(0.94)
  const sampleCoil = useRef<Group>(null)
  const fillMotesRef = useRef<InstancedMesh>(null)
  useFrame((_, rawDelta) => {
    const t = reducedMotion && effect ? 1 : fraction.current
    const drive = MathUtils.smoothstep(t, 0.12, 0.87)
    if (movement.current) {
      if (station === 'filament') {
        if (gas) movement.current.rotation.x = winding ? -drive * Math.PI * 12 : 0
        else movement.current.rotation.z = effect === 'press' ? -0.84 * Math.sin(drive * Math.PI) : 0
      }
      if (station === 'vacuum') movement.current.rotation.z = effect === 'fill' ? Math.PI * 1.38 * drive * (1 - MathUtils.smoothstep(t, 0.75, 0.98)) : 0
      if (station === 'stem') movement.current.position.y = effect === 'heat' || effect === 'mount' ? -0.18 * Math.sin(drive * Math.PI) : 0
      if (station === 'test') movement.current.rotation.x = lit ? -0.31 : effect === 'light' ? 0.34 - MathUtils.smoothstep(t, 0.14, SWITCH_CONTACT) * 0.65 : 0.34
      if (station === 'assembly') movement.current.rotation.y = effect === 'mount' ? -0.55 * Math.sin(drive * Math.PI) : 0
    }
    if (detail.current) {
      if (station === 'filament') {
        if (gas) detail.current.position.x = winding ? -0.16 + drive * 0.39 : -0.16
        else detail.current.rotation.y = effect === 'mix' ? drive * 2 * Math.PI : 0
      }
      if (station === 'vacuum') detail.current.rotation.x = effect === 'dry' || effect === 'pump' ? drive * Math.PI * 10 : 0
      if (station === 'test') detail.current.rotation.z = effect === 'light' ? -MathUtils.smoothstep(t, SWITCH_CONTACT, 0.9) * 0.87 : lit ? -0.87 : 0
    }
    if (slack.current) {
      slack.current.visible = effect === 'press'
      slack.current.scale.x = Math.max(0.001, drive)
    }
    if (sampleCoil.current) {
      sampleCoil.current.visible = winding
      sampleCoil.current.scale.set(Math.max(0.001, drive), 1, 1)
    }
    const hot = effect === 'bake' || effect === 'sinter' || effect === 'dry'
      ? MathUtils.smoothstep(t, 0.08, 0.54) * (1 - MathUtils.smoothstep(t, 0.75, 1)) : 0
    if (heat.current) heat.current.intensity = hot * (effect === 'sinter' ? 6.6 : 4.3)
    if (element.current) element.current.emissiveIntensity = hot * (effect === 'sinter' ? 2.5 : 1.4)
    if (pressure.current) {
      const fillPoint = lowPressure ? -0.99 : 0.94
      const target = effect === 'fill' ? MathUtils.lerp(-1.17, fillPoint, drive) : effect === 'pump' || effect === 'dry'
        ? MathUtils.lerp(0.94, -1.17, drive) : filled ? fillPoint : evacuating ? -1.17 : 0.94
      needle.current = reducedMotion ? target : MathUtils.damp(needle.current, target, 11, Math.min(rawDelta, 0.1))
      const tremor = !reducedMotion && effect === 'dry' ? Math.sin(t * 39) * 0.06 * (1 - t) * drive : 0
      pressure.current.rotation.z = needle.current + tremor
    }
    const flowing = station === 'vacuum' && gas && (effect === 'fill' || effect === 'pump') && !reducedMotion
    if (fillMotesRef.current) {
      if (!flowing) {
        fillMotesRef.current.count = 0
      } else {
        let drawn = 0
        for (let i = 0; i < moteCount; i++) {
          const progress = drive * 1.45 - (i / moteCount) * 0.9
          if (progress >= 0 && progress < 1) {
            const u = effect === 'pump' ? progress : 1 - progress
            MANIFOLD_PATH.getPointAt(u, manifoldPos)
            const sc = quality >= 2 ? 0.0046 : 0.0052
            manifoldDummy.makeRotationY(progress * 6 + i)
            manifoldDummy.scale(manifoldScale.setScalar(sc))
            manifoldDummy.setPosition(manifoldPos.x, manifoldPos.y, manifoldPos.z)
            fillMotesRef.current.setMatrixAt(drawn++, manifoldDummy)
          }
        }
        fillMotesRef.current.count = drawn
        fillMotesRef.current.instanceMatrix.needsUpdate = true
      }
    }
  }, -0.5)

  switch (station) {
    case 'stores':
      return <>
        <Block at={[-0.43, 1.19, 0.44]} size={[0.49, 0.31, 0.92]} color="#766053" />
        {[-0.17, 0.15].map((y) => <Block key={y} at={[-0.17, 1.21 + y * 0.5, 0.44]} size={[0.052, 0.029, 0.14]} color={BRASS} />)}
        <Block at={[-0.39, 1.08, -0.63]} size={[0.41, 0.063, 0.39]} color="#b7a68d" />
      </>
    case 'stem':
      return <group position={[-0.07, 1.06, -0.08]}>
        <Block at={[0, 0.019, 0]} size={[0.59, 0.06, 0.54]} color={IRON} />
        {[-0.255, 0.255].map((x) => <MetalCylinder key={x} at={[x, 0.257, 0]} size={[0.025, 0.026, 0.49]} color={STEEL} />)}
        <Block at={[0, 0.519, 0]} size={[0.62, 0.082, 0.17]} color={IRON} />
        <group ref={movement}>
          <Block at={[0, 0.377, 0]} size={[0.35, 0.083, 0.21]} color={BRASS} />
          <MetalCylinder at={[0, 0.48, 0]} size={[0.035, 0.035, 0.29]} color={STEEL} />
        </group>
      </group>
    case 'glass':
      return <>
        <Block at={[0.25, 1.10, 0]} size={[0.46, 0.113, 2.05]} color="#706150" />
        {[-0.72, -0.15, 0.43].map((z) => <group key={z} position={[0.28, 1.157, z]} scale={0.62}>
          <GlassEnvelope gas={gas} doubleCoil={doubleCoil} sealed={false} />
        </group>)}
      </>
    case 'filament':
      return gas ? (
        <group position={[0.13, 1.13, 0.01]}>
          <Block at={[0, -0.035, 0]} size={[0.68, 0.103, 0.46]} color={IRON} />
          {[-0.31, 0.31].map((x) => <Block key={x} at={[x, 0.173, 0]} size={[0.08, 0.30, 0.21]} color={IRON} />)}
          <group ref={movement} name="Winding mandrel" position={[0, 0.22, 0]}>
            <group rotation-z={Math.PI / 2}><MetalCylinder at={[0, 0, 0]} size={[0.022, 0.022, 0.73]} color={STEEL} /></group>
            <group position-x={0.40}>
              <Block at={[0, 0.102, 0]} size={[0.033, 0.20, 0.043]} color={BRASS} />
              <Block at={[0.061, 0.201, 0]} size={[0.14, 0.046, 0.047]} color="#786251" />
            </group>
          </group>
          <group ref={sampleCoil} visible={false} position={[-0.185, 0.22, 0]}>
            <mesh geometry={effect === 'rewind' ? DOUBLE_HELIX : HELIX} position-x={0.19}><meshStandardMaterial color={STEEL} /></mesh>
          </group>
          <group ref={detail} position={[-0.16, 0.13, 0.17]}>
            <Block at={[0, 0, 0]} size={[0.063, 0.19, 0.067]} color={BRASS} />
          </group>
        </group>
      ) : (
        <>
          <MetalCylinder at={[0.04, 1.095, -0.67]} size={[0.17, 0.13, 0.095]} color={BRASS} />
          <group ref={detail} position={[0.04, 1.14, -0.67]}>
            <Block at={[0.109, 0.07, 0]} size={[0.25, 0.024, 0.034]} color="#9b7956" />
          </group>
          <group position={[0.12, 1.12, 0.01]}>
            <Block at={[0, -0.057, 0]} size={[0.56, 0.11, 0.48]} color={IRON} />
            <Block at={[-0.1, 0.13, 0]} size={[0.24, 0.28, 0.33]} color={IRON} />
            <group rotation-z={Math.PI / 2}><MetalCylinder at={[0.15, -0.1, 0]} size={[0.08, 0.08, 0.31]} color={BRASS} /></group>
            <group ref={movement} name="Extrusion lever" position={[-0.19, 0.26, 0]}>
              <group position={[0.19, 0.14, 0]} rotation-z={0.58}><Block at={[0, 0, 0]} size={[0.54, 0.044, 0.06]} color={STEEL} /></group>
              <MetalCylinder at={[0.408, 0.278, 0]} size={[0.047, 0.035, 0.085]} color="#71503d" />
            </group>
            <group ref={slack} position={[0.28, 0.143, 0]}>
              <Block at={[0.134, 0, 0]} size={[0.263, 0.019, 0.021]} color="#92816c" />
            </group>
          </group>
          <group position={[-0.20, 1.075, 0.73]}>
            <Block at={[-0.13, 0.22, 0]} size={[0.35, 0.44, 0.52]} color="#604d42" />
            {[-0.234, 0.234].map((z) => <Block key={z} at={[0.075, 0.21, z]} size={[0.39, 0.42, 0.10]} color="#957360" />)}
            <mesh position={[0.07, 0.31, 0]}><boxGeometry args={[0.30, 0.09, 0.40]} />
              <meshStandardMaterial ref={element} color="#70443a" emissive={HOT} emissiveIntensity={0} />
            </mesh>
            <pointLight ref={heat} name="Sintering furnace heat" color={HOT} intensity={0} distance={1.5} />
          </group>
        </>
      )
    case 'assembly':
      return <group position={[-0.28, 1.055, -0.08]}>
        <MetalCylinder at={[0, 0.019, 0]} size={[0.21, 0.24, 0.055]} color={IRON} />
        {[-1, 1].map((side) => <Block key={side} at={[side * 0.24, 0.226, 0]} size={[0.061, 0.45, 0.08]} color={BRASS} />)}
        <group ref={movement} position={[0.23, 0.43, 0.05]}><Block at={[-0.08, 0, 0]} size={[0.23, 0.035, 0.062]} color={STEEL} /></group>
      </group>
    case 'vacuum':
      return <group position={[-0.28, 1.06, -0.33]}>
        <Block at={[0.21, 0.026, 0.18]} size={[1.07, 0.08, 0.68]} color={IRON} />
        <MetalCylinder at={[0, 0.075, 0]} size={[0.24, 0.25, 0.07]} color={gas ? '#926951' : BRASS} />
        <MetalCylinder at={[0.50, 0.26, 0.25]} size={[0.131, 0.139, 0.47]} color={IRON} />
        <group ref={detail} position={[0.52, 0.29, 0.43]}>
          <mesh rotation-y={Math.PI / 2}><torusGeometry args={[0.124, 0.018, 6, 18]} /><meshStandardMaterial color={STEEL} metalness={0.4} /></mesh>
          <Block at={[0, 0, 0]} size={[0.035, 0.218, 0.035]} color={STEEL} />
          <Block at={[0, 0.094, 0.041]} size={[0.049, 0.046, 0.06]} color={BRASS} />
        </group>
        <mesh geometry={MANIFOLD}><meshStandardMaterial color={gas ? '#a68763' : '#c9d1c4'} metalness={gas ? 0.5 : 0.12} roughness={0.34} /></mesh>
        {/* Simulated 3D gas/molecular tracers show the documented manifold fill & pump-out path; gas itself is invisible. */}
        {gas && (
          <instancedMesh ref={fillMotesRef} args={[moteGeo, undefined, MANIFOLD_MOTE_CAP]} count={0} frustumCulled={false}>
            <meshBasicMaterial color="#e8d9b2" />
          </instancedMesh>
        )}
        <group position={[0.49, 0.75, 0.47]}>
          <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.171, 0.171, 0.064, 20]} /><meshStandardMaterial color={BRASS} /></mesh>
          <mesh position-z={0.036}><circleGeometry args={[0.148, 24]} /><meshBasicMaterial color="#dfd2a8" /></mesh>
          {[-1, -0.5, 0, 0.5, 1].map((a) => <group key={a} rotation-z={a}>
            <Block at={[0, 0.12, 0.039]} size={[0.009, 0.025, 0.006]} color="#5c4b35" />
          </group>)}
          <group ref={pressure} name="Pressure needle" position-z={0.049}><Block at={[0, 0.051, 0]} size={[0.011, 0.14, 0.014]} color="#7b342b" /></group>
        </group>
        {gas && <>
          <MetalCylinder at={[0.73, 0.38, 0.06]} size={[0.096, 0.107, 0.69]} color="#53665d" />
          <MetalCylinder at={[0.73, 0.746, 0.06]} size={[0.046, 0.066, 0.086]} color={BRASS} />
          <group ref={movement} name={doubleCoil || lowPressure ? 'Argon inlet wheel' : 'Nitrogen inlet wheel'} position={[0.73, 0.80, 0.10]}>
            <mesh><torusGeometry args={[0.089, 0.017, 6, 18]} /><meshStandardMaterial color="#9d6449" metalness={0.37} /></mesh>
            <Block at={[0, 0, 0]} size={[0.017, 0.171, 0.017]} color={BRASS} />
          </group>
          <mesh position-y={0.093} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.217, 0.026, 8, 26]} />
            <meshStandardMaterial ref={element} color="#805949" emissive={HOT} emissiveIntensity={0} />
          </mesh>
          <pointLight ref={heat} name="Exhaust oven heat" position={[0, 0.26, 0]} color={HOT} intensity={0} distance={1.25} />
        </>}
      </group>
    case 'test':
      return <>
        {gas ? <>
          <MetalCylinder at={[0.15, 1.10, -0.02]} size={[0.13, 0.17, 0.086]} color={IRON} />
          <MetalCylinder at={[0.15, 1.73, -0.02]} size={[0.032, 0.037, 1.19]} color={IRON} />
          <Block at={[-0.07, 2.32, -0.02]} size={[0.51, 0.075, 0.074]} color={IRON} />
          <MetalCylinder at={[-0.27, 2.24, -0.02]} size={[0.131, 0.155, 0.141]} color={BRASS} />
        </> : <>
          <MetalCylinder at={[-0.27, 1.10, -0.02]} size={[0.198, 0.221, 0.14]} color={IRON} />
          <MetalCylinder at={[-0.27, 1.176, -0.02]} size={[0.129, 0.143, 0.036]} color={BRASS} />
        </>}
        <Block at={[-0.33, 1.065, -0.69]} size={[0.34, 0.07, 0.31]} color={IRON} />
        <group position={[-0.28, 1.17, 0.49]}>
          <Block at={[0, -0.053, 0]} size={[0.42, 0.093, 0.42]} color="#55483b" />
          {[-0.11, 0.11].map((x) => <MetalCylinder key={x} at={[x, 0, 0.085]} size={[0.041, 0.041, 0.076]} color={BRASS} />)}
          <group ref={movement} name="Tungsten lamp switch" position={[0, 0.03, -0.12]}>
            <Block at={[0, 0.06, 0.09]} size={[0.042, 0.04, 0.24]} color={BRASS} />
            <Block at={[0, 0.064, 0.23]} size={[0.103, 0.078, 0.079]} color="#322c28" />
          </group>
        </group>
        <group position={[0.44, 1.38, 0.18]}>
          <Block at={[0, 0, 0]} size={[0.40, 0.47, 0.15]} color={IRON} />
          <Block at={[0, 0.041, 0.081]} size={[0.33, 0.27, 0.017]} color="#d7c99d" />
          {[-0.1, -0.05, 0, 0.05, 0.1].map((x) => <Block key={x} at={[x, 0.105, 0.093]} size={[0.007, 0.025, 0.012]} color="#5e5042" />)}
          <group ref={detail} position={[0, -0.05, 0.101]}><Block at={[0, 0.073, 0]} size={[0.008, 0.153, 0.007]} color="#783b2e" /></group>
        </group>
      </>
  }
}

const MANIFOLD_POINTS = [
  new Vector3(0, 1.02, 0), new Vector3(-0.008, 1.27, 0), new Vector3(0.19, 1.36, 0.10),
  new Vector3(0.49, 1.26, 0.25), new Vector3(0.49, 0.80, 0.26), new Vector3(0.50, 0.49, 0.25),
]
const MANIFOLD_PATH = new CatmullRomCurve3(MANIFOLD_POINTS)
const MANIFOLD = new TubeGeometry(MANIFOLD_PATH, MANIFOLD_POINTS.length * 2, 0.021, 6, false)
