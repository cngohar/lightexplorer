'use client'

import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { liveSim, useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { currentAt, NOMINAL_VOLTAGE } from '@/lib/explorer-physics'
import { MENLO_ROUGH_AT } from '@/lib/menlo-progress'
import { motionPref } from '@/lib/motion-preference'
import { getSparkShardGeometry, stepBallisticBody, type BallisticBody } from '@/lib/particle-physics'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { makeBatteryLabelTexture, makeRadialGlowTexture } from '@/lib/scene-textures'
import { useBenchMaterial } from './bench-materials'
import { lampPose } from './lamp/EdisonLamp'

const damp = MathUtils.damp
const DIAL_SWEEP = 1.08
const PUMP_OUTLET = new THREE.Vector3(-0.737, 1.1, -0.208)
const CONTACT_SPARK_SEEDS: [number, number, number][] = [
  [-0.22, 0.36, -0.1],
  [0.06, 0.42, 0.14],
  [0.24, 0.3, -0.08],
  [-0.14, 0.28, 0.18],
  [0.16, 0.46, 0.06],
  [-0.04, 0.34, -0.19],
]

function InstrumentDial({ label, max, radius, needle, reference }: {
  label: string; max: number; radius: number; needle: RefObject<THREE.Group | null>; reference?: number
}) {
  const face = radius * 0.88
  const pivot = 158
  const dial = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')!
    const paper = ctx.createRadialGradient(111, 110, 44, 128, 128, 140)
    paper.addColorStop(0, '#f4e7cb')
    paper.addColorStop(1, '#b9a07b')
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = ctx.fillStyle = '#53412c'
    ctx.textAlign = 'center'
    ctx.font = '600 16px Georgia, serif'
    for (let i = 0; i <= 10; i++) {
      const angle = DIAL_SWEEP * (1 - i / 5)
      const x = -Math.sin(angle)
      const y = -Math.cos(angle)
      const major = i % 5 === 0
      const inner = major ? 82 : 89
      ctx.lineWidth = major ? 3 : 2
      ctx.beginPath()
      ctx.moveTo(128 + x * inner, pivot + y * inner)
      ctx.lineTo(128 + x * 95, pivot + y * 95)
      ctx.stroke()
      if (major) {
        const value = i * max / 10
        ctx.fillText(String(reference === undefined ? value : Math.round(value)), 128 + x * 67, pivot + y * 67 + 6)
      }
    }
    if (reference !== undefined) {
      const angle = DIAL_SWEEP * (1 - 2 * reference / max)
      const x = -Math.sin(angle)
      const y = -Math.cos(angle)
      ctx.strokeStyle = ctx.fillStyle = '#8a3a2c'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(128 + x * 82, pivot + y * 82)
      ctx.lineTo(128 + x * 95, pivot + y * 95)
      ctx.stroke()
      ctx.fillText(`${reference}°`, 128 + x * 110, pivot + y * 110)
    }
    ctx.fillStyle = '#53412c'
    ctx.font = '600 22px Georgia, serif'
    ctx.fillText(label, 128, 203)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [label, max, reference])
  useEffect(() => () => dial.dispose(), [dial])

  return <>
    <mesh rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[radius, radius, 0.028, 28]} /><meshStandardMaterial color="#a28150" metalness={0.78} roughness={0.43} />
    </mesh>
    <mesh position-z={0.015}>
      <circleGeometry args={[face, 28]} /><meshStandardMaterial map={dial} roughness={0.74} />
    </mesh>
    <group ref={needle} name={label + ' needle'} position={[0, (1 - pivot / 128) * face, 0.017]} rotation-z={DIAL_SWEEP}>
      <mesh position-y={face * 0.31}>
        <boxGeometry args={[0.0031, face * 0.82, 0.002]} /><meshStandardMaterial color="#752e20" roughness={0.53} />
      </mesh>
      <mesh position-z={0.003}>
        <sphereGeometry args={[0.006, 10, 6]} /><meshStandardMaterial color="#906a3e" metalness={0.68} roughness={0.49} />
      </mesh>
    </group>
  </>
}

// ── Vacuum pump ──────────────────────────────────────────────

