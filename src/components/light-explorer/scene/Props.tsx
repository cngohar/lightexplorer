'use client'

/**
 * Laboratory props — vacuum pump, knife switch, battery box, glassware,
 * books, notebook, wire coil, cloth cords and the energized current path.
 * All low-poly, warm, historically flavored.
 */

import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { useQualityAtLeast, useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { atmos } from './Room'
import { lampPose } from './lamp/EdisonLamp'
import {
  makeBatteryLabelTexture,
  makeNotebookPageTexture,
  makeRadialGlowTexture,
} from '@/lib/scene-textures'

const damp = MathUtils.damp

function useStd(color: string, metalness = 0, roughness = 0.8) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness],
  )
}

/**
 * Quality-aware glass for bench props. The transmission pass re-renders
 * the whole scene every frame, so on low-tier devices the physical
 * glass collapses to a cheap alpha-blended shell (no transmission, no
 * extra scene pass) while medium/high keep the real refraction look.
 */
function usePropGlass(
  color: string,
  base: { transmission: number; opacity: number; roughness?: number; thickness?: number },
) {
  // Destructure to primitives: `base` is a fresh object literal at every
  // call site render, so depending on it directly defeats the memo and
  // re-runs the effect (with needsUpdate) on every render.
  const { transmission, opacity, roughness, thickness } = base
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: roughness ?? 0.1,
        transmission,
        thickness: thickness ?? 0.02,
        transparent: true,
        opacity,
      }),
    [color, transmission, opacity, roughness, thickness],
  )
  const low = useQualityRank() === 0
  useEffect(() => {
    if (low) {
      mat.transmission = 0
      mat.thickness = 0
      mat.roughness = 0.22
      mat.opacity = Math.min(0.3, opacity)
    } else {
      mat.transmission = transmission
      mat.thickness = thickness ?? 0.02
      mat.roughness = roughness ?? 0.1
      mat.opacity = opacity
    }
    mat.needsUpdate = true
  }, [low, mat, transmission, opacity, roughness, thickness])
  return mat
}

// ── Vacuum pump ──────────────────────────────────────────────

