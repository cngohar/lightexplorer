'use client'

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MathUtils, MeshStandardMaterial, QuadraticBezierCurve3, RepeatWrapping, Shape, Vector3, type Mesh, type PointLight, type Sprite, type Texture } from 'three'
import { motionPref } from '@/lib/motion-preference'
import { useQualityRank } from '@/lib/explorer-quality'
import { makeRadialGlowTexture } from '@/lib/scene-textures'
import { Block } from '../WorkshopAvatar'
import { FactorySign } from '../edison/FactoryProps'
import { brickTexture, groundGrainTexture } from '../tungsten/period-textures'
import MenloDynamo from './MenloDynamo'
import type { MenloProp } from './menlo-evidence'
import type { CampusPoint } from '../edison/campus-layout'
import { BUILDING_KEYS, CHRISTIE_X, EXPERIMENT_BENCHES, GENERATOR, INSPECT_NAMES, POLES, PRACTICE_WALL, SITE, STAIRS, STAIR_HALF, UPPER, WOODBRIDGE_Z, doorPoint, type MenloFocus, type MenloRoom, type SiteBuilding } from './menlo-layout'

const DOOR = 2.1
const TRIM = '#69503a'
type Point3 = [number, number, number]
const LINE_HEIGHT = 3.48
const SOOT_MOTE_X = [-0.03, -0.01, 0.01, 0.03]
const poleTerminal = ({ x, z }: { x: number; z: number }): Point3 => [x, LINE_HEIGHT, z]
const WIRING: [Point3, Point3][] = [
  ...POLES.map((pole, i): [Point3, Point3] => [poleTerminal(pole), i ? poleTerminal(POLES[i - 1]) : [GENERATOR.x, 3.41, SITE.shop.z + 5.15]]),
  [poleTerminal(POLES[2]), [SITE.lab.w / 2 + 0.13, 3.36, 3]],
  [poleTerminal(POLES[4]), [SITE.office.x - SITE.office.w / 2 - 0.13, 3.36, 40]],
]
const GLASS_DAY = new Color('#9eaaa6')
const GLASS_NIGHT = new Color('#555e71')
const GLASS_LIT = new Color('#ffb963')
const FILAMENT_COLD = new Color('#49362a')
const FILAMENT_WARM = new Color('#ffc075')

function FloorTable({ x, z, w, d }: { x: number; z: number; w: number; d: number }) {
  return <group position={[x, 0, z]}>
    <Block at={[0, 0.99, 0]} size={[w, 0.14, d]} color="#785537" />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Block key={a + ':' + b} at={[a * (w / 2 - 0.13), 0.47, b * (d / 2 - 0.13)]} size={[0.14, 0.94, 0.14]} color="#523a2b" />))}
  </group>
}
export { FloorTable }

function Ground({ x, z, w, d, y = -0.035, color, texture, walk }: { x: number; z: number; w: number; d: number; y?: number; color: string; texture?: Texture; walk: (p: CampusPoint) => void }) {
  return <mesh position={[x, y, z]} rotation-x={-Math.PI / 2} receiveShadow onClick={(e) => {
    e.stopPropagation()
    if (e.delta <= 2) walk({ x: e.point.x, z: e.point.z, level: y > 2 ? 1 : 0 })
  }}><planeGeometry args={[w, d]} /><meshStandardMaterial color={color} map={texture} bumpMap={texture} bumpScale={0.012} roughness={0.96} /></mesh>
}