export function VacuumPump() {
  const quality = useQualityRank()
  const wood = useBenchMaterial('#5f3f24')
  const brass = useBenchMaterial('#b08d57', 0.8, 0.38)
  const steel = useBenchMaterial('#8d8f94', 0.85, 0.3)
  const root = useRef<THREE.Group>(null)
  const handle = useRef<THREE.Group>(null)
  const needle = useRef<THREE.Group>(null)
  const piston = useRef<THREE.Group>(null)
  const flywheel = useRef<THREE.Group>(null)
  const phase = useRef(0)
  const effort = useRef(0)
  const reading = useRef(0)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const pumping = (st.vacuumRunning && st.vacuumLevel < MENLO_ROUGH_AT) || (st.buildActive && st.buildStep === 6)
    const moving = pumping && !motionPref.reduced && quality > 0
    effort.current = motionPref.reduced ? 0 : damp(effort.current, Number(moving), 14, dt)
    if (moving) phase.current += dt * (st.warmingVacuum ? 3.1 : 5) * (quality === 2 ? 1.12 : 1)
    const stroke = quality === 0 || motionPref.reduced ? Number(pumping) * 0.55 : Math.sin(phase.current) * effort.current
    const shake = quality === 2 && moving ? 0.0008 : 0
    if (root.current) root.current.position.set(-0.82 + Math.sin(phase.current * 2.3) * shake, 1, -0.14 + Math.cos(phase.current * 1.7) * shake)
    if (handle.current) handle.current.rotation.x = -0.18 + stroke * 0.44
    if (piston.current) piston.current.position.y = 0.24 - stroke * 0.03
    if (flywheel.current) flywheel.current.rotation.z = -phase.current * 0.65
    if (needle.current) {
      reading.current = quality === 0 || motionPref.reduced ? st.vacuumLevel : damp(reading.current, st.vacuumLevel, quality === 2 ? 11 : 8, dt)
      const pulse = motionPref.reduced ? 0 : quality === 2 ? stroke * 0.03 : quality === 1 ? stroke * 0.022 : 0
      needle.current.rotation.z = MathUtils.clamp((1 - 2 * reading.current) * DIAL_SWEEP + pulse, -DIAL_SWEEP, DIAL_SWEEP)
    }
  })

  return (
    <group ref={root} name="Vacuum pump" position={[-0.82, 1.0, -0.14]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.02, 0]} castShadow material={wood}>
        <boxGeometry args={[0.34, 0.04, 0.2]} />
      </mesh>
      {/* barrel */}
      <mesh position={[0, 0.15, -0.02]} castShadow material={brass}>
        <cylinderGeometry args={[0.05, 0.05, 0.22, quality === 2 ? 24 : 16]} />
      </mesh>
      <mesh position={[0, 0.27, -0.02]} material={steel}>
        <cylinderGeometry args={[0.052, 0.052, 0.02, quality === 2 ? 24 : 16]} />
      </mesh>
      {quality >= 1 && (
        <group ref={flywheel} position={[-0.088, 0.15, -0.02]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={brass}>
            <torusGeometry args={[0.062, 0.008, quality === 2 ? 10 : 6, quality === 2 ? 24 : 16]} />
          </mesh>
          <mesh material={steel}>
            <boxGeometry args={[0.115, 0.009, 0.007]} />
          </mesh>
          <mesh material={steel}>
            <boxGeometry args={[0.009, 0.115, 0.007]} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} material={brass}>
            <cylinderGeometry args={[0.014, 0.014, 0.024, 10]} />
          </mesh>
        </group>
      )}
      {quality >= 1 && (
        <group position={[0.072, 0.125, -0.02]}>
          <mesh material={brass}>
            <cylinderGeometry args={[0.006, 0.006, 0.026, 8]} />
          </mesh>
          <mesh position-y={0.015} material={brass}>
            <boxGeometry args={[0.024, 0.005, 0.007]} />
          </mesh>
        </group>
      )}
      <group position={[0.098, 0.245, 0.052]} rotation={[-0.29, -0.23, 0]}>
        <mesh position-y={-0.13} material={brass}>
          <cylinderGeometry args={[0.012, 0.019, 0.16, 10]} />
        </mesh>
        <InstrumentDial label="MODEL %" max={100} radius={0.086} needle={needle} />
      </group>
      {/* piston rod working beside the gauge */}
      <group ref={piston} position={[-0.045, 0.24, -0.02]}>
        <mesh position={[0, 0.03, 0]} material={steel}>
          <cylinderGeometry args={[0.006, 0.006, 0.06, 8]} />
        </mesh>
        <mesh position={[0, 0.064, 0]} material={steel}>
          <sphereGeometry args={[0.011, 8, 6]} />
        </mesh>
      </group>
      {/* handle arm */}
      <group ref={handle} name="Pump lever" position={[0, 0.26, -0.02]} rotation-x={-0.18}>
        <mesh position={[0, 0.09, 0.05]} material={steel}>
          <boxGeometry args={[0.018, 0.2, 0.018]} />
        </mesh>
        <mesh position={[0, 0.19, 0.05]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial color="#2c2620" roughness={0.6} />
        </mesh>
      </group>
      {/* spout toward the lamp */}
      <mesh position={[0.07, 0.1, -0.02]} rotation={[0, 0, Math.PI / 2]} material={brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.07, 10]} />
      </mesh>
    </group>
  )
}