export function VacuumPump() {
  const wood = useStd('#5f3f24')
  const brass = useStd('#b08d57', 0.8, 0.38)
  const steel = useStd('#8d8f94', 0.85, 0.3)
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
  const wood = useStd('#4f3520')
  const brass = useStd('#b08d57', 0.85, 0.35)
  const iron = useStd('#3a3d42', 0.7, 0.5)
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

  const onClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    snapAt.current = performance.now()
    st.hideHint()
    st.setActiveTool('power')
    st.setPowered(!st.powered)
  }

  return (
    <group position={[0.62, 1.0, 0.26]} rotation={[0, -0.42, 0]} onPointerDown={onClick} onPointerOver={(e) => { hovered.current = true; setSceneCursor(e, 'pointer') }} onPointerOut={(e) => { hovered.current = false; setSceneCursor(e, 'grab') }}>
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
  const wood = useStd('#6a4a2c')
  const brass = useStd('#b08d57', 0.8, 0.4)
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

export function Galvanometer() {
  const wood = useStd('#4f3520', 0, 0.75)
  const brass = useStd('#b08d57', 0.85, 0.35)
  const dial = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const c = canvas.getContext('2d')!
    c.fillStyle = '#efe8d4'
    c.fillRect(0, 0, 128, 128)
    c.strokeStyle = '#4a3a20'
    c.lineWidth = 3
    c.beginPath()
    c.arc(64, 108, 78, -Math.PI * 0.82, -Math.PI * 0.18)
    c.stroke()
    c.lineWidth = 2
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI * 0.82 + (i / 8) * Math.PI * 0.64
      const x1 = 64 + Math.sin(a) * 66
      const y1 = 108 - Math.cos(a) * 66
      const x2 = 64 + Math.sin(a) * 78
      const y2 = 108 - Math.cos(a) * 78
      c.beginPath()
      c.moveTo(x1, y1)
      c.lineTo(x2, y2)
      c.stroke()
    }
    c.fillStyle = '#4a3a20'
    c.font = '700 12px Georgia, serif'
    c.textAlign = 'center'
    c.fillText('AMPERES', 64, 76)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  const needle = useRef<THREE.Group>(null!)
  // Real moving-coil needles are springs, not dampers: a velocity spring
  // gives a natural overshoot-and-settle whenever the lever is thrown.
  const spring = useRef({ x: 0.9, v: 0 })

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    // deflect with simulated current; tiny jitter for life (calmed for
    // reduced-motion visitors — the deflection itself stays, it is the
    // instrument's actual reading)
    const defl = st.broken ? 0 : st.powered ? Math.min(1, st.voltage / 150) : 0
    const jitter =
      defl > 0.02 && !motionPref.reduced ? Math.sin(performance.now() * 0.021) * 0.015 : 0
    const target = 0.9 - defl * 1.8 + jitter
    const s = spring.current
    s.v += (target - s.x) * 55 * dt
    s.v *= Math.exp(-7.5 * dt)
    s.x += s.v * dt
    if (needle.current) needle.current.rotation.z = s.x
  })

  return (
    <group position={[-0.38, 1.0, -0.34]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.05, 0]} castShadow material={wood}>
        <boxGeometry args={[0.17, 0.1, 0.12]} />
      </mesh>
      {/* angled dial face */}
      <mesh position={[0, 0.108, 0.007]} rotation={[-0.62, 0, 0]}>
        <planeGeometry args={[0.145, 0.085]} />
        <meshStandardMaterial map={dial} roughness={0.9} />
      </mesh>
      <group ref={needle} position={[0, 0.098, 0.024]} rotation={[-0.62, 0, 0]}>
        <mesh position={[0, 0.028, 0]}>
          <boxGeometry args={[0.004, 0.06, 0.002]} />
          <meshStandardMaterial color="#7a2a1c" roughness={0.5} />
        </mesh>
      </group>
      <mesh position={[0, 0.113, 0.03]} material={brass}>
        <cylinderGeometry args={[0.012, 0.012, 0.006, 12]} />
      </mesh>
      {/* terminals */}
      <mesh position={[-0.06, 0.03, 0.05]} material={brass}>
        <cylinderGeometry args={[0.009, 0.009, 0.024, 10]} />
      </mesh>
      <mesh position={[0.06, 0.03, 0.05]} material={brass}>
        <cylinderGeometry args={[0.009, 0.009, 0.024, 10]} />
      </mesh>
    </group>
  )
}

// ── Small bench props ────────────────────────────────────────

function GlassFlask({ scale = 1, tint = '#dfe9ea' }: { scale?: number; tint?: string }) {
  const mat = usePropGlass(tint, { transmission: 0.8, opacity: 0.55, roughness: 0.08 })
  const liquid = useStd('#8fae7a', 0, 0.3)
  return (
    <group scale={scale}>
      <mesh position={[0, 0.05, 0]} material={mat}>
        <sphereGeometry args={[0.05, 16, 12]} />
      </mesh>
      {/* liquid fill — fully inside the bulb (it used to poke through
          the flask bottom by 14 mm and read as a green bulge) */}
      <mesh position={[0, 0.032, 0]} material={liquid}>
        <sphereGeometry args={[0.032, 14, 10]} />
      </mesh>
      <mesh position={[0, 0.125, 0]} material={mat}>
        <cylinderGeometry args={[0.014, 0.02, 0.06, 10]} />
      </mesh>
    </group>
  )
}

export function Glassware() {
  const tray = useStd('#7a5330')
  const cup = usePropGlass('#e8f0f0', { transmission: 0.75, opacity: 0.55, roughness: 0.1 })
  return (
    <group position={[0.98, 1.0, 0.3]} rotation={[0, 0.3, 0]}>
      <mesh position={[0, 0.008, 0]} material={tray}>
        <boxGeometry args={[0.3, 0.016, 0.2]} />
      </mesh>
      <GlassFlask scale={1} />
      <group position={[0.11, 0.016, -0.02]}>
        <GlassFlask scale={0.8} tint="#e4ecec" />
      </group>
      <mesh position={[-0.1, 0.06, 0.01]} material={cup}>
        <cylinderGeometry args={[0.036, 0.036, 0.1, 12]} />
      </mesh>
    </group>
  )
}

