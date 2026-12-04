'use client'

import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { liveSim, useExplorer } from '@/lib/explorer-store'
import { currentAt, NOMINAL_VOLTAGE } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { makeBatteryLabelTexture, makeRadialGlowTexture } from '@/lib/scene-textures'
import { useBenchMaterial } from './bench-materials'
import { lampPose } from './lamp/EdisonLamp'

const damp = MathUtils.damp
const DIAL_SWEEP = 1.08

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
  const wood = useBenchMaterial('#5f3f24')
  const brass = useBenchMaterial('#b08d57', 0.8, 0.38)
  const steel = useBenchMaterial('#8d8f94', 0.85, 0.3)
  const handle = useRef<THREE.Group>(null!)
  const needle = useRef<THREE.Group>(null!)
  const root = useRef<THREE.Group>(null!)
  const piston = useRef<THREE.Group>(null!)
  const BASE = { x: -0.82, z: -0.14 }

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const pumping = st.vacuumRunning || (st.buildActive && st.buildStep === 6)
    const t = state.clock.elapsedTime
    if (handle.current) {
      const target = pumping ? Math.sin(t * 3.2) * 0.42 - 0.18 : -0.18
      handle.current.rotation.x = damp(handle.current.rotation.x, target, 8, dt)
    }
    if (needle.current) {
      const jitter = pumping ? Math.sin(t * 27) * 0.06 : 0
      needle.current.rotation.z = damp(
        needle.current.rotation.z,
        -1.2 + st.vacuumLevel * 2.4,
        4,
        dt,
      ) + jitter
    }
    // Piston rod strokes in the barrel, slightly phase-led from the handle
    if (piston.current) {
      const target = pumping ? 0.245 + Math.sin(t * 3.2 + 1.05) * 0.03 : 0.24
      piston.current.position.y = damp(piston.current.position.y, target, 12, dt)
    }
    // Micro-vibration: a working pump trembles on the bench
    // (suspended for reduced-motion visitors, like the other idle motion).
    if (root.current) {
      const tremble = pumping && !motionPref.reduced
      root.current.position.x = BASE.x + (tremble ? Math.sin(t * 46) * 0.0016 : 0)
      root.current.position.z = BASE.z + (tremble ? Math.cos(t * 39) * 0.0013 : 0)
    }
  })

  return (
    <group ref={root} position={[-0.82, 1.0, -0.14]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.02, 0]} castShadow material={wood}>
        <boxGeometry args={[0.34, 0.04, 0.2]} />
      </mesh>
      {/* barrel */}
      <mesh position={[0, 0.15, -0.02]} castShadow material={brass}>
        <cylinderGeometry args={[0.05, 0.05, 0.22, 16]} />
      </mesh>
      <mesh position={[0, 0.27, -0.02]} material={steel}>
        <cylinderGeometry args={[0.052, 0.052, 0.02, 16]} />
      </mesh>
      {/* gauge */}
      <mesh position={[0.0, 0.295, -0.02]} material={brass}>
        <cylinderGeometry args={[0.038, 0.038, 0.018, 16]} />
      </mesh>
      <group ref={needle} position={[0, 0.306, -0.02]}>
        <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.003, 0.03, 0.003]} />
          <meshStandardMaterial color="#7a2a1c" />
        </mesh>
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
      <group ref={handle} position={[0, 0.26, -0.02]}>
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

// ── Knife switch ─────────────────────────────────────────────