function Facade({ id, active, night, glazing, visit }: { id: SiteBuilding; active: boolean; night: boolean; glazing: MeshStandardMaterial; visit: () => void }) {
  const b = SITE[id]
  const h = b.floors * UPPER
  const flank = (b.w - DOOR) / 2
  const rise = Math.min(1.34, b.w * 0.17)
  const roof = useMemo(() => new Shape().moveTo(-b.w / 2, 0).lineTo(b.w / 2, 0).lineTo(0, rise).closePath(), [b.w, rise])
  const hasCircuit = id === 'lab' || id === 'office' || id === 'shop'
  const accent = night ? '#5e6576' : '#9eaaa6'
  return <group position={[b.x, 0, b.z]} name={b.name}>
    {!active && <>
      <Block at={[0, h / 2, -b.d / 2]} size={[b.w, h, 0.22]} color={b.wall} />
      {[-1, 1].map((side) => <group key={side}>
        <Block at={[side * b.w / 2, h / 2, 0]} size={[0.22, h, b.d]} color={b.wall} />
        <Block at={[side * (DOOR / 2 + flank / 2), h / 2, b.d / 2]} size={[flank, h, 0.22]} color={b.wall} />
        <group position={[side * b.w / 4, h + rise / 2, 0]} rotation-z={-side * Math.atan2(rise, b.w / 2)}>
          <Block at={[0, 0, 0]} size={[Math.hypot(b.w / 2, rise) + 0.38, 0.16, b.d + 0.58]} color="#493d32" />
        </group>
        {Array.from({ length: b.floors }, (_, level) =>
          Array.from({ length: Math.max(1, Math.floor(b.d / 3.45)) }, (_, i) => {
            const count = Math.max(1, Math.floor(b.d / 3.45))
            return <group key={level + ':' + i} position={[side * (b.w / 2 + 0.14), 1.83 + level * UPPER, -b.d / 2 + (i + 0.5) * b.d / count]} rotation-y={side * Math.PI / 2}>
              <Block at={[0, 0, 0]} size={[1.03, 1.36, 0.052]} color={TRIM} />
              {hasCircuit ? <mesh material={glazing} position-z={0.07}><planeGeometry args={[0.86, 1.17]} /></mesh>
                : <Block at={[0, 0, 0.045]} size={[0.86, 1.17, 0.043]} color={accent} />}
              <Block at={[0, 0, 0.075]} size={[0.06, 1.22, 0.047]} color={TRIM} />
              <Block at={[0, 0, 0.076]} size={[0.93, 0.06, 0.047]} color={TRIM} />
            </group>
          }))}
        {id === 'lab' && Array.from({ length: 26 }, (_, row) => <Block key={row} at={[side * (b.w / 2 + 0.116), (row + 1) * 0.244, 0]} size={[0.022, 0.017, b.d]} color="#a99b84" />)}
      </group>)}
      <Block at={[0, (h + 2.4) / 2, b.d / 2]} size={[DOOR, h - 2.4, 0.24]} color={b.wall} />
      {[-1, 1].map((side) => <mesh key={side} position={[0, h, side * (b.d / 2 + 0.1)]} rotation-y={side === 1 ? 0 : Math.PI}>
        <shapeGeometry args={[roof]} /><meshStandardMaterial color={b.wall} />
      </mesh>)}
      {[-1, 1].flatMap((side) => Array.from({ length: b.floors }, (_, level) => <group key={side + ':' + level} position={[side * Math.min(b.w / 3, 2.56), 1.65 + UPPER * level, b.d / 2 + 0.16]}>
        <Block at={[0, 0, 0]} size={[1.08, 1.36, 0.085]} color={TRIM} />
        {hasCircuit ? <mesh material={glazing} position-z={0.078}><planeGeometry args={[0.91, 1.17]} /></mesh>
          : <Block at={[0, 0, 0.054]} size={[0.91, 1.17, 0.043]} color={accent} />}
        <Block at={[0, 0, 0.087]} size={[0.056, 1.21, 0.047]} color={TRIM} />
        <Block at={[0, 0, 0.087]} size={[0.93, 0.056, 0.047]} color={TRIM} />
      </group>))}
      {id === 'glass' && <Block at={[2.7, 3.65, -1.6]} size={[0.55, 1.65, 0.56]} color="#815143" />}
    </>}
    <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 2) visit() }}>
      <FactorySign name={active ? 'To the yard' : b.name} at={[0, 2.68, b.d / 2 + 0.15]} size={[id === 'office' ? 2.8 : 2.4, 0.44]} color="#f0ce95" />
      {[-1, 1].map((side) => <Block key={side} at={[side * 1.02, 1.19, b.d / 2]} size={[0.16, 2.38, 0.32]} color={TRIM} />)}
      <Block at={[0, 2.35, b.d / 2]} size={[2.18, 0.16, 0.32]} color={TRIM} />
      <mesh position={[0, 1.1, b.d / 2]}><boxGeometry args={[2.05, 2.18, 0.13]} /><meshBasicMaterial visible={false} /></mesh>
    </group>
  </group>
}