export function Books() {
  const b1 = useStd('#7d6a54', 0, 0.85)
  const b2 = useStd('#5c6e6a', 0, 0.85)
  const b3 = useStd('#8a5a33', 0, 0.85)
  return (
    <group position={[-1.08, 1.0, 0.36]} rotation={[0, 0.2, 0]}>
      <mesh position={[0, 0.018, 0]} castShadow material={b1} rotation={[0, 0.1, 0]}>
        <boxGeometry args={[0.24, 0.036, 0.17]} />
      </mesh>
      <mesh position={[0, 0.052, 0]} castShadow material={b2} rotation={[0, -0.06, 0]}>
        <boxGeometry args={[0.22, 0.032, 0.16]} />
      </mesh>
      <mesh position={[0, 0.082, 0]} castShadow material={b3} rotation={[0, 0.04, 0]}>
        <boxGeometry args={[0.2, 0.028, 0.15]} />
      </mesh>
    </group>
  )
}

export function NotebookProp() {
  const cover = useStd('#4a3526', 0, 0.8)
  const pages = useStd('#efe6d2', 0, 0.95)
  const page = useMemo(() => makeNotebookPageTexture(), [])
  // Hover affordance: the notebook lifts a hair and tilts toward you —
  // beyond the pointer cursor it invites the click.
  const inner = useRef<THREE.Group>(null!)
  const hovered = useRef(false)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    if (!inner.current) return
    const st = useExplorer.getState()
    const lift = st.entered && !st.buildActive && hovered.current
    inner.current.position.y = damp(inner.current.position.y, lift ? 0.014 : 0, 10, dt)
    inner.current.rotation.x = damp(inner.current.rotation.x, lift ? -0.05 : 0, 10, dt)
  })

  const onClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    st.setPanel('notebook')
  }
  return (
    <group position={[0.42, 1.0, 0.4]} rotation={[0, -0.35, 0]} onPointerDown={onClick} onPointerOver={(e) => { hovered.current = true; setSceneCursor(e, 'pointer') }} onPointerOut={(e) => { hovered.current = false; setSceneCursor(e, 'grab') }}>
      <group ref={inner}>
        <mesh position={[0, 0.012, 0]} castShadow material={cover}>
          <boxGeometry args={[0.3, 0.024, 0.22]} />
        </mesh>
        <mesh position={[0.004, 0.03, 0]} material={pages}>
          <boxGeometry args={[0.276, 0.018, 0.2]} />
        </mesh>
        {/* open page with handwriting + filament doodle */}
        <mesh position={[0.004, 0.0405, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.26, 0.185]} />
          <meshStandardMaterial map={page} roughness={0.95} />
        </mesh>
        {/* ribbon bookmark */}
        <mesh position={[-0.09, 0.044, 0.1]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.014, 0.003, 0.07]} />
          <meshStandardMaterial color="#8a3a2c" roughness={0.85} />
        </mesh>
      </group>
    </group>
  )
}

// ── Inkwell & quill ──────────────────────────────────────────

