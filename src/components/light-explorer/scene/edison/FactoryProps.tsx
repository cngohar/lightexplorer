'use client'

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, CatmullRomCurve3, Group, LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, PointLight, SRGBColorSpace, TubeGeometry, Vector2, Vector3 } from 'three'
import { makePlankGrainTexture, makeRadialGlowTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { motionPref } from '@/lib/motion-preference'
import { Block } from '../WorkshopAvatar'
import { SLOTS, type Effect, type Portable, type PrototypeEffect, type SlotId, type StationId } from './factory-work'

const GLASS = new LatheGeometry([
  [0, 0], [0.1, 0], [0.105, 0.09], [0.13, 0.2], [0.24, 0.32], [0.345, 0.46],
  [0.37, 0.58], [0.35, 0.7], [0.29, 0.79], [0.18, 0.86], [0.035, 0.91], [0, 0.92],
].map(([r, y]) => new Vector2(r, y)), 28)

function curve(points: [number, number, number][], thickness: number) {
  return new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 24, thickness, 6, false)
}

const HORSESHOE = curve([[-0.126, 0, 0], [-0.145, 0.12, 0], [-0.094, 0.23, 0], [0, 0.26, 0], [0.094, 0.23, 0], [0.145, 0.12, 0], [0.126, 0, 0]], 0.014)
const SPIRAL = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 97 }, (_, i) => {
  const t = i / 96
  return new Vector3(0.3 * t - 0.15, Math.cos(t * Math.PI * 12) * 0.041, Math.sin(t * Math.PI * 12) * 0.041)
})), 96, 0.009, 6, false)
const STRAIGHT_THREAD = curve([[-0.126, 0, 0], [0, 0.006, 0], [0.126, 0, 0]], 0.008)
const COPPER_LEAD = curve([
  [-0.16, 0, 0.035], [-0.21, 0, 0.05], [-0.245, 0, 0.009], [-0.22, 0, -0.036], [-0.168, 0, -0.032],
  [-0.09, 0, 0.035], [0.09, 0, 0.035], [0.168, 0, -0.032], [0.22, 0, -0.036], [0.245, 0, 0.009], [0.21, 0, 0.05], [0.16, 0, 0.035],
], 0.012)
const PUMP_LINE = curve([
  [3.77, 2.22, 1.27], [3.77, 2.39, 1.27], [3.96, 2.41, 1.47], [4.28, 2.26, 1.82], [4.37, 2.01, 2.05],
], 0.032)
export const SWITCH_CONTACT = 0.43

function Globe({ sealed, soot = false }: { sealed: boolean; soot?: boolean }) {
  return (
    <>
      <mesh geometry={GLASS} renderOrder={2}>
        <meshPhysicalMaterial color={soot ? '#756659' : '#d1f1ea'} roughness={0.17} metalness={0.12} transparent opacity={soot ? 0.66 : 0.36} depthWrite={false} />
      </mesh>
      <mesh position={[0, sealed ? 0.929 : 1.003, 0]}>
        <cylinderGeometry args={[0.023, 0.03, sealed ? 0.035 : 0.17, 10]} />
        <meshStandardMaterial color="#c7e7db" transparent opacity={0.65} />
      </mesh>
    </>
  )
}

function Stem({ thin = false }: { thin?: boolean }) {
  return (
    <>
      <mesh position={[0, 0.127, 0]}>
        <cylinderGeometry args={[thin ? 0.037 : 0.052, 0.102, 0.254, 14]} />
        <meshStandardMaterial color="#c7e9e2" transparent opacity={thin ? 0.36 : 0.58} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.095, 0.237, 0]} rotation-z={side * -0.122}>
          <Block at={[0, 0, 0]} size={[0.023, 0.476, 0.023]} color="#b8bbbd" />
        </group>
      ))}
    </>
  )
}

function Horseshoe({ paper = false }: { paper?: boolean }) {
  return (
    <mesh geometry={HORSESHOE}>
      <meshStandardMaterial color={paper ? '#dfbd82' : '#241f1a'} />
    </mesh>
  )
}

function TestFilament({ lit, ramp }: { lit: boolean; ramp?: RefObject<number> }) {
  const filament = useRef<MeshStandardMaterial>(null)
  const light = useRef<PointLight>(null)
  const halo = useRef<Group>(null)
  const glow = useMemo(() => makeRadialGlowTexture(), [])
  useFrame(() => {
    if (!ramp || !filament.current || !light.current || !halo.current) return
    const brightness = MathUtils.smoothstep(ramp.current, SWITCH_CONTACT, 0.9)
    filament.current.emissiveIntensity = brightness * 3.1
    light.current.intensity = brightness * 10
    halo.current.scale.setScalar(brightness)
  })
  return (
    <>
      <mesh geometry={HORSESHOE}>
        <meshStandardMaterial ref={filament} color="#32251d" emissive="#ffb34d" emissiveIntensity={lit && !ramp ? 3.1 : 0} />
      </mesh>
      {lit && (
        <>
          <pointLight ref={light} name="Test lamp light" position-y={0.17} color="#ffc379" intensity={ramp ? 0 : 10} distance={4.5} />
          <group ref={halo} position-y={0.17} scale={ramp ? 0 : 1}>
            <sprite scale={0.69}>
              <spriteMaterial map={glow} transparent opacity={0.37} depthWrite={false} />
            </sprite>
          </group>
        </>
      )}
    </>
  )
}