export function SprengelTubes({ guided }: { guided?: RefObject<number> }) {
  const drops = useRef<THREE.Group>(null)
  const column = useRef<THREE.Mesh>(null)
  const phase = useRef(0)
  useFrame((_, delta) => {
    const st = useExplorer.getState()
    const running = guided ? guided.current > 0 && guided.current < 1 : st.vacuumRunning && st.vacuumLevel >= MENLO_ROUGH_AT
    const level = guided ? MENLO_ROUGH_AT + guided.current * 0.1 : st.vacuumLevel
    if (drops.current) {
      drops.current.visible = running
      if (running && !motionPref.reduced) phase.current = (phase.current + delta * 1.4) % 1
      drops.current.children.forEach((drop, i) => {
        drop.position.y = 0.88 - ((phase.current + i * 0.24) % 1) * 0.75
      })
    }
    if (column.current) {
      const fill = 0.07 + level * 0.86
      column.current.scale.y = fill
      column.current.position.y = 0.19 + 0.25 * fill
    }
  })
  return <group name="Sprengel fall-tubes and reconstructed McLeod gauge" position={[0.49, 1.04, -0.18]}>
    <mesh position-y={0.04}><boxGeometry args={[0.51, 0.08, 0.24]} /><meshStandardMaterial color="#5e4029" /></mesh>
    <mesh position={[0.06, 0.53, -0.075]}><boxGeometry args={[0.42, 0.96, 0.07]} /><meshStandardMaterial color="#504035" /></mesh>
    {[-0.09, 0.08, 0.23].map((x, i) => <group key={x} position-x={x}>
      <mesh position-y={i < 2 ? 0.5 : 0.44}>
        <cylinderGeometry args={[0.024, 0.024, i < 2 ? 0.76 : 0.54, 10, 1, true]} />
        <meshStandardMaterial color="#b9e2df" transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh position-y={i < 2 ? 0.88 : 0.18} scale={[1, 1.5, 1]}>
        <sphereGeometry args={[0.049, 12, 10]} /><meshStandardMaterial color="#b7d9d7" transparent opacity={0.46} depthWrite={false} />
      </mesh>
    </group>)}
    <mesh ref={column} position-x={0.23}><cylinderGeometry args={[0.012, 0.012, 0.5, 8]} /><meshStandardMaterial color="#e4d3a8" /></mesh>
    <group ref={drops} visible={false}>
      {[-0.09, 0.08, -0.09, 0.08, -0.09, 0.08].map((x, i) => <mesh key={i} position-x={x} scale-y={1.2}>
        <sphereGeometry args={[0.016, 10, 8]} /><meshStandardMaterial color="#d9e2e5" metalness={0.6} roughness={0.24} />
      </mesh>)}
    </group>
  </group>
}

// ── Knife switch ─────────────────────────────────────────────