export function Inkwell() {
  const glass = usePropGlass('#dfe7e8', { transmission: 0.75, opacity: 0.6, roughness: 0.1 })
  const brass = useStd('#b08d57', 0.8, 0.4)
  const ink = useStd('#1c1a26', 0, 0.25)
  const feather = useStd('#e8e2d2', 0, 0.9)
  const quill = useRef<THREE.Group>(null!)

  // Idle life: the quill breathes, as if the writer just set it down
  // (frozen at the set-down pose for reduced-motion visitors).
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (quill.current && !motionPref.reduced) {
      quill.current.rotation.z = -0.55 + Math.sin(t * 0.85) * 0.02
      quill.current.rotation.x = 0.35 + Math.cos(t * 0.62) * 0.014
    }
  })

  return (
    <group position={[0.18, 1.0, 0.48]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 0.02, 0]} material={glass}>
        <cylinderGeometry args={[0.028, 0.032, 0.04, 14]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} material={ink}>
        <cylinderGeometry args={[0.024, 0.026, 0.02, 14]} />
      </mesh>
      <mesh position={[0, 0.043, 0]} material={brass}>
        <cylinderGeometry args={[0.03, 0.03, 0.008, 14]} />
      </mesh>
      {/* quill leaning out of the pot */}
      <group ref={quill} position={[0.01, 0.05, 0]} rotation={[0.35, 0, -0.55]}>
        <mesh position={[0, 0.09, 0]} material={feather} castShadow>
          <coneGeometry args={[0.016, 0.19, 7]} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.0035, 0.005, 0.05, 6]} />
          <meshStandardMaterial color="#d8ccb0" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

export function WireCoil() {
  const copper = useStd('#b87333', 0.8, 0.4)
  return (
    <group position={[-0.95, 1.0, -0.3]}>
      {/* stacked coil turns — seated on the bench (tube bottom touches y 0) */}
      {[0.013, 0.039, 0.065].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={copper}>
          <torusGeometry args={[0.055, 0.013, 8, 24]} />
        </mesh>
      ))}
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
  const mat = useStd('#3a2f28', 0, 0.9)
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
  const mat = useStd('#2e2a26', 0, 0.85)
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

// ── Spent trial lamp (storytelling) ──────────────────────────

/** One of Edison's failed trials: a soot-blackened globe lying on its
 *  side at the bench end, tip snapped off, leaving a soot ring on the
 *  wood. The bench keeps the memory of every lamp that didn't make it. */
