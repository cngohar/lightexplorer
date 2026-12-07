'use client'

import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Group, MathUtils, TubeGeometry, Vector3, type Mesh, type MeshBasicMaterial, type MeshStandardMaterial, type PointLight } from 'three'
import { motionPref } from '@/lib/motion-preference'
import { useQualityAtLeast, useQualityRank } from '@/lib/explorer-quality'
import { makeBrushedMetalTexture, makePhosphorGrainTexture } from '@/lib/scene-textures'

const BODY = 1.8
const RADIUS = 0.054
const COIL = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 61 }, (_, i) => {
  const t = i / 60
  return new Vector3(-0.024 + 0.048 * t, Math.cos(t * Math.PI * 12) * 0.01, Math.sin(t * Math.PI * 12) * 0.01)
})), 60, 0.0024, 5)

export function EndCap({ side, position }: { side: number; position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[RADIUS + 0.004, RADIUS + 0.004, 0.093, 24]} />
        <meshStandardMaterial color="#b1b7ae" metalness={0.62} roughness={0.35} />
      </mesh>
      <mesh position-x={side * 0.047} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.044, 0.044, 0.009, 20]} />
        <meshStandardMaterial color="#4b473e" />
      </mesh>
      {[-0.018, 0.018].map((y) => (
        <mesh key={y} position={[side * 0.065, y, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.006, 0.006, 0.035, 8]} />
          <meshStandardMaterial color="#c1a875" metalness={0.52} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

export function Cathode({ side = 1, mounted = false, heating = false }: { side?: number; mounted?: boolean; heating?: boolean }) {
  return (
    <group rotation-z={Math.PI / 2} scale={side}>
      <mesh geometry={COIL}>
        <meshStandardMaterial color={heating ? '#ffad69' : '#cbbca6'} emissive="#ff6b29" emissiveIntensity={heating ? 2.4 : 0} />
      </mesh>
      {mounted && <>
        {[-0.024, 0.024].map((x) => (
          <mesh key={x} position={[x, -0.031, 0]}><cylinderGeometry args={[0.003, 0.003, 0.065, 8]} /><meshStandardMaterial color="#97958c" /></mesh>
        ))}
        <mesh position-y={-0.053}><cylinderGeometry args={[0.037, 0.041, 0.022, 20]} /><meshStandardMaterial color="#aad0c5" transparent opacity={0.65} /></mesh>
      </>}
    </group>
  )
}

export function FluorescentTube({ surface = 'coated', mounted = false, capped = false, mercury = false, exhaustOpen = false, cutaway = false,
  preheat = false, lit = false, color = '#fff2db', ramp, coating }: {
  surface?: 'clear' | 'wet' | 'coated'; mounted?: boolean; capped?: boolean; mercury?: boolean; exhaustOpen?: boolean; cutaway?: boolean
  preheat?: boolean; lit?: boolean; color?: string; ramp?: RefObject<number>; coating?: RefObject<number>
}) {
  const wall = useRef<MeshStandardMaterial>(null)
  const light = useRef<PointLight>(null)
  const wet = useRef<Mesh>(null)
  const discharge = useRef<Group>(null)
  const dischargeEcho = useRef<Group>(null)
  const uvCore = useRef<MeshBasicMaterial>(null)
  const dischargePhase = useRef(0)
  const preheated = useRef(preheat)
  const strikeFlash = useRef(0)
  const phosphorGrain = useMemo(() => makePhosphorGrainTexture(), [])
  const quality = useQualityRank()
  const medium = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const tubeSegs = high ? 48 : medium ? 32 : 20
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.06)
    const t = clock.elapsedTime
    const glow = lit ? MathUtils.smoothstep(ramp?.current ?? 1, 0.42, 0.92) : 0
    if (preheat) preheated.current = true
    if (!preheat && lit && preheated.current) {
      // Inman's thermal starter opens after electrode preheat; the choke kick strikes the arc.
      preheated.current = false
      dischargePhase.current = 0
      strikeFlash.current = 1
    }
    strikeFlash.current = motionPref.reduced ? 0 : Math.max(0, strikeFlash.current - dt * 5)
    if (wall.current) wall.current.emissiveIntensity = glow * (2.2 + strikeFlash.current * 0.65)
    if (light.current) light.current.intensity = glow * 6
    if (uvCore.current) uvCore.current.opacity = 0.62 + strikeFlash.current * 0.38
    const pulse = medium && lit && cutaway && !motionPref.reduced
    if (pulse) dischargePhase.current = (dischargePhase.current + dt * 0.48) % 2
    if (discharge.current) {
      discharge.current.visible = pulse
      if (pulse) {
        discharge.current.position.x = (MathUtils.pingpong(dischargePhase.current, 1) - 0.5) * (BODY - 0.3)
        discharge.current.rotation.set(t * 3.5, t * 2.1, 0)
      }
    }
    if (dischargeEcho.current) {
      dischargeEcho.current.visible = high && pulse
      if (high && pulse) {
        dischargeEcho.current.position.x = (MathUtils.pingpong(dischargePhase.current + 1, 1) - 0.5) * (BODY - 0.3)
        dischargeEcho.current.rotation.set(-t * 3.5, t * 2.4, t * 1.2)
      }
    }
    if (wet.current && coating) {
      const covered = MathUtils.smoothstep(coating.current, 0.15, 0.9)
      wet.current.scale.y = Math.max(0.001, covered)
      wet.current.position.x = (1 - covered) * -BODY / 2
    }
  })
  return (
    <group
      name="Linear fluorescent tube"
      position-y={RADIUS + 0.006}
      onPointerDown={() => {
        if (quality > 0 && lit && !motionPref.reduced) strikeFlash.current = Math.max(strikeFlash.current, 0.7)
      }}
    >
      {mounted && [-1, 1].map((side) => (
        <group key={side} position-x={side * (BODY / 2 - 0.12)}><Cathode side={side} mounted heating={preheat} /></group>
      ))}
      {mercury && <mesh position={[-0.63, -0.037, 0.013]} scale={[1.35, 0.62, 1]}><sphereGeometry args={[0.011, 12, 8]} /><meshStandardMaterial color="#d1d8df" metalness={0.85} roughness={0.25} /></mesh>}
      {cutaway && lit && (
        <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.007, 0.007, BODY - 0.25, high ? 14 : 10]} /><meshBasicMaterial ref={uvCore} color="#ae8bff" transparent opacity={0.62} depthWrite={false} toneMapped={false} /></mesh>
      )}
      {/* Simulated 3D plasma excitation packets mark the normally invisible UV discharge in this cutaway. */}
      <group ref={discharge} visible={false} position={[0, 0, 0]}>
        <mesh>
          <octahedronGeometry args={[0.0095, 0]} />
          <meshBasicMaterial color="#e3bfff" toneMapped={false} />
        </mesh>
        {high && (
          <mesh rotation-y={Math.PI / 2}>
            <torusGeometry args={[0.018, 0.0022, 6, 18]} />
            <meshBasicMaterial color="#b48dff" transparent opacity={0.75} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
      </group>
      {high && (
        <group ref={dischargeEcho} visible={false} position={[0, 0, 0]}>
          <mesh>
            <octahedronGeometry args={[0.0095, 0]} />
            <meshBasicMaterial color="#e3bfff" toneMapped={false} />
          </mesh>
          <mesh rotation-y={Math.PI / 2}>
            <torusGeometry args={[0.018, 0.0022, 6, 18]} />
            <meshBasicMaterial color="#b48dff" transparent opacity={0.75} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      )}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[RADIUS, RADIUS, BODY, tubeSegs, 1, true, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2]} />
        <meshStandardMaterial ref={wall} color={surface === 'clear' ? '#9bcac2' : surface === 'wet' ? '#e3e4c8' : '#f5f2e4'}
          transparent={surface === 'clear'} opacity={surface === 'clear' ? 0.33 : 1} roughness={surface === 'clear' ? 0.16 : 0.55}
          map={surface === 'coated' ? phosphorGrain : undefined} bumpMap={surface === 'coated' && high ? phosphorGrain : undefined}
          bumpScale={surface === 'coated' && high ? 0.0008 : 0} emissive={color} emissiveMap={surface === 'coated' && medium ? phosphorGrain : undefined}
          emissiveIntensity={0} side={DoubleSide} depthWrite={surface !== 'clear'} />
      </mesh>
      {preheat && !cutaway && [-1, 1].map((side) => <mesh key={side} position-x={side * 0.78} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[RADIUS + 0.001, RADIUS + 0.001, 0.115, 24, 1, true]} />
        <meshBasicMaterial color="#ff995e" transparent opacity={0.44} depthWrite={false} />
      </mesh>)}
      {coating && <mesh ref={wet} rotation-z={Math.PI / 2} scale-y={0.001}>
        <cylinderGeometry args={[RADIUS * 0.93, RADIUS * 0.93, BODY, 24]} /><meshStandardMaterial color="#e3e4c8" />
      </mesh>}
      {exhaustOpen && <mesh position-x={-BODY / 2 - 0.075} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.012, 0.012, 0.17, 12]} /><meshStandardMaterial color="#b8d3cd" transparent opacity={0.75} />
      </mesh>}
      {capped && [-1, 1].map((side) => <EndCap key={side} side={side} position={[side * (BODY / 2 + 0.005), 0, 0]} />)}
      {lit && <pointLight ref={light} color={color} intensity={0} distance={3.6} position={[0, 0.18, 0.16]} />}
    </group>
  )
}

export function FluorescentFixture() {
  const quality = useQualityRank()
  const metalTex = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  return (
    <group position-y={-0.005}>
      <mesh position={[0, -0.023, -0.035]}><boxGeometry args={[2.13, 0.042, 0.215]} /><meshStandardMaterial color="#4f615b" metalness={0.36} roughness={0.48} bumpMap={metalTex} bumpScale={0.002} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.987, 0.049, 0]}><boxGeometry args={[0.077, 0.12, 0.133]} /><meshStandardMaterial color="#e0d4b7" roughness={0.7} /></mesh>)}
      <mesh position={[0, 0.031, -0.112]}><boxGeometry args={[0.51, 0.1, 0.145]} /><meshStandardMaterial color="#2d3b36" metalness={0.28} roughness={0.6} bumpMap={metalTex} bumpScale={0.0018} /></mesh>
      {quality >= 1 && (
        <mesh position={[0.42, 0.025, -0.07]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.02, 0.02, 0.05, quality === 2 ? 18 : 12]} />
          <meshStandardMaterial color="#b4b9b4" metalness={0.68} roughness={0.32} bumpMap={metalTex} bumpScale={0.002} />
        </mesh>
      )}
    </group>
  )
}