export function KnifeSwitch({ jobSwitch }: { jobSwitch?: RefObject<number> }) {
  const quality = useQualityRank()
  const wood = useBenchMaterial('#4f3520')
  const brass = useBenchMaterial('#b08d57', 0.85, 0.35)
  const iron = useBenchMaterial('#3a3d42', 0.7, 0.5)
  const lever = useRef<THREE.Group>(null)
  const spark = useRef<THREE.Sprite>(null)
  const sparkShards = useRef<THREE.InstancedMesh>(null)
  const hovered = useRef(false)
  const angle = useRef(useExplorer.getState().powered ? 0 : 0.58)
  const seated = useRef(angle.current === 0)
  const contactAt = useRef(-Infinity)
  const sparkMap = useMemo(() => makeRadialGlowTexture('rgba(255,244,210,1)', 'rgba(255,180,90,0.5)', 'rgba(255,140,40,0)', 64), [])
  const shardGeo = useMemo(() => getSparkShardGeometry(), [])
  const shardMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffd58a', transparent: true, opacity: 0.92, toneMapped: false }),
    [],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const sparkCount = quality === 2 ? 6 : quality === 1 ? 2 : 0
  const sparkBodies = useMemo<BallisticBody[]>(
    () =>
      CONTACT_SPARK_SEEDS.map(([vx, vy, vz]) => ({
        x: 0.048,
        y: 0.062,
        z: 0.011,
        vx,
        vy,
        vz,
        bounces: 0,
      })),
    [],
  )
  useEffect(() => () => shardMat.dispose(), [shardMat])

  useFrame(({ clock }, rawDt) => {
    if (!lever.current || !spark.current) return
    const dt = Math.min(rawDt, 0.06)
    const st = useExplorer.getState()
    const closed = st.powered || (jobSwitch?.current ?? 0) >= 0.42
    const still = motionPref.reduced || quality === 0
    const target = closed ? 0 : hovered.current && !still ? 0.47 : 0.58
    angle.current = still ? target : damp(angle.current, target, closed ? 22 : 14, dt)
    const contact = closed && angle.current < 0.07
    if (contact && !seated.current && !still) {
      contactAt.current = clock.elapsedTime
      for (let i = 0; i < CONTACT_SPARK_SEEDS.length; i++) {
        const [vx, vy, vz] = CONTACT_SPARK_SEEDS[i]
        const b = sparkBodies[i]
        b.x = 0.048
        b.y = 0.062
        b.z = 0.011
        b.vx = vx
        b.vy = vy
        b.vz = vz
        b.bounces = 0
      }
    }
    seated.current = contact
    const since = clock.elapsedTime - contactAt.current
    const bounce = !still && contact && since < 0.31
      ? Math.sin(since * (quality === 2 ? 48 : 39)) * Math.exp(-since * 16) * (quality === 2 ? 0.055 : 0.042)
      : 0
    lever.current.rotation.z = Math.max(0, angle.current + bounce)

    const flash = still || !contact ? 0 : Math.max(0, 1 - since / (quality === 2 ? 0.18 : 0.12))
    spark.current.visible = flash > 0
    if (flash) {
      spark.current.material.opacity = flash * 0.85
      spark.current.scale.setScalar((0.026 + (1 - flash) * 0.019) * (quality === 2 ? 1.15 : 1))
    }
    if (sparkShards.current) {
      const burstLen = quality === 2 ? 0.34 : 0.22
      const active = sparkCount > 0 && !still && contact && since >= 0 && since < burstLen
      sparkShards.current.visible = active
      if (active) {
        const progress = since / burstLen
        shardMat.opacity = 0.95 * (1 - progress * progress)
        for (let i = 0; i < sparkCount; i++) {
          const b = sparkBodies[i]
          stepBallisticBody(b, dt, { gravity: 3.4, drag: 1.8, floorY: 0.031, restitution: 0.4, maxBounces: 1 })
          dummy.position.set(b.x, b.y, b.z)
          dummy.rotation.set(since * 18 + i, since * 14, i)
          dummy.scale.setScalar(0.0028 * (1 - progress * 0.7))
          dummy.updateMatrix()
          sparkShards.current.setMatrixAt(i, dummy.matrix)
        }
        sparkShards.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  const onClick = (e: { delta: number; stopPropagation: () => void }) => {
    e.stopPropagation()
    if (e.delta > 2) return
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    st.hideHint()
    st.setActiveTool('power')
    st.setPowered(!st.powered)
  }

  return (
    <group position={[0.62, 1.0, 0.26]} rotation={[0, -0.42, 0]} onClick={onClick} onPointerOver={(e) => { hovered.current = true; setSceneCursor(e, 'pointer') }} onPointerOut={(e) => { hovered.current = false; setSceneCursor(e, 'grab') }}>
      <mesh position={[0, 0.014, 0]} castShadow material={wood}>
        <boxGeometry args={[0.19, 0.028, 0.11]} />
      </mesh>
      {[-0.076, 0.076].map((x) => <group key={x} position={[x, 0.03, -0.035]} rotation-y={x * 9}>
        <mesh material={brass}><cylinderGeometry args={[0.008, 0.008, 0.004, 8]} /></mesh>
        <mesh position-y={0.0022} material={iron}><boxGeometry args={[0.012, 0.001, 0.0025]} /></mesh>
      </group>)}
      {/* jaws */}
      <mesh position={[-0.055, 0.042, 0]} material={brass}>
        <boxGeometry args={[0.034, 0.026, 0.05]} />
      </mesh>
      <mesh position={[0.055, 0.042, 0]} material={brass}>
        <boxGeometry args={[0.034, 0.026, 0.05]} />
      </mesh>
      {/* terminals */}
      <mesh position={[-0.055, 0.03, 0.05]} material={brass}>
        <cylinderGeometry args={[0.011, 0.011, 0.03, 10]} />
      </mesh>
      <mesh position={[0.055, 0.03, 0.05]} material={brass}>
        <cylinderGeometry args={[0.011, 0.011, 0.03, 10]} />
      </mesh>
      {/* pivot + lever */}
      <mesh position={[-0.055, 0.06, 0]} material={iron}>
        <cylinderGeometry args={[0.008, 0.008, 0.03, 8]} />
      </mesh>
      <group ref={lever} name="Knife switch blade" position={[-0.055, 0.062, 0]} rotation-z={0.58}>
        <mesh position={[0.055, 0, 0]} castShadow material={brass}>
          <boxGeometry args={[0.105, 0.012, 0.02]} />
        </mesh>
        <mesh position={[0.115, 0.006, 0]}>
          <sphereGeometry args={[0.017, 12, 10]} />
          <meshStandardMaterial color="#2c2620" roughness={0.55} />
        </mesh>
      </group>
      {/* make-spark at the closing jaw */}
      <sprite ref={spark} name="Knife switch contact spark" position={[0.048, 0.062, 0.011]} visible={false}>
        <spriteMaterial map={sparkMap} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0} toneMapped={false} />
      </sprite>
      {sparkCount > 0 && (
        <instancedMesh ref={sparkShards} args={[shardGeo, shardMat, sparkCount]} visible={false} raycast={() => null} />
      )}
    </group>
  )
}

// ── Battery / generator box ──────────────────────────────────

export function BatteryBox() {
  const wood = useBenchMaterial('#6a4a2c')
  const brass = useBenchMaterial('#b08d57', 0.8, 0.4)
  const label = useMemo(() => makeBatteryLabelTexture(), [])
  const root = useRef<THREE.Group>(null!)
  const BASE = { x: 1.06, z: -0.32 }

  // A live circuit hums: the bench supply trembles faintly while the
  // lamp draws current — same micro-life language as the vacuum pump.
  useFrame((state) => {
    const st = useExplorer.getState()
    const live = st.powered && !st.broken && st.entered && !st.buildActive && !motionPref.reduced
    if (!root.current) return
    const t = state.clock.elapsedTime
    root.current.position.x = BASE.x + (live ? Math.sin(t * 41) * 0.0009 : 0)
    root.current.position.z = BASE.z + (live ? Math.cos(t * 35) * 0.0008 : 0)
  })

  return (
    <group ref={root} position={[1.06, 1.0, -0.32]} rotation={[0, 0.26, 0]}>
      <mesh position={[0, 0.085, 0]} castShadow material={wood}>
        <boxGeometry args={[0.28, 0.17, 0.2]} />
      </mesh>
      <mesh position={[0, 0.175, 0]} material={wood}>
        <boxGeometry args={[0.29, 0.012, 0.21]} />
      </mesh>
      {/* corner brass washers */}
      {[
        [-0.125, 0.09],
        [0.125, 0.09],
        [-0.125, -0.09],
        [0.125, -0.09],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.092, z]} material={brass}>
          <cylinderGeometry args={[0.008, 0.008, 0.006, 8]} />
        </mesh>
      ))}
      <mesh position={[-0.08, 0.2, 0]} material={brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.035, 10]} />
      </mesh>
      <mesh position={[0.08, 0.2, 0]} material={brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.035, 10]} />
      </mesh>
      {/* (+)/(−) tags on the terminals */}
      <mesh position={[-0.08, 0.222, 0]} material={brass}>
        <torusGeometry args={[0.006, 0.0022, 6, 12]} />
      </mesh>
      {/* label plate */}
      <mesh position={[0, 0.09, 0.101]}>
        <planeGeometry args={[0.16, 0.09]} />
        <meshStandardMaterial map={label} roughness={0.85} />
      </mesh>
    </group>
  )
}