export function SpentLamp() {
  const glass = usePropGlass('#8a8478', { transmission: 0.3, opacity: 0.62, roughness: 0.3, thickness: 0.03 })
  const soot = useStd('#241f1a', 0, 0.95)
  const neck = useStd('#8a857c', 0.1, 0.3)
  const stub = useStd('#b0a890', 0, 0.4)
  return (
    <group position={[-0.62, 1.0, 0.44]}>
      {/* soot ring burned into the bench top */}
      <mesh position={[0, 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <circleGeometry args={[0.085, 20]} />
        <meshStandardMaterial color="#3f382e" roughness={1} transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <group position={[0, 0.049, 0]} rotation={[0, -0.5, Math.PI / 2 - 0.055]}>
        <mesh castShadow material={glass}>
          <sphereGeometry args={[0.048, 16, 12]} />
        </mesh>
        {/* soot coating just inside the glass — pulled in so the glass
            skin still catches light (the old 0.84 shell read as a
            featureless black ball across the room) */}
        <mesh material={soot} scale={0.68}>
          <sphereGeometry args={[0.048, 12, 10]} />
        </mesh>
        {/* neck, with the pump tip snapped off */}
        <mesh position={[0, 0.062, 0]} material={neck}>
          <cylinderGeometry args={[0.014, 0.019, 0.032, 10]} />
        </mesh>
        <mesh position={[0, 0.079, 0]} material={stub}>
          <cylinderGeometry args={[0.009, 0.014, 0.005, 8]} />
        </mesh>
      </group>
    </group>
  )
}

// ── Failed-trial storytelling ────────────────────────────────

/** Basket of failed trials — soot-blackened globes with snapped
 *  pump tips and a bent carbon-thread stub, waiting under the bench end.
 *  The strongest single storytelling prop the bench was still missing. */
export function TrialBasket() {
  const wickerDark = useStd('#6a4e28', 0, 0.92)
  const wickerWall = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8a6a3c', roughness: 0.9, side: THREE.DoubleSide }),
    [],
  )
  const glass = usePropGlass('#5f5a52', { transmission: 0.25, opacity: 0.8, roughness: 0.32, thickness: 0.03 })
  const soot = useStd('#241f1a', 0, 0.95)
  const stub = useStd('#b0a890', 0, 0.4)
  const carbon = useStd('#1c1712', 0.1, 0.7)
  return (
    <group position={[-1.92, 0, 0.42]} rotation={[0, 0.45, 0]}>
      {/* woven basket: wall, base, rim, handle */}
      <mesh position={[0, 0.045, 0]} material={wickerWall} castShadow>
        <cylinderGeometry args={[0.16, 0.13, 0.09, 16, 1, true]} />
      </mesh>
      <mesh position={[0, 0.004, 0]} material={wickerDark}>
        <cylinderGeometry args={[0.13, 0.125, 0.012, 16]} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={wickerDark}>
        <torusGeometry args={[0.157, 0.007, 6, 20]} />
      </mesh>
      {/* bail handle hanging back */}
      <mesh position={[0, 0.1, -0.14]} rotation={[0.5, 0, 0]} material={wickerDark}>
        <torusGeometry args={[0.12, 0.006, 6, 16, Math.PI]} />
      </mesh>
      {/* three spent globes, soot inside, tips snapped */}
      {[
        [-0.05, 0.085, 0.02, 0.5],
        [0.045, 0.09, -0.045, -0.8],
        [0.0, 0.115, 0.055, 0.2],
      ].map(([x, y, z, r], i) => (
        <group key={i} position={[x, y, z]} rotation={[0.4, r, Math.PI / 2 - 0.03]}>
          <mesh castShadow material={glass}>
            <sphereGeometry args={[0.033, 12, 10]} />
          </mesh>
          <mesh material={soot} scale={0.8}>
            <sphereGeometry args={[0.033, 10, 8]} />
          </mesh>
          <mesh position={[0, 0.042, 0]} material={stub}>
            <cylinderGeometry args={[0.008, 0.011, 0.006, 8]} />
          </mesh>
        </group>
      ))}
      {/* a bent carbon thread stub + platinum fleck on top */}
      <group position={[-0.07, 0.098, -0.06]} rotation={[0, 0.7, 1.35]}>
        <mesh material={carbon}>
          <torusGeometry args={[0.012, 0.0016, 5, 10, Math.PI * 1.3]} />
        </mesh>
      </group>
    </group>
  )
}

/** Edison timed his burn tests — the bench carries the instrument that
 *  measured them. Brass pocket watch in a tilted stand, hour/minute hands
 *  frozen with the room's wall clock at the theatrical 10:08 pose — and
 *  a small second hand that actually TICKS (5 beats a second, one
 *  revolution a minute), the way a verge watch does. */
export function PocketWatch() {
  const brass = useStd('#b08d57', 0.85, 0.32)
  const brassDark = useStd('#8a6a34', 0.8, 0.42)
  const wood = useStd('#5a3f24', 0, 0.72)
  const dial = useStd('#f3ecd8', 0, 0.85)
  const blued = useStd('#2c3038', 0.4, 0.5)
  const secondHand = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    if (secondHand.current && !motionPref.reduced) {
      // 5 stepped beats per second, one full revolution per minute
      const beats = Math.floor(clock.elapsedTime * 5)
      secondHand.current.rotation.z = -(beats % 300) * ((Math.PI * 2) / 300)
    }
  })
  return (
    <group position={[0.78, 1.0, 0.5]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.014, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.05, 0.058, 0.014, 14]} />
      </mesh>
      <mesh position={[0, 0.042, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.008, 0.013, 0.055, 8]} />
      </mesh>
      <group position={[0, 0.098, 0.005]} rotation={[-0.44, 0, 0]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.033, 0.033, 0.01, 20]} />
        </mesh>
        <mesh position={[0, 0, 0.006]} material={dial}>
          <cylinderGeometry args={[0.027, 0.027, 0.002, 20]} />
        </mesh>
        {/* hands at 10:08, matching the wall clock */}
        <group rotation={[0, 0, -2.4]}>
          <mesh position={[0.009, 0, 0.0075]} material={blued}>
            <boxGeometry args={[0.019, 0.0032, 0.001]} />
          </mesh>
        </group>
        <group rotation={[0, 0, -1.25]}>
          <mesh position={[0, 0.011, 0.0075]} material={blued}>
            <boxGeometry args={[0.0028, 0.023, 0.001]} />
          </mesh>
        </group>
        {/* ticking second hand — the bench's living clock */}
        <group ref={secondHand}>
          <mesh position={[0, 0.012, 0.0085]} material={blued}>
            <boxGeometry args={[0.0014, 0.026, 0.0008]} />
          </mesh>
        </group>
        <mesh position={[0, -0.038, 0]} material={brassDark}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.007, 10]} />
        </mesh>
        <mesh position={[0, -0.048, 0]} material={brassDark}>
          <torusGeometry args={[0.0055, 0.0015, 6, 12]} />
        </mesh>
      </group>
    </group>
  )
}