function PrototypeBurner({ effect, sealed, lit, placed, ramp, oxideColor }: {
  effect?: PrototypeEffect; sealed: boolean; lit: boolean; placed: boolean; ramp?: RefObject<number>; oxideColor?: string
}) {
  const wire = useRef<Mesh>(null)
  const material = useRef<MeshStandardMaterial>(null)
  const arm = useRef<Group>(null)
  const flakes = useRef<Group>(null)
  const arc = useRef<PointLight>(null)
  const melts = effect === 'melt' || effect === 'shunt-melt'
  const failure = melts || effect === 'regulator' || effect === 'chatter' || effect === 'flake'
  const carbon = effect === 'steady' || effect === 'soot' || effect === 'cotton' || effect === 'carbon'
  useFrame(() => {
    if (!wire.current || !material.current) return
    const t = ramp?.current ?? (lit ? 1 : 0)
    const heating = MathUtils.smoothstep(t, SWITCH_CONTACT, 0.69)
    const failed = failure ? MathUtils.smoothstep(t, effect === 'chatter' ? 0.55 : 0.75, 1) : 0
    const chatter = !motionPref.reduced && (effect === 'regulator' || effect === 'chatter') ? Math.sin(t * (effect === 'chatter' ? 120 : 34)) * heating * (1 - failed) : 0
    const intensity = effect === 'chatter' ? 1.2 + chatter : (effect === 'flake' ? 5 : 3) + chatter * 2.5
    material.current.emissiveIntensity = effect === 'soot' || effect === 'cotton' ? 0 : heating * intensity * (1 - failed)
    if (melts) {
      wire.current.position.y = -failed * 0.15
      wire.current.scale.x = 1 - failed * 0.27
      wire.current.rotation.z = -failed * 0.54
    }
    if (arm.current) arm.current.rotation.z = chatter * 0.35
    if (flakes.current) {
      flakes.current.visible = failed > 0.05
      flakes.current.position.y = -failed * 0.14
    }
    if (arc.current) arc.current.intensity = effect === 'flake' ? 6 * Math.sin(Math.PI * failed) : 0
  })
  return <>
    <Stem />
    <group position-y={0.48}>
      {effect !== 'cotton' && [-0.125, 0.125].map((x) => <group key={x} position-x={x}><Clamp /></group>)}
      <mesh ref={wire} geometry={effect === 'cotton' || effect === 'carbon' ? STRAIGHT_THREAD : SPIRAL} position-y={effect === 'soot' ? -0.042 : 0}
        rotation-z={effect === 'soot' ? 0.34 : 0} scale-x={effect === 'soot' ? 0.82 : 1}>
        <meshStandardMaterial ref={material} color={carbon ? '#433229' : effect === 'flake' ? oxideColor ?? '#deceb2' : '#b8b9ba'}
          emissive={effect === 'flake' ? '#fff4db' : '#ff9d47'} emissiveIntensity={0} metalness={carbon ? 0.04 : 0.62} />
      </mesh>
      {(effect === 'regulator' || effect === 'chatter' || effect === 'shunt-melt' || effect === 'flake') && <group ref={arm} position={[0.18, -0.16, 0.12]}>
        <Block at={[-0.13, 0.015, 0]} size={[0.28, 0.024, 0.043]} color="#a77b45" />
        <Block at={[0, 0, 0]} size={[0.056, 0.062, 0.061]} color="#483c31" />
      </group>}
      {effect === 'flake' && <>
        <pointLight ref={arc} position={[0.12, 0, 0]} color="#c9defc" intensity={0} distance={1.3} />
        <group ref={flakes} visible={false}>{[-0.09, -0.035, 0.047, 0.12].map((x, i) =>
          <Block key={x} at={[x, -0.02 - i * 0.018, 0.055]} size={[0.027, 0.011, 0.021]} color={oxideColor ?? '#e5d5b9'} />)}</group>
      </>}
    </group>
    {effect !== 'melt' && (placed || sealed) && <Globe sealed={sealed} soot={effect === 'soot'} />}
  </>
}