export function KnifeSwitch({ jobSwitch }: { jobSwitch?: React.RefObject<number> } = {}) {
  const wood = useBenchMaterial('#4f3520')
  const brass = useBenchMaterial('#b08d57', 0.85, 0.35)
  const iron = useBenchMaterial('#3a3d42', 0.7, 0.5)
  const lever = useRef<THREE.Group>(null!)
  const hovered = useRef(false)
  const snapAt = useRef(-Infinity)
  // contact spark: a quick additive flash the instant the circuit makes
  const sparkMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeRadialGlowTexture(
          'rgba(255,244,210,1)',
          'rgba(255,180,90,0.5)',
          'rgba(255,140,40,0)',
          64,
        ),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [],
  )
  const spark = useRef<THREE.Sprite>(null!)
  const sparkAt = useRef(-Infinity)
  const prevPowered = useRef(false)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const closed = st.powered || (jobSwitch?.current ?? 0) >= 0.42
    if (closed && !prevPowered.current) sparkAt.current = performance.now()
    prevPowered.current = closed
    // Hover affordance: the lever leans invitingly toward the closed jaw.
    const target = closed ? 0.02 : hovered.current ? 0.4 : 0.58
    let rot = damp(lever.current.rotation.z, target, 7, dt)
    // Mechanical snap: a decaying wobble after every toggle.
    const st_ = (performance.now() - snapAt.current) / 1000
    if (st_ >= 0 && st_ < 0.9) rot += Math.sin(st_ * 26) * Math.exp(-st_ * 5.2) * 0.17
    lever.current.rotation.z = rot

    // spark flash for ~0.16 s after the make
    if (spark.current) {
      const k = (performance.now() - sparkAt.current) / 1000
      const on = k >= 0 && k < 0.16 && closed
      spark.current.visible = on
      if (on) {
        sparkMat.opacity = (1 - k / 0.16) * 0.95
        spark.current.scale.setScalar(0.03 + k * 0.28)
      }
    }
  })

  const onClick = (e: { delta: number; stopPropagation: () => void }) => {
    e.stopPropagation()
    if (e.delta > 2) return
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    snapAt.current = performance.now()
    st.hideHint()
    st.setActiveTool('power')
    st.setPowered(!st.powered)
  }

  return (
    <group position={[0.62, 1.0, 0.26]} rotation={[0, -0.42, 0]} onClick={onClick} onPointerOver={(e) => { hovered.current = true; setSceneCursor(e, 'pointer') }} onPointerOut={(e) => { hovered.current = false; setSceneCursor(e, 'grab') }}>
      <mesh position={[0, 0.014, 0]} castShadow material={wood}>
        <boxGeometry args={[0.19, 0.028, 0.11]} />
      </mesh>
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
      <group ref={lever} position={[-0.055, 0.072, 0]}>
        <mesh position={[0.055, 0, 0]} castShadow material={brass}>
          <boxGeometry args={[0.105, 0.012, 0.02]} />
        </mesh>
        <mesh position={[0.115, 0.006, 0]}>
          <sphereGeometry args={[0.017, 12, 10]} />
          <meshStandardMaterial color="#2c2620" roughness={0.55} />
        </mesh>
      </group>
      {/* make-spark at the closing jaw */}
      <sprite ref={spark} position={[0.035, 0.075, 0]} material={sparkMat} visible={false} />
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

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const active = st.powered && !st.broken && !st.buildActive && st.entered
    mat.opacity = damp(mat.opacity, active ? 0.95 : 0, 6, dt)
    const mesh = dotsRef.current
    if (!mesh) return
    mesh.visible = mat.opacity > 0.01
    if (!mesh.visible) return // dark: skip the whole sampling loop
    // Pulse speed follows the physics: push the voltage and the current
    // visibly flows faster around the circuit.
    if (active) progress.current = (progress.current + dt * (0.045 + Math.min(1, st.voltage / 150) * 0.12)) % 1
    for (let i = 0; i < N; i++) {
      const t = (progress.current + i / N) % 1
      curve.getPointAt(t, scratch)
      dummy.position.copy(scratch)
      const s = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 3 + performance.now() * 0.004)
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

export function VacuumHose() {
  const mat = useBenchMaterial('#2e2a26', 0, 0.85)
  const mesh = useRef<THREE.Mesh>(null!)
  const opacity = useRef(0)

  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 1.12, -0.07),
      new THREE.Vector3(-0.5, 1.44, -0.04),
      new THREE.Vector3(-0.22, 1.76, -0.01),
      new THREE.Vector3(0.0, 1.87, 0),
    ])
    return new THREE.TubeGeometry(curve, 24, 0.011, 8, false)
  }, [])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const visible = st.vacuumRunning || (st.buildActive && st.buildStep === 6)
    opacity.current = damp(opacity.current, visible ? 1 : 0, 5, dt)
    mat.transparent = true
    mat.opacity = opacity.current
    mesh.current.visible = opacity.current > 0.02
  })

  return <mesh ref={mesh} geometry={geo} material={mat} />
}

export function SealFlame({ fixedTip = false }: { fixedTip?: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff9d4d',
        transparent: true,
        opacity: 0.95,
        toneMapped: false,
      }),
    [],
  )
  const wasSealed = useRef(useExplorer.getState().sealed)
  const momentAt = useRef(-Infinity)

  useFrame((state) => {
    const st = useExplorer.getState()
    // Build sequence: the torch burns for the whole sealing step.
    let on = st.buildActive && st.buildStep === 7
    // Explore mode: the flame used to be build-only — now the one-shot
    // torch burst also plays the instant the visitor fuses the tip shut
    // from the Vacuum panel (quick flare in, gentle die-out).
    if (st.sealed && !wasSealed.current && !st.buildActive) momentAt.current = performance.now()
    wasSealed.current = st.sealed
    const since = (performance.now() - momentAt.current) / 1000
    const moment = since >= 0 && since < 1.6
    on = on || moment
    group.current.visible = on
    if (on) {
      const t = state.clock.elapsedTime
      const fl = 1 + Math.sin(t * 14) * 0.16 + Math.sin(t * 23) * 0.1
      const k = moment ? Math.min(1, since / 0.12) * Math.max(0, 1 - Math.max(0, since - 1.0) / 0.6) : 1
      group.current.scale.set(1, fl * (moment ? 0.75 + 0.4 * k : 1), 1)
      light.current.intensity = 0.5 * fl * (moment ? Math.max(k, 0.1) : 1)
      // Track the tip even when the lamp is lifted (exploded framing).
      group.current.position.y = fixedTip ? 1.86 : lampPose.y + 0.76
    }
  })

  return (
    <group ref={group} position={[0, 1.9, 0]} visible={false}>
      <mesh material={mat}>
        <coneGeometry args={[0.012, 0.045, 8]} />
      </mesh>
      <pointLight ref={light} color="#ff9d4d" intensity={0} distance={0.6} decay={2} />
    </group>
  )
}