/** Matches by the pump — burners and the sealing torch are lit by hand. */
export function Matchbox1879() {
  const sleeve = useStd('#8a5a2e', 0, 0.8)
  const tray = useStd('#a87840', 0, 0.85)
  const striker = useStd('#3a322c', 0, 0.95)
  const wood2 = useStd('#d8c8a0', 0, 0.85)
  const char = useStd('#2a2622', 0, 0.9)
  return (
    <group position={[-0.55, 1.0, -0.48]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.021, 0]} material={sleeve} castShadow>
        <boxGeometry args={[0.096, 0.024, 0.06]} />
      </mesh>
      <mesh position={[0.05, 0.02, 0]} material={striker}>
        <boxGeometry args={[0.004, 0.019, 0.054]} />
      </mesh>
      <mesh position={[-0.014, 0.022, 0]} material={tray}>
        <boxGeometry args={[0.068, 0.018, 0.054]} />
      </mesh>
      {[-0.012, 0.006].map((z, i) => (
        <mesh key={i} position={[-0.014, 0.0331, z]} rotation={[0, 0, Math.PI / 2]} material={wood2}>
          <cylinderGeometry args={[0.0021, 0.0021, 0.048, 6]} />
        </mesh>
      ))}
      {/* one burnt match dropped on the bench */}
      <group position={[-0.085, 0.004, 0.05]} rotation={[0, -0.6, 0]}>
        <mesh material={char}>
          <cylinderGeometry args={[0.0021, 0.0021, 0.048, 6]} />
        </mesh>
        <mesh position={[0, 0.001, 0.026]} material={char}>
          <sphereGeometry args={[0.0033, 8, 6]} />
        </mesh>
      </group>
    </group>
  )
}

/** Small bench vise bolted at the bench's right end — the 1879 lamp work
 *  was pliers-and-solder work, and the bench finally owns the tools. */