// ── Galvanometer (live needle follows the current) ──────────

export function Galvanometer({ platinumTest, recordedDeflection }: {
  platinumTest?: RefObject<number>; recordedDeflection?: { degrees: number; ramp?: RefObject<number> }
}) {
  const wood = useBenchMaterial('#4f3520', 0, 0.75)
  const brass = useBenchMaterial('#b08d57', 0.85, 0.35)
  const needle = useRef<THREE.Group>(null)
  const spring = useRef({ x: DIAL_SWEEP, v: 0 })
  const fullScale = recordedDeflection ? MathUtils.radToDeg(2 * DIAL_SWEEP) : 5
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const t = platinumTest?.current
    const current = t === undefined ? currentAt(st.powered && !st.broken ? st.voltage : 0, liveSim.heat)
      : (NOMINAL_VOLTAGE / (24 + 6 * t)) * MathUtils.smoothstep(t, 0.43, 0.54) * (1 - MathUtils.smoothstep(t, 0.78, 0.98))
    const reading = recordedDeflection
      ? recordedDeflection.degrees * MathUtils.smoothstep(recordedDeflection.ramp?.current ?? 1, 0.43, 0.85)
      : current
    const target = (1 - 2 * Math.min(1, reading / fullScale)) * DIAL_SWEEP
    const s = spring.current
    if (motionPref.reduced) {
      s.x = target
      s.v = 0
    } else {
      s.v = (s.v + (target - s.x) * 74 * dt) * Math.exp(-8.5 * dt)
      s.x += s.v * dt
    }
    if (needle.current) needle.current.rotation.z = MathUtils.clamp(s.x, -DIAL_SWEEP, DIAL_SWEEP)
  })

  return (
    <group name="Bench galvanometer" position={[-0.42, 1.0, -0.32]} rotation={[0, 0.12, 0]}>
      <mesh position-y={0.022} castShadow material={wood}>
        <boxGeometry args={[0.223, 0.044, 0.164]} />
      </mesh>
      <mesh position={[0, 0.093, -0.023]} material={wood}>
        <boxGeometry args={[0.094, 0.124, 0.08]} />
      </mesh>
      <group position={[0, 0.119, 0.022]} rotation-x={-0.56}>
        <mesh position-z={-0.021} rotation-x={Math.PI / 2} material={wood}>
          <cylinderGeometry args={[0.096, 0.096, 0.037, 24]} />
        </mesh>
        <InstrumentDial label={recordedDeflection ? 'DEGREES' : 'AMPERES'} max={fullScale} radius={0.097} needle={needle}
          reference={recordedDeflection?.degrees} />
      </group>
      {[-0.074, 0.074].map((x) => <mesh key={x} position={[x, 0.052, 0.061]} material={brass}>
        <cylinderGeometry args={[0.012, 0.009, 0.023, 10]} />
      </mesh>)}
    </group>
  )
}