function CableSpan({ from, to }: { from: Point3; to: Point3 }) {
  const curve = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    const mid = a.clone().lerp(b, 0.5)
    mid.y -= Math.min(a.distanceTo(b) * 0.063, 1.3)
    return new QuadraticBezierCurve3(a, mid, b)
  }, [from, to])
  return <group name="Overhead conductor pair">
    {[-0.2, 0.2].map((offset) => <mesh key={offset} position-x={offset}>
      <tubeGeometry args={[curve, 16, 0.014, 5, false]} /><meshStandardMaterial color="#40372c" roughness={0.8} />
    </mesh>)}
  </group>
}

function StreetLamp({ x, z, night, power, castsLight }: { x: number; z: number; night: boolean; power: RefObject<number>; castsLight: boolean }) {
  const filament = useRef<MeshStandardMaterial>(null)
  const halo = useRef<Sprite>(null)
  const light = useRef<PointLight>(null)
  const glow = useMemo(() => makeRadialGlowTexture(), [])
  useFrame(() => {
    const heat = power.current
    if (!filament.current || !halo.current) return
    filament.current.color.lerpColors(FILAMENT_COLD, FILAMENT_WARM, heat)
    filament.current.emissiveIntensity = heat * 3.6
    halo.current.visible = heat > 0.012
    halo.current.material.opacity = heat * (night ? 0.78 : 0.34)
    halo.current.scale.setScalar(0.3 + heat * 0.52)
    if (light.current) light.current.intensity = heat * (night ? 11 : 5)
  })
  return <group name="Menlo street lamp" position={[x, 0, z]}>
    <Block at={[0, 1.72, 0]} size={[0.18, 3.44, 0.18]} color="#67513b" />
    <Block at={[0, 3.34, 0]} size={[0.72, 0.108, 0.12]} color="#67513b" />
    {[-0.2, 0.2].map((side) => <group key={side} position={[side, 3.416, 0]}>
      <mesh><cylinderGeometry args={[0.052, 0.069, 0.068, 12]} /><meshStandardMaterial color="#c1b8a2" roughness={0.42} /></mesh>
      <mesh position-y={0.044}><sphereGeometry args={[0.054, 12, 8]} /><meshStandardMaterial color="#dbccb0" roughness={0.38} /></mesh>
    </group>)}
    <Block at={[-0.36, 3.12, 0]} size={[0.81, 0.1, 0.105]} color="#67513b" />
    <group position={[-0.29, 2.93, 0]} rotation-z={-0.6}>
      <Block at={[0, 0, 0]} size={[0.53, 0.044, 0.047]} color="#4c4031" />
    </group>
    <group position={[-0.68, 2.92, 0]}>
      <mesh position-y={0.134}>
        <cylinderGeometry args={[0.051, 0.096, 0.062, 16]} /><meshStandardMaterial color="#68523a" roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh scale={[0.105, 0.14, 0.105]}>
        <sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial color="#dec9a2" roughness={0.18} transparent opacity={0.27} depthWrite={false} />
      </mesh>
      <mesh rotation-z={Math.PI} position-y={0.013}>
        <torusGeometry args={[0.043, 0.008, 6, 16, Math.PI]} />
        <meshStandardMaterial ref={filament} color={FILAMENT_COLD} emissive="#ff9b40" emissiveIntensity={0} />
      </mesh>
      <sprite ref={halo} visible={false}>
        <spriteMaterial map={glow} transparent depthWrite={false} opacity={0} fog />
      </sprite>
      {castsLight && <pointLight ref={light} position-y={-0.1} color="#ffa54e" intensity={0} distance={7.6} />}
    </group>
  </group>
}