function Clamp() {
  return (
    <>
      <Block at={[0, 0.012, 0]} size={[0.09, 0.055, 0.085]} color="#babec1" />
      <Block at={[0, 0.048, 0]} size={[0.052, 0.026, 0.055]} color="#e2ded4" />
    </>
  )
}

function Tongs({ motion }: { motion?: RefObject<number> }) {
  const jaws = useRef<(Group | null)[]>([])
  useFrame(() => {
    if (!motion) return
    const t = motion.current
    const pinch = MathUtils.smoothstep(t, 0.12, 0.48) * (1 - MathUtils.smoothstep(t, 0.68, 0.97))
    jaws.current.forEach((jaw, i) => { if (jaw) jaw.rotation.y = (i ? 1 : -1) * (0.17 + pinch * 0.37) })
  })
  return <group name="Glassworking tongs" rotation-y={0.18}>
    {[-1, 1].map((side, i) => <group key={side} ref={(jaw) => { jaws.current[i] = jaw }} position-x={side * 0.077} rotation-y={side * 0.17}>
      <Block at={[0, 0.034, 0]} size={[0.026, 0.03, 0.42]} color="#67625a" />
      <Block at={[-side * 0.026, 0.05, -0.21]} size={[0.07, 0.047, 0.072]} color="#494642" />
    </group>)}
    <Block at={[0, 0.047, 0.064]} size={[0.15, 0.043, 0.037]} color="#a99476" />
  </group>
}