// ── Cords (static) ───────────────────────────────────────────

// Module-level point arrays — inline literals at the call sites would
// give CordTube a new `points` identity each render and defeat its
// geometry memo.
const CORD_BATTERY_SWITCH: [number, number, number][] = [
  [1.02, 1.2, -0.28],
  [0.9, 1.05, -0.16],
  [0.76, 1.04, 0.1],
  [0.68, 1.03, 0.24],
]
const CORD_BATTERY_HOLDER: [number, number, number][] = [
  [1.1, 1.2, -0.36],
  [1.0, 1.05, -0.5],
  [0.4, 1.03, -0.5],
  [0.05, 1.02, -0.3],
  [0.02, 1.02, 0.05],
]
// The missing bench leg — switch output → holder base. Without it the
// circuit had no visible return path, so the moving pulses had nothing
// to follow on that side (they used to sweep across open air instead).
const CORD_SWITCH_HOLDER: [number, number, number][] = [
  [0.555, 1.035, 0.28],
  [0.42, 1.025, 0.2],
  [0.2, 1.02, 0.12],
  [0.02, 1.02, 0.05],
]

function CordTube({ points }: { points: [number, number, number][] }) {
  const mat = useBenchMaterial('#3a2f28', 0, 0.9)
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 32, 0.009, 8, false)
  }, [points])
  return <mesh geometry={geo} material={mat} />
}