function Shelves({ x, z, books }: { x: number; z: number; books: boolean }) {
  return <group position={[x, 0, z]}>
    <Block at={[0, 1.1, -0.23]} size={[2.76, 2.2, 0.12]} color="#634b36" />
    {[0.23, 0.85, 1.46, 2.13].map((y) => <Block key={y} at={[0, y, 0]} size={[2.78, 0.085, 0.5]} color="#775438" />)}
    {[0.3, 0.92, 1.53].flatMap((y) => Array.from({ length: books ? 11 : 4 }, (_, i) => {
      const height = 0.23 + (i % 4) * 0.058
      return <Block key={y + ':' + i} at={[-1.17 + i * (books ? 0.23 : 0.6), y + height / 2, 0.016]} size={[books ? 0.17 : 0.28, height, 0.32]} color={['#75513c', '#50645c', '#aa8053', '#745647'][i % 4]} />
    }))}
  </group>
}

function MachineShopBrickwork() {
  const { x, z, w, d } = SITE.shop
  const map = useMemo(() => {
    const texture = brickTexture(1879).clone()
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(w / 1.56, 5.5)
    return texture
  }, [w])
  useEffect(() => () => map.dispose(), [map])
  return <mesh position={[x, 1.52, z - d / 2 + 0.091]}>
    <planeGeometry args={[w, 3.04]} /><meshStandardMaterial map={map} color="#a89283" roughness={0.98} />
  </mesh>
}