export function FactoryPiece({ part, slot, sealed, lit, ramp, bound = false, toolMotion, prototypeEffect, oxideColor, thinGlass, gatherOnly = false }: {
  part: Portable; slot?: SlotId; sealed: boolean; lit: boolean; ramp?: RefObject<number>; bound?: boolean; toolMotion?: RefObject<number>;
  prototypeEffect?: PrototypeEffect; oxideColor?: string; thinGlass?: boolean; gatherOnly?: boolean
}) {
  switch (part) {
    case 'tongs': return <Tongs motion={toolMotion} />
    case 'cottonThread':
    case 'carbonizedThread':
    case 'straightCarbon':
      return <group position-y={slot === 'assemblyFilament' ? 0 : 0.059}>
        <mesh geometry={STRAIGHT_THREAD}><meshStandardMaterial color={part === 'cottonThread' ? '#ded4be' : '#3a2920'} /></mesh>
        {part !== 'cottonThread' && [-0.125, 0.125].map((x) => <Block key={x} at={[x, 0, 0.11]} size={[0.015, 0.015, 0.23]} color="#c2c4c4" />)}
      </group>
    case 'platinumSpiral':
    case 'platinumIridium':
    case 'tarLampblack':
      return <mesh position-y={0.059} geometry={SPIRAL}>
        <meshStandardMaterial color={part === 'tarLampblack' ? '#3a2920' : '#c2c4c4'} />
      </mesh>
    case 'platinumWire':
    case 'platinumIridiumWire':
      return <Block at={[0, 0.01, 0]} size={[0.4, 0.018, 0.018]} color={part === 'platinumWire' ? '#d3d1c9' : '#b9c3cb'} />
    case 'copperWire':
      return <group rotation-x={-Math.PI / 2} position-y={0.04}>
        {[0.08, 0.102, 0.124, 0.146].map((radius) => <mesh key={radius}>
          <torusGeometry args={[radius, 0.009, 6, 24]} />
          <meshStandardMaterial color="#ba6d43" metalness={0.52} roughness={0.4} />
        </mesh>)}
      </group>
    case 'shuntParts':
      return <><Block at={[-0.055, 0.02, -0.065]} size={[0.2, 0.035, 0.058]} color="#a77b45" />
        <Block at={[-0.05, 0.015, 0.08]} size={[0.23, 0.016, 0.016]} color="#d3d1c9" />
        <Block at={[0.13, 0.029, -0.022]} size={[0.056, 0.058, 0.068]} color="#777067" /></>
    case 'cottonSpool':
      return <group rotation-x={Math.PI / 2} position-y={0.07}>
        <mesh><cylinderGeometry args={[0.061, 0.061, 0.16, 14]} /><meshStandardMaterial color="#e0d0ad" /></mesh>
        {[-0.083, 0.083].map((y) => <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.07, 0.07, 0.015, 14]} /><meshStandardMaterial color="#765438" />
        </mesh>)}
      </group>
    case 'carbonStock':
      return <><Block at={[0, 0.035, 0]} size={[0.16, 0.06, 0.09]} color="#332a23" />
        {[-0.105, 0.105].map((x) => <Block key={x} at={[x, 0.014, 0]} size={[0.014, 0.014, 0.22]} color="#c2c4c4" />)}</>
    case 'tarLampblackStock':
      return <mesh position-y={0.035}><cylinderGeometry args={[0.095, 0.077, 0.062, 14]} /><meshStandardMaterial color="#3b3025" /></mesh>
    case 'regulator':
      return <><Block at={[0, 0.021, 0]} size={[0.23, 0.042, 0.073]} color="#a77b45" />
        <Block at={[0.086, 0.053, 0]} size={[0.06, 0.052, 0.08]} color="#55473b" /></>
    case 'oxidePaste':
      return <mesh position-y={0.055}><cylinderGeometry args={[0.078, 0.062, 0.091, 10]} /><meshStandardMaterial color={oxideColor ?? '#ded0b4'} /></mesh>
    case 'oxideStock':
      return <Block at={[0, 0.03, 0]} size={[0.19, 0.058, 0.115]} color={oxideColor ?? '#ded0b4'} />
    case 'prototype':
      return <PrototypeBurner effect={prototypeEffect} sealed={sealed} lit={lit && (slot === 'testHolder' || slot === 'carbonOven')} ramp={ramp} oxideColor={oxideColor}
        placed={slot === 'pumpCradle' || slot === 'testHolder' || slot === 'carbonOven'} />
    case 'platinumA':
    case 'platinumB':
      return <Block at={[0, 0.03, 0]} size={[0.052, 0.047, 0.245]} color="#d4d4c9" />
    case 'tube':
      return (
        <mesh position={[0, 0.048, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.052, 0.052, 0.33, 12, 1, true]} />
          <meshStandardMaterial color="#b9ebde" transparent opacity={0.57} side={2} />
        </mesh>
      )
    case 'paper':
      return <Block at={[0, 0.015, 0]} size={[0.28, 0.025, 0.255]} color="#efd1a0" />
    case 'paperLoop':
    case 'carbon':
      return (
        <group rotation-x={slot === 'assemblyFilament' ? 0 : -Math.PI / 2} position-y={slot === 'assemblyFilament' ? 0 : 0.028}>
          <Horseshoe paper={part === 'paperLoop'} />
        </group>
      )
    case 'gather':
      return (
        <>
          {!gatherOnly && <Block at={[0, 0.07, -0.16]} size={[0.043, 0.043, 0.49]} color="#776f61" />}
          <mesh position={[0, 0.075, 0.102]}>
            <sphereGeometry args={[0.087, 12, 8]} />
            <meshStandardMaterial color="#ffb25b" emissive="#ff8a2a" emissiveIntensity={1.25} />
          </mesh>
        </>
      )
    case 'globe': return <Globe sealed={false} />
    case 'stem': return <Stem thin={thinGlass} />
    case 'clampA':
    case 'clampB': return <Clamp />
    case 'copperA':
    case 'copperB':
      return (
        <mesh position-y={0.035} geometry={COPPER_LEAD}>
          <meshStandardMaterial color="#ca7843" metalness={0.48} roughness={0.36} />
        </mesh>
      )
    case 'plateA':
    case 'plateB':
      return <Block at={[0, 0.017, 0]} size={slot?.startsWith('testPlate') ? [0.037, 0.18, 0.16] : [0.134, 0.026, 0.22]} color="#bd7548" />
    case 'cord':
      return (
        <mesh position-y={0.024} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[0.117, 0.015, 6, 20]} />
          <meshStandardMaterial color="#d8bb8d" />
        </mesh>
      )
    case 'lamp':
      return (
        <>
          <Stem thin={thinGlass} />
          <group position={[0, 0.48, 0]}>
            <group position-x={-0.125}><Clamp /></group>
            <group position-x={0.125}><Clamp /></group>
            <TestFilament lit={lit} ramp={ramp} />
          </group>
          <Globe sealed={sealed} />
          {bound && <>
            {[-1, 1].map((side) => <Block key={side} at={[side * 0.108, 0.073, 0]} size={[0.027, 0.148, 0.15]} color="#bc8054" />)}
            <mesh position-y={0.097} rotation-x={-Math.PI / 2}>
              <torusGeometry args={[0.122, 0.011, 6, 20]} />
              <meshStandardMaterial color="#d6bc8c" />
            </mesh>
          </>}
        </>
      )
  }
}

export function FactorySign({ name, color, at, size, tilt = 0 }: {
  name: string; color: string; at: [number, number, number]; size: [number, number]; tilt?: number
}) {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#29231b'
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = color
    ctx.lineWidth = 4
    ctx.strokeRect(9, 9, 494, 110)
    ctx.fillStyle = '#fff1d1'
    ctx.font = 'bold 41px Georgia'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(name, 256, 66, 456)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    return tex
  }, [color, name])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh position={at} rotation-x={tilt}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} />
    </mesh>
  )
}