export function Cords() {
  return (
    <group>
      {/* battery → switch */}
      <CordTube points={CORD_BATTERY_SWITCH} />
      {/* battery → holder */}
      <CordTube points={CORD_BATTERY_HOLDER} />
      {/* switch → holder — closes the loop visibly on the bench */}
      <CordTube points={CORD_SWITCH_HOLDER} />
    </group>
  )
}

// ── Energized current path (moving pulses) ───────────────────

// The circuit loop, hugging EVERY visible conductor: battery + terminal →
// the battery→switch cord → across the knife-switch blade → the new
// switch→holder cord → up through the lamp (platinum legs + horseshoe
// filament) → back down → the holder→battery cord → across the battery.
// (The old loop took a CatmullRom shortcut through open air on both
// bench legs, so its pulses read as dots floating at random.)
const PATH_POINTS: [number, number, number][] = [
  // battery + terminal → switch (follows CORD_BATTERY_SWITCH)
  [1.02, 1.2, -0.28],
  [0.9, 1.05, -0.16],
  [0.76, 1.04, 0.1],
  [0.68, 1.03, 0.24], // cord-side switch terminal
  // across the brass blade
  [0.62, 1.055, 0.26],
  [0.555, 1.035, 0.28], // far jaw
  // switch → holder (follows CORD_SWITCH_HOLDER)
  [0.42, 1.025, 0.2],
  [0.2, 1.02, 0.12],
  [0.02, 1.02, 0.05], // holder base
  // up through the lamp — one platinum leg, over the horseshoe, down
  [-0.02, 1.08, 0.04],
  [-0.09, 1.16, 0.12],
  [-0.07, 1.38, 0.06],
  [0, 1.51, 0],
  [0.07, 1.38, 0.06],
  [0.09, 1.16, 0.12],
  [0.03, 1.08, 0.0],
  [0.02, 1.02, 0.05], // back at the holder
  // return leg (follows CORD_BATTERY_HOLDER, reversed)
  [0.05, 1.02, -0.3],
  [0.4, 1.03, -0.5],
  [1.0, 1.05, -0.5],
  [1.1, 1.2, -0.36], // battery − terminal — the loop closes through it
]

export function CurrentPath() {
  const dotsRef = useRef<THREE.InstancedMesh>(null!)
  const progress = useRef(0)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffca6e',
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [],
  )
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(PATH_POINTS.map((p) => new THREE.Vector3(...p)), true),
    [],
  )
  const N = 10
  const dummy = useMemo(() => new THREE.Object3D(), [])
  // Scratch for curve sampling — getPointAt(t, out) keeps the loop
  // allocation-free (it used to create 10 Vector3s per frame).
  const scratch = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const active = st.powered && !st.broken && !st.buildActive && st.entered
    const still = motionPref.reduced
    const opacity = active ? 0.95 : 0
    mat.opacity = still ? opacity : damp(mat.opacity, opacity, 6, dt)
    const mesh = dotsRef.current
    if (!mesh) return
    mesh.visible = mat.opacity > 0.01
    if (!mesh.visible) return // dark: skip the whole sampling loop
    // Pulse speed follows the physics: push the voltage and the current
    // visibly flows faster around the circuit.
    if (active && !still) progress.current = (progress.current + dt * (0.045 + Math.min(1, st.voltage / 150) * 0.12)) % 1
    for (let i = 0; i < N; i++) {
      const t = (progress.current + i / N) % 1
      curve.getPointAt(t, scratch)
      dummy.position.copy(scratch)
      const s = still ? 0.5 : 0.5 + 0.5 * Math.sin(t * Math.PI * 6 + clock.elapsedTime * 4)
      dummy.scale.setScalar(0.0055 + s * 0.003)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={dotsRef} args={[undefined, undefined, N]} material={mat}>
      <sphereGeometry args={[1, 8, 6]} />
    </instancedMesh>
  )
}