export function BenchVise() {
  const iron = useStd('#3a3d42', 0.7, 0.5)
  const ironDark = useStd('#2c2e32', 0.65, 0.55)
  const steel = useStd('#9a9ea4', 0.85, 0.32)
  return (
    <group position={[1.22, 1.0, 0.0]} rotation={[0, -0.2, 0]}>
      <mesh position={[0, 0.008, 0]} material={ironDark} castShadow>
        <boxGeometry args={[0.15, 0.016, 0.11]} />
      </mesh>
      {/* body + fixed jaw */}
      <mesh position={[-0.03, 0.05, 0]} material={iron} castShadow>
        <boxGeometry args={[0.08, 0.075, 0.075]} />
      </mesh>
      <mesh position={[0.022, 0.058, 0]} material={iron}>
        <boxGeometry args={[0.014, 0.06, 0.07]} />
      </mesh>
      {/* slide bar + moveable jaw, opened a few turns */}
      <mesh position={[0.038, 0.05, 0]} material={steel}>
        <boxGeometry args={[0.09, 0.016, 0.03]} />
      </mesh>
      <mesh position={[0.072, 0.058, 0]} material={iron}>
        <boxGeometry args={[0.014, 0.06, 0.07]} />
      </mesh>
      {/* clamp screw + tommy bar */}
      <mesh position={[0.115, 0.048, 0]} rotation={[0, 0, Math.PI / 2]} material={steel}>
        <cylinderGeometry args={[0.008, 0.008, 0.045, 10]} />
      </mesh>
      <mesh position={[0.128, 0.048, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={ironDark}>
        <cylinderGeometry args={[0.003, 0.003, 0.07, 6]} />
      </mesh>
      {/* anvil disc on the shoulder */}
      <mesh position={[-0.062, 0.092, 0]} material={steel}>
        <cylinderGeometry args={[0.014, 0.016, 0.006, 12]} />
      </mesh>
    </group>
  )
}

/** Pliers and a flat file lying by the vise. */
export function HandTools() {
  const iron = useStd('#4a4d52', 0.7, 0.5)
  const grip = useStd('#7a3a2c', 0, 0.65)
  const fileSteel = useStd('#8d9196', 0.8, 0.38)
  const tang = useStd('#6a4a2c', 0, 0.75)
  return (
    <group>
      {/* pliers, half-open, lying flat */}
      <group position={[1.02, 1.002, 0.1]} rotation={[0, 0.4, 0]}>
        {[0.16, -0.16].map((s, i) => (
          <group key={i} rotation={[Math.PI / 2, 0, s + 1.35]}>
            <mesh position={[0, 0.045, 0]} material={iron} castShadow>
              <boxGeometry args={[0.012, 0.1, 0.008]} />
            </mesh>
            <mesh position={[0, -0.05, 0]} material={grip}>
              <boxGeometry args={[0.014, 0.08, 0.01]} />
            </mesh>
          </group>
        ))}
        <mesh material={iron}>
          <cylinderGeometry args={[0.006, 0.006, 0.016, 8]} />
        </mesh>
      </group>
      {/* flat file leaning toward the bench edge */}
      <group position={[1.16, 1.006, 0.46]} rotation={[0, -0.6, 0.015]}>
        <mesh material={fileSteel} castShadow>
          <boxGeometry args={[0.11, 0.006, 0.016]} />
        </mesh>
        <mesh position={[-0.068, 0.004, 0]} rotation={[0, 0, 0.12]} material={tang}>
          <boxGeometry args={[0.05, 0.012, 0.02]} />
        </mesh>
      </group>
    </group>
  )
}

/** One open reference volume beside the book stack — reading while
 *  working. Two splayed covers, page blocks, a ribbon. */
export function OpenBook() {
  const cover = useStd('#5c4a38', 0, 0.8)
  const pages = useStd('#efe6d2', 0, 0.95)
  const ribbon = useStd('#8a3a2c', 0, 0.85)
  return (
    <group position={[-1.22, 1.0, 0.12]} rotation={[0, 0.75, 0]}>
      {/* two covers, opened flat with a slight splay */}
      <mesh position={[-0.072, 0.008, 0]} rotation={[0, 0.08, 0]} material={cover} castShadow>
        <boxGeometry args={[0.145, 0.008, 0.19]} />
      </mesh>
      <mesh position={[0.072, 0.008, 0]} rotation={[0, -0.08, 0]} material={cover} castShadow>
        <boxGeometry args={[0.145, 0.008, 0.19]} />
      </mesh>
      {/* open page blocks */}
      <mesh position={[-0.068, 0.014, 0.002]} rotation={[0, 0.08, 0]} material={pages}>
        <boxGeometry args={[0.13, 0.007, 0.17]} />
      </mesh>
      <mesh position={[0.068, 0.014, 0.002]} rotation={[0, -0.08, 0]} material={pages}>
        <boxGeometry args={[0.13, 0.007, 0.17]} />
      </mesh>
      {/* ribbon bookmark trailing off the page */}
      <mesh position={[0.05, 0.019, 0.1]} rotation={[0, 0.35, 0]} material={ribbon}>
        <boxGeometry args={[0.012, 0.002, 0.08]} />
      </mesh>
    </group>
  )
}

/** Bench wear: two lamp scorch rings near the base and an ink blot by
 *  the notebook — months of experiments leave marks. */
export function BenchWear() {
  return (
    <group>
      <mesh position={[0.2, 1.0015, 0.28]} rotation={[-Math.PI / 2, 0, 0.7]}>
        <circleGeometry args={[0.05, 16]} />
        <meshStandardMaterial color="#4a4032" roughness={1} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh position={[-0.14, 1.0018, 0.36]} rotation={[-Math.PI / 2, 0, -0.4]}>
        <circleGeometry args={[0.032, 14]} />
        <meshStandardMaterial color="#4a4032" roughness={1} transparent opacity={0.24} depthWrite={false} />
      </mesh>
      {/* ink blot with a nib drag */}
      <mesh position={[0.6, 1.0015, 0.02]} rotation={[-Math.PI / 2, 0, 0.9]}>
        <circleGeometry args={[0.014, 12]} />
        <meshStandardMaterial color="#20242e" roughness={0.4} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <mesh position={[0.632, 1.0015, 0.065]} rotation={[-Math.PI / 2, 0, 0.9]}>
        <planeGeometry args={[0.004, 0.05]} />
        <meshStandardMaterial color="#20242e" roughness={0.4} transparent opacity={0.32} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ── Night visitor ────────────────────────────────────────────

/** A moth drawn to the glowing lamp once the room goes dark (31 Dec 1879
 *  demonstration). Lazily orbits the envelope with fluttering wings and
 *  fades away the moment the light dies. Medium+ quality only. */
export function NightMoth() {
  const mid = useQualityAtLeast(1)
  const root = useRef<THREE.Group>(null!)
  const wingL = useRef<THREE.Mesh>(null!)
  const wingR = useRef<THREE.Mesh>(null!)
  const fade = useRef(0)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#332c22',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  )

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    // Quality stepped down to 'low': this component returns null and the
    // ref never binds — bail out instead of throwing (an exception here
    // would kill the whole R3F frame loop for every callback after us).
    const g = root.current
    if (!g) return
    const st = useExplorer.getState()
    const want =
      mid && (st.nightMode || st.demonstration || atmos.demo > 0.45) && st.powered && !st.broken && st.entered ? 1 : 0
    fade.current = damp(fade.current, want, 2.2, dt)
    g.visible = fade.current > 0.02
    if (!g.visible) return
    mat.opacity = 0.85 * fade.current
    const t = clock.elapsedTime
    // lazy orbit, drifting closer to and away from the light — a
    // living night detail, but a motion-sensitive visitor should not
    // be hunted by one: hold position, wings still, when reduced.
    const still = motionPref.reduced
    const a = still ? 0.9 : t * 0.85
    const r = still ? 0.42 : 0.42 + Math.sin(t * 0.43) * 0.1
    if (!still) {
      g.position.set(Math.cos(a) * r, 1.55 + Math.sin(t * 1.9) * 0.13, Math.sin(a) * r * 0.75)
      g.rotation.y = -a + Math.PI / 2
      g.rotation.z = Math.sin(t * 2.2) * 0.16
      const flap = Math.sin(t * 24)
      if (wingL.current) wingL.current.rotation.z = flap * 0.85
      if (wingR.current) wingR.current.rotation.z = -flap * 0.85
    } else {
      g.position.set(Math.cos(a) * r, 1.55, Math.sin(a) * r * 0.75)
      g.rotation.y = -a + Math.PI / 2
    }
  })

  if (!mid) return null
  return (
    <group ref={root} visible={false}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <capsuleGeometry args={[0.0035, 0.012, 3, 6]} />
      </mesh>
      <mesh ref={wingL} position={[0.013, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
        <planeGeometry args={[0.026, 0.015]} />
      </mesh>
      <mesh ref={wingR} position={[-0.013, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
        <planeGeometry args={[0.026, 0.015]} />
      </mesh>
    </group>
  )
}