function Furnace() {
  return (
    <group position={[0.43, 1.04, -0.29]}>
      <Block at={[0.16, 0.24, 0]} size={[0.46, 0.48, 0.69]} color="#5c4135" />
      {[0, 1, 2, 3].map((row) => (
        <group key={row} position={[-0.085, 0.066 + row * 0.113, 0]}>
          {[-0.25, 0, 0.25].map((z, i) => <Block key={z} at={[0, 0, z]} size={[0.08, 0.094, 0.228]} color={['#794839', '#8c5140', '#6b483e'][(row + i) % 3]} />)}
        </group>
      ))}
      <Block at={[-0.133, 0.211, 0]} size={[0.03, 0.235, 0.39]} color="#312924" />
      <mesh position={[-0.156, 0.217, 0]} scale={[0.055, 0.089, 0.153]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#e78940" emissive="#ed6d26" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.18, 0.63, 0.08]}>
        <cylinderGeometry args={[0.092, 0.115, 0.36, 10]} />
        <meshStandardMaterial color="#48413a" roughness={0.89} />
      </mesh>
    </group>
  )
}

function CarbonBox({ active, fraction }: { active: boolean; fraction: RefObject<number> }) {
  const lid = useRef<Group>(null)
  useFrame(() => {
    if (!lid.current) return
    const t = fraction.current
    const closed = active ? MathUtils.smoothstep(t, 0.08, 0.28) * (1 - MathUtils.smoothstep(t, 0.72, 0.94)) : 0
    lid.current.rotation.x = -1.27 * (1 - closed)
  })
  return (
    <group position={[-0.03, 1.04, 0.5]}>
      <Block at={[0, 0.071, 0]} size={[0.64, 0.135, 0.58]} color="#423a31" />
      <Block at={[0, 0.144, 0]} size={[0.54, 0.033, 0.46]} color="#655544" />
      <group ref={lid} name="Carbon box lid" position={[0, 0.18, -0.275]} rotation-x={-1.27}>
        <Block at={[0, 0.032, 0.275]} size={[0.62, 0.083, 0.55]} color="#514b43" />
        <Block at={[0.059, 0.102, 0.43]} size={[0.242, 0.068, 0.076]} color="#9a764f" />
      </group>
    </group>
  )
}

function KnifeLever({ lit, active, fraction }: { lit: boolean; active: boolean; fraction: RefObject<number> }) {
  const blade = useRef<Group>(null)
  useFrame(() => {
    if (blade.current) blade.current.rotation.z = lit ? 0 : 0.64 * (1 - (active ? MathUtils.smoothstep(fraction.current, 0.19, SWITCH_CONTACT) : 0))
  })
  return (
    <group position={[-0.39, 1.14, 0.49]}>
      <Block at={[0.12, -0.026, 0]} size={[0.43, 0.095, 0.28]} color="#3e3229" />
      {[0, 0.257].map((x) => <Block key={x} at={[x, 0.028, 0]} size={[0.061, 0.08, 0.129]} color="#a98046" />)}
      <group ref={blade} name="Test switch blade" position-y={0.061} rotation-z={lit ? 0 : 0.64}>
        <Block at={[0.133, 0.021, 0]} size={[0.30, 0.039, 0.06]} color="#caa453" />
        <Block at={[0.299, 0.027, 0]} size={[0.097, 0.084, 0.092]} color="#472f23" />
      </group>
    </group>
  )
}

function ShopVise({ active, fraction }: { active: boolean; fraction: RefObject<number> }) {
  const jaw = useRef<Group>(null)
  const handle = useRef<Group>(null)
  useFrame(() => {
    if (!jaw.current || !handle.current) return
    const turn = active ? MathUtils.smoothstep(fraction.current, 0.15, 0.78) : 0
    jaw.current.position.x = 0.16 - turn * 0.17
    handle.current.rotation.x = turn * 4.8
  })
  return <group position={[-0.41, 1.13, 0.97]}>
    <Block at={[0, 0, 0]} size={[0.42, 0.17, 0.3]} color="#443c35" />
    <Block at={[-0.15, 0.078, 0]} size={[0.087, 0.17, 0.29]} color="#726c63" />
    <group ref={jaw} position-x={0.16}>
      <Block at={[0, 0.078, 0]} size={[0.087, 0.17, 0.29]} color="#79736a" />
      <group ref={handle} position={[0.08, 0.015, 0]}>
        <Block at={[0, 0, 0]} size={[0.08, 0.205, 0.031]} color="#a68b67" />
      </group>
    </group>
  </group>
}

function BenchTools({ station, lit, effect, fraction }: { station: StationId; lit: boolean; effect?: Effect; fraction: RefObject<number> }) {
  switch (station) {
    case 'stores':
      return <>{[-0.27, 0.32].map((x) => (
        <group key={x} position-x={x}>
          <Block at={[0, 1.035, 0]} size={[0.51, 0.019, 2.03]} color="#513929" />
          {[-0.252, 0.252].map((edge) => <Block key={edge} at={[edge, 1.068, 0]} size={[0.033, 0.075, 2.03]} color="#99734d" />)}
          {[-1.01, 1.01].map((edge) => <Block key={edge} at={[0, 1.068, edge]} size={[0.52, 0.075, 0.039]} color="#a57a51" />)}
        </group>
      ))}
        <ShopVise active={effect === 'fit'} fraction={fraction} />
      </>
    case 'stem':
      return <>
        <Block at={[0.03, 1.066, -0.18]} size={[0.93, 0.08, 0.92]} color="#5c5347" />
        {[-0.45, 0.39].map((x) => <Block key={x} at={[x, 1.138, -0.18]} size={[0.074, 0.07, 0.86]} color="#8d8679" />)}
        <mesh position={[-0.37, 1.133, 0.65]}>
          <cylinderGeometry args={[0.135, 0.169, 0.19, 12]} />
          <meshStandardMaterial color="#987648" metalness={0.63} roughness={0.48} />
        </mesh>
        <Block at={[-0.37, 1.31, 0.65]} size={[0.066, 0.19, 0.063]} color="#504739" />
      </>
    case 'filament':
      return <>
        <Block at={[0.17, 1.055, -0.43]} size={[0.52, 0.063, 0.55]} color="#664b36" />
        <CarbonBox active={effect === 'bake'} fraction={fraction} />
      </>
    case 'glass':
      return <>
        <Block at={[0.25, 1.085, 0.06]} size={[0.63, 0.095, 0.6]} color="#50453f" />
        <Furnace />
      </>
    case 'assembly':
      return <>
        <Block at={[-0.16, 1.081, -0.12]} size={[0.71, 0.105, 0.74]} color="#60442b" />
        <group position={[0.37, 1.061, 0.59]} rotation-y={0.15}>
          <Block at={[0, 0, 0]} size={[0.43, 0.045, 0.48]} color="#544237" />
          <Block at={[0, 0.025, 0]} size={[0.39, 0.011, 0.445]} color="#ceb78d" />
          <Block at={[0, 0.035, 0]} size={[0.016, 0.013, 0.43]} color="#a58a62" />
          {[-0.11, 0.01, 0.1].map((z) => <Block key={z} at={[0.102, 0.034, z]} size={[0.118, 0.006, 0.007]} color="#8d795c" />)}
        </group>
      </>
    case 'vacuum':
      return <>
        <Block at={[-0.28, 1.081, -0.33]} size={[0.56, 0.11, 0.63]} color="#634b3a" />
        <Block at={[0.33, 1.08, 0.45]} size={[0.53, 0.11, 0.61]} color="#4a4033" />
        <Block at={[0.58, 1.58, 0.45]} size={[0.09, 1.04, 0.09]} color="#74553e" />
        {[0.32, 0.51].map((x) => <mesh key={x} position={[x, 1.57, 0.45]}>
          <cylinderGeometry args={[0.054, 0.063, 0.94, 12]} />
          <meshStandardMaterial color="#bbded5" roughness={0.22} transparent opacity={0.48} depthWrite={false} />
        </mesh>)}
        <mesh position={[0.32, 2.04, 0.45]}>
          <sphereGeometry args={[0.121, 14, 10]} />
          <meshStandardMaterial color="#c4e7e2" transparent opacity={0.6} />
        </mesh>
        <mesh position={[0.32, 1.185, 0.45]}>
          <cylinderGeometry args={[0.148, 0.119, 0.17, 12]} />
          <meshStandardMaterial color="#a5b8b6" transparent opacity={0.68} />
        </mesh>
        {[1.44, 1.84].map((y) => <Block key={y} at={[0.46, y, 0.486]} size={[0.34, 0.062, 0.047]} color="#8f7853" />)}
      </>
    case 'test':
      return <>
        <Block at={[-0.27, 1.095, -0.02]} size={[0.51, 0.14, 0.46]} color="#513629" />
        <Block at={[-0.34, 1.067, -0.76]} size={[0.5, 0.091, 0.32]} color="#654c34" />
        {[0.38, 0.73].map((z) => (
          <group key={z} position={[0.42, 1.04, z]}>
            <mesh position-y={0.163}>
              <cylinderGeometry args={[0.14, 0.134, 0.325, 12]} />
              <meshStandardMaterial color="#8b7554" roughness={0.88} />
            </mesh>
            <Block at={[0, 0.329, 0]} size={[0.25, 0.036, 0.235]} color="#3d342a" />
            {[-0.069, 0.069].map((x) => <Block key={x} at={[x, 0.37, 0]} size={[0.053, 0.062, 0.059]} color="#b67e48" />)}
          </group>
        ))}
        <KnifeLever lit={lit} active={effect === 'light'} fraction={fraction} />
      </>
  }
}

export function FactoryBench({ station, layout, lit, effect, fraction, onVisit, apparatus }: {
  station: StationId; layout: { x: number; z: number; color: string; name: string }; lit: boolean; effect?: Effect; fraction: RefObject<number>; onVisit: () => void; apparatus?: ReactNode
}) {
  const { x, z, color, name } = layout
  const grain = useMemo(() => makePlankGrainTexture(), [])
  const shadow = useMemo(() => makeSoftDiscTexture(), [])
  return (
    <group position={[x, 0, z]} onClick={(event) => { event.stopPropagation(); onVisit() }}>
      <mesh position-y={0.006} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[2.82, 3.1]} />
        <meshBasicMaterial map={shadow} color="#261a13" transparent opacity={0.66} depthWrite={false} />
      </mesh>
      <Block at={[0, 0.899, 0]} size={[1.61, 0.105, 2.28]} color="#684d36" />
      {[-0.555, 0, 0.555].map((x, index) => <mesh key={x} position={[x, 0.997, 0]}>
        <boxGeometry args={[0.551, 0.084, 2.31]} />
        <meshStandardMaterial map={grain} color={['#98714d', '#997856', '#8d6947'][index]} roughness={0.8} />
      </mesh>)}
      <Block at={[0, 0.603, 0]} size={[1.42, 0.095, 2.04]} color="#6c4d36" />
      {[-0.68, 0.68].map((legX) => [-0.96, 0.96].map((legZ) => (
        <group key={`${legX}:${legZ}`} position={[legX, 0, legZ]}>
          <Block at={[0, 0.465, 0]} size={[0.135, 0.93, 0.135]} color="#604532" />
          <Block at={[0, 0.185, 0]} size={[0.157, 0.06, 0.157]} color="#644833" />
        </group>
      )))}
      <Block at={[0, 0.225, 0]} size={[0.16, 0.09, 1.99]} color="#674935" />
      <Block at={[0, 1.04, 1.145]} size={[1.51, 0.051, 0.07]} color={color} />
      <FactorySign name={name} color={color} at={[0, 0.824, 1.186]} size={[1.52, 0.38]} tilt={-0.28} />
      {apparatus ?? <BenchTools station={station} lit={lit} effect={effect} fraction={fraction} />}
    </group>
  )
}