// ── Vacuum hose + seal flame ─────────────────────────────────

export function VacuumHose({ fixedTip = false }: { fixedTip?: boolean }) {
  const mesh = useRef<THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>>(null)

  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    PUMP_OUTLET,
    new THREE.Vector3(-0.56, 1.14, -0.21),
    new THREE.Vector3(-0.34, 1.63, -0.18),
    new THREE.Vector3(-0.15, 1.9, -0.06),
    new THREE.Vector3(0, fixedTip ? 1.9 : 1.87, 0),
  ].map((point) => point.clone().sub(PUMP_OUTLET))), [fixedTip])

  useFrame((_, rawDt) => {
    if (!mesh.current) return
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const attached = fixedTip ? !st.sealed : st.buildStep === 6
    const opacity = Number(attached)
    const angle = attached ? 0 : 0.38
    const hose = mesh.current
    hose.material.opacity = motionPref.reduced ? opacity : damp(hose.material.opacity, opacity, 9, dt)
    hose.rotation.z = motionPref.reduced ? angle : damp(hose.rotation.z, angle, 10, dt)
    hose.visible = hose.material.opacity > 0.02
  })

  return <mesh ref={mesh} name={fixedTip ? 'Exhaust hose' : 'Build exhaust hose'} position={PUMP_OUTLET} visible={false}>
    <tubeGeometry args={[curve, 24, 0.011, 8, false]} />
    <meshStandardMaterial color="#393029" roughness={0.83} transparent opacity={0} depthWrite={false} />
  </mesh>
}

export function SealFlame({ fixedTip = false }: { fixedTip?: boolean }) {
  const group = useRef<THREE.Group>(null)
  const jet = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>>(null)
  const light = useRef<THREE.PointLight>(null)
  const wasSealed = useRef(useExplorer.getState().sealed)
  const momentAt = useRef(-Infinity)

  useFrame(({ clock }) => {
    if (!group.current || !jet.current || !light.current || !glow.current) return
    const st = useExplorer.getState()
    const t = clock.elapsedTime
    const still = motionPref.reduced
    // Only light the torch at the bench where the seal is made.
    if (fixedTip && st.sealed && !wasSealed.current && st.menloFocus === 'vacuum') momentAt.current = t
    wasSealed.current = st.sealed
    const since = t - momentAt.current
    const build = !fixedTip && st.buildActive && st.buildStep === 7
    const moment = !still && st.sealed && st.menloFocus === 'vacuum'
    const flame = build ? 1 : moment ? MathUtils.smoothstep(since, 0, 0.14) * (1 - MathUtils.smoothstep(since, 0.42, 0.86)) : 0
    const heat = build ? 1 : moment ? MathUtils.smoothstep(since, 0.16, 0.63) * (1 - MathUtils.smoothstep(since, 0.69, 2.1)) : 0
    const flicker = still ? 1 : 1 + Math.sin(t * 24) * 0.075 + Math.sin(t * 39) * 0.05

    group.current.visible = flame + heat > 0.005
    group.current.position.y = fixedTip ? 1.819 : lampPose.y + 0.722
    jet.current.visible = flame > 0.005
    jet.current.scale.set(0.6 + flame * 0.4, flame * flicker, 0.6 + flame * 0.4)
    glow.current.visible = heat > 0.005
    glow.current.material.opacity = heat * 0.92
    glow.current.scale.setScalar(1 + heat * 0.2)
    light.current.intensity = 0.62 * flame * flicker + 0.13 * heat
  })

  return (
    <group ref={group} name={fixedTip ? 'Exhaust tip heat' : 'Build sealing torch'} visible={false}>
      <group ref={jet} name="Sealing flame" position={[0.106, -0.051, 0.036]} rotation-z={1.08}>
        <mesh position-y={0.06}>
          <coneGeometry args={[0.021, 0.123, 10]} />
          <meshBasicMaterial color="#ffaa54" transparent opacity={0.74} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position-y={0.032}>
          <coneGeometry args={[0.013, 0.076, 10]} />
          <meshBasicMaterial color="#abc5ff" transparent opacity={0.92} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={glow} name="Cooling glass bead">
        <sphereGeometry args={[0.017, 12, 8]} /><meshBasicMaterial color="#ff832f" transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} color="#ffab62" intensity={0} distance={0.75} />
    </group>
  )
}