function Tools({ room, sootSample }: { room: 'carbon' | 'carpenter' | 'smith'; sootSample: boolean }) {
  const quality = useQualityRank()
  const moteCount = quality === 0 ? 1 : quality === 1 ? 2 : SOOT_MOTE_X.length
  const sootMotes = useRef<(Mesh | null)[]>([])
  const previousSootSample = useRef(sootSample)
  const sootTime = useRef(1)
  useFrame((_, delta) => {
    if (previousSootSample.current !== sootSample) {
      previousSootSample.current = sootSample
      sootTime.current = 0
    }
    if (!sootSample) {
      sootMotes.current.forEach((mote) => { if (mote) mote.visible = false })
      return
    }
    if (motionPref.reduced || quality === 0) {
      sootMotes.current.forEach((mote, i) => {
        if (!mote) return
        mote.visible = i === 0
        if (i === 0) {
          mote.position.set(0, 1.56, 0)
          mote.scale.setScalar(1)
        }
      })
      return
    }
    if (sootTime.current >= 0.72) {
      sootMotes.current.forEach((mote) => { if (mote) mote.visible = false })
      return
    }
    sootTime.current += Math.min(delta, 0.06)
    sootMotes.current.forEach((mote, i) => {
      if (!mote) return
      if (i >= moteCount) {
        mote.visible = false
        return
      }
      const progress = (sootTime.current - i * 0.08) / 0.42
      mote.visible = progress >= 0 && progress < 1
      if (!mote.visible) return
      const drift = quality === 2 ? Math.sin(progress * Math.PI) * (i % 2 ? 1 : -1) * 0.008 : 0
      mote.position.set(SOOT_MOTE_X[i] + drift, 1.56 + progress * 0.19, i % 2 ? 0.012 : -0.012)
      mote.rotation.set(progress * 5 + i, progress * 3.5, i * 0.8)
      mote.scale.setScalar((quality === 2 ? 0.86 : 1) * (1 - progress))
    })
  })
  return <group position={[SITE[room].x, 0, SITE[room].z - 1.28]}>
    <FloorTable x={0} z={0} w={2.45} d={0.65} />
    {room === 'carbon' ? [-0.64, 0, 0.64].map((x) => <group key={x} position={[x, 1.28, 0]}>
      <mesh><cylinderGeometry args={[0.082, 0.16, 0.42, 14]} /><meshStandardMaterial color="#a67a42" /></mesh>
      <mesh position-y={0.28}><cylinderGeometry args={[0.086, 0.12, 0.35, 12]} /><meshStandardMaterial color="#b6a181" transparent opacity={0.64} /></mesh>
      <mesh position-y={0.34}><cylinderGeometry args={[0.081, 0.086, 0.14, 12, 1, true]} />
        <meshStandardMaterial color="#322921" transparent opacity={sootSample && x === 0 ? 0.18 : 0.66} side={2} depthWrite={false} />
      </mesh>
      <mesh position-y={0.21} scale={[0.026, 0.073, 0.026]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffc56f" /></mesh>
    </group>) : <>
      <Block at={[0, 1.13, 0]} size={[room === 'smith' ? 0.68 : 1.1, 0.15, 0.35]} color={room === 'smith' ? '#49443c' : '#a78056'} />
      <group position={[0.62, 1.1, 0.015]} rotation-y={-0.4}>
        <Block at={[0.03, 0.03, 0]} size={[0.43, 0.064, 0.067]} color="#97704e" />
        <Block at={[0.235, 0.05, 0]} size={[0.12, 0.082, 0.22]} color="#4f4b44" />
      </group>
    </>}
    {/* Interpretive motes mark the lampblack sample action; no exact transfer choreography is documented. */}
    {room === 'carbon' && SOOT_MOTE_X.slice(0, moteCount).map((x, i) => <mesh key={x} ref={(m) => { sootMotes.current[i] = m }} visible={false}>
      {quality === 2 ? <dodecahedronGeometry args={[0.0055, 0]} /> : quality === 1 ? <octahedronGeometry args={[0.0055, 0]} /> : <sphereGeometry args={[0.005, 7, 6]} />}
      <meshStandardMaterial color="#211b17" roughness={0.95} />
    </mesh>)}
    <FactorySign name={INSPECT_NAMES[room]} at={[0, 1.82, -0.19]} size={[2.36, 0.36]} color="#e8bd79" />
  </group>
}

export default function MenloScene({ room, night, demo, rackAmps, sootSample, walk, focus, onGenerator, onProp, children }: {
  room: MenloRoom; night: boolean; demo: boolean; rackAmps: number[]; sootSample: boolean; walk: (p: CampusPoint) => void
  focus: (id: MenloFocus) => void; onGenerator: () => void; onProp: (id: MenloProp) => void; children: ReactNode
}) {
  const active: SiteBuilding | null = room === 'yard' ? null : room === 'upperLab' || room === 'trials' ? 'lab' : room === 'library' ? 'office' : room
  const upper = room === 'upperLab' || room === 'library'
  const y = upper ? UPPER : 0
  const b = active ? SITE[active] : null
  const sky = night ? '#263246' : '#b7ae9b'
  const yardTexture = useMemo(() => groundGrainTexture(1879), [])
  const desk = room === 'library' ? EXPERIMENT_BENCHES.libraryDesk : EXPERIMENT_BENCHES.officeDesk
  const power = useRef(Number(demo))
  const glazing = useMemo(() => new MeshStandardMaterial({ color: GLASS_DAY, emissive: '#ffae54', emissiveIntensity: 0, roughness: 0.63 }), [])
  useEffect(() => () => glazing.dispose(), [glazing])
  useFrame((_, delta) => {
    const target = Number(demo)
    const heat = motionPref.reduced ? target : MathUtils.damp(power.current, target, demo ? 4.4 : 6.5, Math.min(delta, 0.1))
    power.current = Math.abs(heat - target) < 0.001 ? target : heat
    if (active) return
    glazing.color.lerpColors(night ? GLASS_NIGHT : GLASS_DAY, GLASS_LIT, power.current)
    glazing.emissiveIntensity = power.current * 0.88
  }, -1)
  return <>
    <color attach="background" args={[sky]} />
    <fog attach="fog" args={[sky, 32, 114]} />
    <hemisphereLight args={[night ? '#adafcc' : '#fff0d4', '#927355', night ? 0.92 : 2.15]} />
    <directionalLight color={night ? '#b1c6ea' : '#ffe6b9'} position={[-15, 35, 10]} intensity={night ? 0.48 : 1.44} />
    {b && <pointLight position={room === 'shop' ? [GENERATOR.x - 0.95, 3.04, GENERATOR.z + 1.72] : [b.x, y + 3.04, b.z]}
      color="#ffddaa" intensity={night ? 15 : 6} distance={20} />}
    <Ground x={5} z={0} w={153} d={160} y={-0.075} color={night ? '#595748' : '#77704f'} texture={yardTexture} walk={walk} />
    <Block at={[CHRISTIE_X, -0.059, 0]} size={[4.3, 0.035, 108]} color="#9b8b70" />
    <Block at={[5, -0.055, WOODBRIDGE_Z]} size={[66, 0.035, 3.4]} color="#9b8b70" />
    <Block at={[5, -0.057, -49]} size={[66, 0.035, 3]} color="#96866a" />
    {(active ? [active] : BUILDING_KEYS).map((id) => {
      const site = SITE[id]
      return <group key={id}>
        <Facade id={id} active={active === id} night={night} glazing={glazing} visit={() => walk(doorPoint(id, active === id))} />
        <Block at={[site.x, -0.035, site.z + site.d / 2 + 1.38]} size={[1.9, 0.063, 3.1]} color="#9d8362" />
      </group>
    })}
    {!active && <>
      {POLES.map((pole, i) => <StreetLamp key={pole.z} {...pole} night={night} power={power} castsLight={i % 2 === 1} />)}
      {WIRING.map(([from, to], i) => <CableSpan key={i} from={from} to={to} />)}
      <Block at={[6.35, -0.061, -5]} size={[2.15, 0.047, 48]} color="#96836a" />
      <Block at={[10.65, -0.058, 18]} size={[25, 0.054, 1.8]} color="#9d895a" />
      <Block at={[14.2, -0.058, -34.3]} size={[17, 0.054, 1.95]} color="#9d895a" />
    </>}
    {!active && Array.from({ length: 15 }, (_, i) => <group key={i} position={[-26 + 5.3 * (i % 13), 0, i < 13 ? -54 - (i % 4) * 1.8 : 53]}>
      <Block at={[0, 1.8, 0]} size={[0.29, 3.6, 0.28]} color="#594a36" />
      <mesh position-y={3.58} scale={[0.83, 1.42, 0.81]}><icosahedronGeometry args={[1.65, 1]} /><meshStandardMaterial color={i % 2 ? '#526044' : '#68704d'} flatShading /></mesh>
    </group>)}
    {active && b && <>
      <Ground x={b.x} z={b.z} w={b.w} d={b.d} y={-0.026} color="#785d45" walk={walk} />
      <Block at={[b.x, y + 1.51, b.z - b.d / 2]} size={[b.w, 3.04, 0.17]} color={b.wall} />
      {room === 'shop' && <MachineShopBrickwork />}
      {[-1, 1].map((side) => <Block key={side} at={[b.x + side * b.w / 2, y + 1.5, b.z]} size={[0.16, 3, b.d]} color={b.wall} />)}
      {room === 'lab' && <>
        {[-1, 1].map((side) => <Block key={side} at={[side * 2.43, 1.15, PRACTICE_WALL]} size={[2.76, 2.3, 0.2]} color="#b3a187" />)}
        <FactorySign name="Spare experiment room" at={[0, 2.5, PRACTICE_WALL + 0.13]} size={[2.2, 0.37]} color="#edc78d" />
      </>}
      {(active === 'lab' || active === 'office') && (() => {
        const s = STAIRS[active]
        const left = b.x - b.w / 2
        const right = b.x + b.w / 2
        const back = b.z - b.d / 2
        const front = b.z + b.d / 2
        return <>
          {(upper ? [
            [left, right, back, s.top], [left, right, s.bottom, front],
            [left, s.x - STAIR_HALF, s.top, s.bottom], [s.x + STAIR_HALF, right, s.top, s.bottom],
          ] : []).map(([l, r, lo, hi]) => <Ground key={l + ':' + lo} x={(l + r) / 2} z={(lo + hi) / 2} w={r - l} d={hi - lo} y={UPPER - 0.004} color="#876b50" walk={walk} />)}
          {Array.from({ length: 16 }, (_, i) => {
            const step = (s.bottom - s.top) / 16
            const h = UPPER * (i + 1) / 16
            const z = s.bottom - step * (i + 0.5)
            return <group key={i} onClick={(e) => { e.stopPropagation(); if (e.delta <= 2) walk({ x: s.x, z: upper ? s.bottom + 0.17 : s.top - 0.17, level: upper ? 0 : 1 }) }}>
              <Block at={[s.x, h / 2, z]} size={[STAIR_HALF * 2, h, step + 0.016]} color={i % 2 ? '#8b6f54' : '#806349'} />
              {[-1, 1].map((side) => <Block key={side} at={[s.x + side * STAIR_HALF, h + 0.42, z]} size={[0.06, 0.84, 0.057]} color="#735338" />)}
            </group>
          })}
        </>
      })()}
      {upper && active === 'lab' && <group position-y={UPPER}>
        <Shelves x={0} z={-14.8} books={false} />
        <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 2) onProp('batteryRack') }}>
          <FloorTable {...EXPERIMENT_BENCHES.batteryRack} />
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[EXPERIMENT_BENCHES.batteryRack.x + (i % 3 - 1) * 0.34, 1.23, EXPERIMENT_BENCHES.batteryRack.z + (i < 3 ? -0.18 : 0.18)]}>
            <cylinderGeometry args={[0.11, 0.11, 0.32, 12]} /><meshStandardMaterial color="#7c6e4e" />
          </mesh>)}
        </group>
      </group>}
      {(room === 'office' || room === 'library') && <group position-y={y} onClick={(e) => { e.stopPropagation(); focus(room) }}>
        <FloorTable {...desk} /><Shelves x={28.9} z={34.57} books={upper} />
        <FactorySign name={INSPECT_NAMES[room]} at={[28.6, 1.48, 36.5]} size={[2, 0.32]} color="#e8bd79" />
      </group>}
      {room === 'shop' && <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 2) onGenerator() }}><MenloDynamo running={demo} rackAmps={rackAmps} /></group>}
      {(room === 'carbon' || room === 'carpenter' || room === 'smith') && <group onClick={(e) => {
        e.stopPropagation()
        if (e.delta <= 2) {
          if (room === 'carbon') onProp('soot')
          else focus(room)
        }
      }}><Tools room={room} sootSample={sootSample} /></group>}
    </>}
    {children}
    {room === 'trials' && <group onClick={(e) => { e.stopPropagation(); focus('trials') }}>
      <FloorTable {...EXPERIMENT_BENCHES.trialTable} />
      <FactorySign name="Filament Trials" at={[-0.55, 0.82, -1.54]} size={[1.56, 0.26]} color="#e8bd79" />
    </group>}
  </>
}