export function FactoryProcess({ effect, slot, fraction, reducedMotion }: {
  effect: Effect; slot: SlotId; fraction: RefObject<number>; reducedMotion: boolean
}) {
  const tool = useRef<Group>(null)
  const charge = useRef<Group>(null)
  const glass = useRef<Group>(null)
  const pipe = useRef<Mesh>(null)
  const heat = useRef<PointLight>(null)
  const drops = useRef<(Group | null)[]>([])

  useFrame(() => {
    const t = reducedMotion ? 0.94 : fraction.current
    if (effect === 'blow' && tool.current && charge.current && glass.current && pipe.current) {
      const forming = MathUtils.smoothstep(t, 0.14, 0.7)
      const cooling = MathUtils.smoothstep(t, 0.71, 0.97)
      tool.current.rotation.set(0, t * Math.PI * 5, -Math.PI * 0.48 * (1 - cooling), 'ZYX')
      tool.current.position.y = 0.09 * (1 - cooling)
      charge.current.scale.setScalar((0.8 + forming * 1.6) * (1 - cooling))
      glass.current.scale.setScalar(MathUtils.lerp(0.18, 1, forming))
      pipe.current.visible = cooling < 0.15
    } else if (effect === 'pump') {
      for (const [i, drop] of drops.current.entries()) {
        if (!drop) continue
        drop.visible = t > 0.12 && t < 0.95 && !reducedMotion
        drop.position.y = -0.85 * ((t * 2.9 + i / 3) % 1)
      }
    } else if (effect === 'solder' && tool.current) {
      tool.current.position.x = MathUtils.lerp(-0.16, 0.16, MathUtils.smoothstep(t, 0.25, 0.73))
      tool.current.position.y = 0.08 + Math.abs(Math.sin(t * Math.PI * 2)) * 0.047
    } else if (effect === 'fit' && tool.current) {
      tool.current.rotation.y = -0.35 + MathUtils.smoothstep(t, 0.2, 0.78) * 0.73
      tool.current.position.x = 0.1 * (1 - MathUtils.smoothstep(t, 0.2, 0.78))
    } else if (effect === 'cut' && tool.current) {
      const stroke = MathUtils.smoothstep(t, 0.11, 0.83) * Math.PI
      tool.current.position.set(Math.cos(stroke) * 0.122, 0.03 + Math.abs(Math.sin(t * 21)) * 0.043, -Math.sin(stroke) * 0.184)
      tool.current.rotation.set(0.23, -stroke, 0.21)
    } else if (tool.current) {
      const hot = MathUtils.smoothstep(t, 0.15, 0.34) * (1 - MathUtils.smoothstep(t, 0.74, 0.96))
      tool.current.scale.setScalar(0.76 + hot * 0.29)
      tool.current.position.z = effect === 'bake' ? 0 : Math.sin(t * 8) * 0.08
      if (heat.current) heat.current.intensity = hot * (effect === 'bake' ? 2.5 : 4.7)
    }
  })

  const [x, y, z] = SLOTS[slot].point
  switch (effect) {
    case 'blow':
      return (
        <group name="Glass shaping" position={[x, y, z]}>
          <group ref={tool} rotation-z={-Math.PI * 0.48}>
            <group ref={glass} scale={0.18}>{slot === 'stemJig' ? <Stem thin /> : <Globe sealed={false} />}</group>
            <group ref={charge} position={[0.026, 0.16, 0]}>
              <mesh>
                <sphereGeometry args={[0.105, 12, 10]} />
                <meshStandardMaterial color="#f0a850" emissive="#f17327" emissiveIntensity={1.25} />
              </mesh>
            </group>
            <mesh ref={pipe} position-y={-0.54}>
              <cylinderGeometry args={[0.022, 0.019, 1.17, 8]} />
              <meshStandardMaterial color="#665b4f" roughness={0.58} metalness={0.3} />
            </mesh>
          </group>
        </group>
      )
    case 'pump':
      return (
        <group name="Falling pump droplets" position={[4.37, 2.057, 2.05]}>
          {[0, 1, 2].map((i) => <group key={i} ref={(group) => { drops.current[i] = group }} visible={false}>
            <mesh scale={[1, 1.43, 1]}>
              <sphereGeometry args={[0.037, 10, 8]} />
              <meshStandardMaterial color="#d1dae0" metalness={0.54} roughness={0.24} />
            </mesh>
          </group>)}
        </group>
      )
    case 'cut':
      return (
        <group name="Horseshoe cutting pass" position={[x, y, z]}>
          <group ref={tool}>
            <Block at={[0.061, 0.015, 0]} size={[0.147, 0.025, 0.049]} color="#acb0aa" />
            <Block at={[0.191, 0.034, 0]} size={[0.142, 0.057, 0.066]} color="#765138" />
          </group>
        </group>
      )
    case 'light':
      return null
    case 'fit':
      return slot === 'shopVise' ? <group name="Trial tool contact" position={[x, y + 0.046, z]}>
        <group ref={tool}><Block at={[0, 0, 0]} size={[0.24, 0.045, 0.045]} color="#b3a188" /></group>
      </group> : null
    case 'solder':
      return <group name="Contact soldering iron" position={[x, y + 0.04, z + 0.02]}>
        <group ref={tool} rotation-z={-0.68}>
          <Block at={[-0.19, 0, 0]} size={[0.24, 0.044, 0.041]} color="#6b5439" />
          <Block at={[-0.032, 0, 0]} size={[0.13, 0.036, 0.03]} color="#78695b" />
          <Block at={[0.045, -0.007, 0]} size={[0.077, 0.042, 0.042]} color="#b77a4b" />
        </group>
      </group>
    case 'bake':
      return (
        <group name="Carbon box heat" ref={tool} position={[x, y + 0.085, z + 0.24]}>
          <pointLight ref={heat} color="#ff8437" intensity={0} distance={1.13} />
        </group>
      )
    default:
      return (
        <group name="Glassworking flame" position={[x, y + (effect === 'seal' ? 1.02 : 0.22), z]}>
          <group ref={tool} position-x={-0.12} rotation-z={-0.96}>
            <mesh position-y={-0.13}>
              <cylinderGeometry args={[0.025, 0.035, 0.15, 10]} />
              <meshStandardMaterial color="#796950" roughness={0.52} metalness={0.57} />
            </mesh>
            <mesh position-y={0.027} scale={[1, 0.84, 1]}>
              <coneGeometry args={[0.071, 0.26, 12]} />
              <meshBasicMaterial color="#ee9950" transparent opacity={0.74} depthWrite={false} />
            </mesh>
            <mesh position-y={-0.028}>
              <coneGeometry args={[0.043, 0.14, 10]} />
              <meshBasicMaterial color="#fff1be" />
            </mesh>
            <pointLight ref={heat} color="#ff9b39" intensity={0} distance={1.7} />
          </group>
        </group>
      )
  }
}

export function PumpLine() {
  return <mesh geometry={PUMP_LINE}><meshStandardMaterial color="#c6e4de" transparent opacity={0.56} /></mesh>
}
