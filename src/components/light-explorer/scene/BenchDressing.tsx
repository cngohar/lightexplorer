'use client'

import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { makeNotebookPageTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { useBenchMaterial } from './bench-materials'

const damp = MathUtils.damp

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

// ── Small bench props ────────────────────────────────────────

function GlassFlask({ scale = 1, tint = '#dfe9ea' }: { scale?: number; tint?: string }) {
  const quality = useQualityRank()
  const mat = usePropGlass(tint, { transmission: 0.8, opacity: 0.55, roughness: 0.08 })
  const liquid = useBenchMaterial('#8fae7a', 0, 0.3)
  const flaskRef = useRef<THREE.Group>(null)
  const liquidRef = useRef<THREE.Mesh>(null)
  const slosh = useRef({ angle: 0, vel: 0 })

  useFrame((_, rawDt) => {
    if (quality === 0 || motionPref.reduced) return
    const dt = Math.min(rawDt, 0.06)
    const s = slosh.current
    if (Math.abs(s.angle) > 1e-4 || Math.abs(s.vel) > 1e-4) {
      s.vel += (-85 * s.angle - 5.5 * s.vel) * dt
      s.angle += s.vel * dt
      if (flaskRef.current) flaskRef.current.rotation.z = s.angle * 0.28
      if (liquidRef.current) {
        liquidRef.current.rotation.z = -s.angle * 1.15
        liquidRef.current.position.x = Math.sin(s.angle) * 0.006
      }
    }
  })

  const segs = quality === 2 ? 22 : quality === 1 ? 16 : 12
  return (
    <group
      ref={flaskRef}
      scale={scale}
      onPointerOver={(e) => {
        if (quality > 0 && !motionPref.reduced) {
          e.stopPropagation()
          slosh.current.vel += 0.55
        }
      }}
      onPointerDown={(e) => {
        if (quality > 0 && !motionPref.reduced) {
          e.stopPropagation()
          slosh.current.vel = 1.4
        }
      }}
    >
      <mesh position={[0, 0.05, 0]} material={mat}>
        <sphereGeometry args={[0.05, segs, Math.round(segs * 0.75)]} />
      </mesh>
      {/* liquid fill — fully inside the bulb (it used to poke through
          the flask bottom by 14 mm and read as a green bulge) */}
      <mesh ref={liquidRef} position={[0, 0.032, 0]} scale={[1, 0.85, 1]} material={liquid}>
        <sphereGeometry args={[0.032, Math.max(10, segs - 2), 10]} />
      </mesh>
      <mesh position={[0, 0.125, 0]} material={mat}>
        <cylinderGeometry args={[0.014, 0.02, 0.06, Math.max(8, segs - 4)]} />
      </mesh>
      {quality >= 1 && (
        <mesh position={[0, 0.155, 0]} rotation-x={Math.PI / 2} material={mat}>
          <torusGeometry args={[0.0155, 0.0025, 6, segs]} />
        </mesh>
      )}
    </group>
  )
}

export function Glassware() {
  const tray = useBenchMaterial('#7a5330')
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
  const b1 = useBenchMaterial('#7d6a54', 0, 0.85)
  const b2 = useBenchMaterial('#5c6e6a', 0, 0.85)
  const b3 = useBenchMaterial('#8a5a33', 0, 0.85)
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
  const cover = useBenchMaterial('#4a3526', 0, 0.8)
  const pages = useBenchMaterial('#efe6d2', 0, 0.95)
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

  const onClick = (e: { delta: number; stopPropagation: () => void }) => {
    e.stopPropagation()
    if (e.delta > 2) return
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    st.setPanel('notebook')
  }
  return (
    <group position={[0.42, 1.0, 0.4]} rotation={[0, -0.35, 0]} onClick={onClick} onPointerOver={(e) => { hovered.current = true; setSceneCursor(e, 'pointer') }} onPointerOut={(e) => { hovered.current = false; setSceneCursor(e, 'grab') }}>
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
  const brass = useBenchMaterial('#b08d57', 0.8, 0.4)
  const ink = useBenchMaterial('#1c1a26', 0, 0.25)
  const feather = useBenchMaterial('#e8e2d2', 0, 0.9)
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
  const copper = useBenchMaterial('#b87333', 0.8, 0.4)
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

// ── Spent trial lamp (storytelling) ──────────────────────────

/** One of Edison's failed trials: a soot-blackened globe lying on its
 *  side at the bench end, tip snapped off, leaving a soot ring on the
 *  wood. The bench keeps the memory of every lamp that didn't make it. */
export function SpentLamp() {
  const glass = usePropGlass('#8a8478', { transmission: 0.3, opacity: 0.62, roughness: 0.3, thickness: 0.03 })
  const soot = useBenchMaterial('#241f1a', 0, 0.95)
  const neck = useBenchMaterial('#8a857c', 0.1, 0.3)
  const stub = useBenchMaterial('#b0a890', 0, 0.4)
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
  const wickerDark = useBenchMaterial('#6a4e28', 0, 0.92)
  const wickerWall = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8a6a3c', roughness: 0.9, side: THREE.DoubleSide }),
    [],
  )
  const glass = usePropGlass('#5f5a52', { transmission: 0.25, opacity: 0.8, roughness: 0.32, thickness: 0.03 })
  const soot = useBenchMaterial('#241f1a', 0, 0.95)
  const stub = useBenchMaterial('#b0a890', 0, 0.4)
  const carbon = useBenchMaterial('#1c1712', 0.1, 0.7)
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
export function PocketWatch({ octoberTime = false }: { octoberTime?: boolean }) {
  const brass = useBenchMaterial('#b08d57', 0.85, 0.32)
  const brassDark = useBenchMaterial('#8a6a34', 0.8, 0.42)
  const wood = useBenchMaterial('#5a3f24', 0, 0.72)
  const dial = useBenchMaterial('#f3ecd8', 0, 0.85)
  const blued = useBenchMaterial('#2c3038', 0.4, 0.5)
  const secondHand = useRef<THREE.Group>(null!)
  const hourHand = useRef<THREE.Group>(null!)
  const minuteHand = useRef<THREE.Group>(null!)
  useFrame(({ clock }, dt) => {
    const target = (angle: number, to: number) => motionPref.reduced ? to : damp(angle, to, 7, Math.min(dt, 0.1))
    if (hourHand.current) hourHand.current.rotation.z = target(hourHand.current.rotation.z, octoberTime ? -Math.PI / 4 : Math.PI * (12 - 10 - 8 / 60) / 6)
    if (minuteHand.current) minuteHand.current.rotation.z = target(minuteHand.current.rotation.z, octoberTime ? -Math.PI : -8 * Math.PI / 30)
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
        <mesh rotation-x={Math.PI / 2} material={brass} castShadow>
          <cylinderGeometry args={[0.033, 0.033, 0.01, 20]} />
        </mesh>
        <mesh position={[0, 0, 0.006]} rotation-x={Math.PI / 2} material={dial}>
          <cylinderGeometry args={[0.027, 0.027, 0.002, 20]} />
        </mesh>
        {/* hands at 10:08, matching the wall clock */}
        <group ref={hourHand}>
          <mesh position={[0, 0.009, 0.0075]} material={blued}>
            <boxGeometry args={[0.0032, 0.019, 0.001]} />
          </mesh>
        </group>
        <group ref={minuteHand}>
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

export function Matchbox1879({ strike }: { strike: RefObject<number> }) {
  const sleeve = useBenchMaterial('#8a5a2e', 0, 0.8)
  const tray = useBenchMaterial('#a87840', 0, 0.85)
  const striker = useBenchMaterial('#3a322c', 0, 0.95)
  const wood2 = useBenchMaterial('#d8c8a0', 0, 0.85)
  const char = useBenchMaterial('#2a2622', 0, 0.9)
  const drawer = useRef<THREE.Group>(null)
  const flame = useRef<THREE.Group>(null)
  const smoke = useRef<THREE.Sprite>(null)
  const light = useRef<THREE.PointLight>(null)
  const haze = useMemo(() => makeSoftDiscTexture(), [])

  useFrame(({ clock }) => {
    if (!drawer.current || !flame.current || !smoke.current || !light.current) return
    const t = motionPref.reduced ? Infinity : (performance.now() - strike.current) / 1000
    drawer.current.position.x = -0.04 * MathUtils.smoothstep(t, 0, 0.16) * (1 - MathUtils.smoothstep(t, 0.69, 1.12))
    const burn = MathUtils.smoothstep(t, 0.18, 0.26) * (1 - MathUtils.smoothstep(t, 0.72, 0.98))
    const flicker = 1 + Math.sin(clock.elapsedTime * 27) * 0.11
    flame.current.visible = burn > 0.008
    flame.current.scale.set(0.78 + burn * 0.22, burn * flicker, 0.78 + burn * 0.22)
    flame.current.rotation.z = Math.sin(clock.elapsedTime * 20) * 0.12
    light.current.intensity = burn * flicker * 0.45
    const rise = MathUtils.smoothstep(t, 0.86, 2.1)
    smoke.current.visible = rise > 0 && rise < 1
    smoke.current.position.set(-0.098 + Math.sin(rise * 5) * 0.038, 0.031 + rise * 0.14, 0.067 - rise * 0.028)
    smoke.current.scale.set(0.03 + rise * 0.071, 0.051 + rise * 0.085, 1)
    smoke.current.material.opacity = Math.sin(rise * Math.PI) * 0.38
  })

  return (
    <group name="Matchbox" position={[-0.55, 1.0, -0.48]} rotation={[0, 0.35, 0]}>
      {[0.003, 0.032].map((y) => <mesh key={y} position-y={y} material={sleeve} castShadow>
        <boxGeometry args={[0.104, 0.006, 0.062]} />
      </mesh>)}
      {[-0.029, 0.029].map((z) => <mesh key={z} position={[0, 0.017, z]} material={z > 0 ? striker : sleeve}>
        <boxGeometry args={[0.104, 0.026, 0.005]} />
      </mesh>)}
      <group ref={drawer} name="Matchbox drawer">
        <mesh position={[-0.008, 0.009, 0]} material={tray}>
          <boxGeometry args={[0.087, 0.007, 0.05]} />
        </mesh>
        <mesh position={[-0.052, 0.017, 0]} material={tray}>
          <boxGeometry args={[0.005, 0.021, 0.05]} />
        </mesh>
        {[-0.015, 0, 0.014].map((z) => <group key={z} position={[-0.009, 0.015, z]}>
          <mesh rotation-z={Math.PI / 2} material={wood2}><cylinderGeometry args={[0.0021, 0.0021, 0.069, 6]} /></mesh>
          <mesh position-x={-0.033}><sphereGeometry args={[0.0034, 8, 6]} /><meshStandardMaterial color="#7e3827" /></mesh>
        </group>)}
      </group>
      {/* one burnt match dropped on the bench */}
      <group position={[-0.085, 0.004, 0.05]} rotation-y={-0.6}>
        <mesh rotation-x={Math.PI / 2} material={char}>
          <cylinderGeometry args={[0.0021, 0.0021, 0.048, 6]} />
        </mesh>
        <mesh position={[0, 0.001, 0.026]} material={char}>
          <sphereGeometry args={[0.0033, 8, 6]} />
        </mesh>
      </group>
      <group ref={flame} name="Match flame" position={[-0.099, 0.008, 0.071]} visible={false}>
        <mesh position-y={0.022} scale={[0.009, 0.025, 0.009]}>
          <sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffb052" transparent opacity={0.77} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position-y={0.011} scale={[0.005, 0.012, 0.005]}>
          <sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} />
        </mesh>
        <pointLight ref={light} position-y={0.025} color="#ffc878" intensity={0} distance={0.9} />
      </group>
      <sprite ref={smoke} name="Match smoke" visible={false}>
        <spriteMaterial map={haze} color="#b0b3ad" transparent opacity={0} depthWrite={false} />
      </sprite>
    </group>
  )
}

/** Small bench vise bolted at the bench's right end — the 1879 lamp work
 *  was pliers-and-solder work, and the bench finally owns the tools. */
export function BenchVise() {
  const iron = useBenchMaterial('#3a3d42', 0.7, 0.5)
  const ironDark = useBenchMaterial('#2c2e32', 0.65, 0.55)
  const steel = useBenchMaterial('#9a9ea4', 0.85, 0.32)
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
  const iron = useBenchMaterial('#4a4d52', 0.7, 0.5)
  const grip = useBenchMaterial('#7a3a2c', 0, 0.65)
  const fileSteel = useBenchMaterial('#8d9196', 0.8, 0.38)
  const tang = useBenchMaterial('#6a4a2c', 0, 0.75)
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
  const cover = useBenchMaterial('#5c4a38', 0, 0.8)
  const pages = useBenchMaterial('#efe6d2', 0, 0.95)
  const ribbon = useBenchMaterial('#8a3a2c', 0, 0.85)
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
  const quality = useQualityRank()
  const mid = quality >= 1
  const high = quality >= 2
  const root = useRef<THREE.Group>(null!)
  const wingL = useRef<THREE.Mesh>(null!)
  const wingR = useRef<THREE.Mesh>(null!)
  const fade = useRef(0)
  const startle = useRef(0)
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
      mid && (st.nightMode || st.demonstration) && st.powered && !st.broken && st.entered ? 1 : 0
    fade.current = damp(fade.current, want, 2.2, dt)
    startle.current = damp(startle.current, 0, 3.2, dt)
    g.visible = fade.current > 0.02
    if (!g.visible) return
    mat.opacity = 0.85 * fade.current
    const t = clock.elapsedTime
    // lazy orbit, drifting closer to and away from the light — a
    // living night detail, but a motion-sensitive visitor should not
    // be hunted by one: hold position, wings still, when reduced.
    const still = motionPref.reduced
    const a = still ? 0.9 : t * (0.85 + startle.current * 1.4)
    const r = still ? 0.42 : 0.42 + Math.sin(t * 0.43) * 0.1 + startle.current * 0.16
    if (!still) {
      g.position.set(Math.cos(a) * r, 1.55 + Math.sin(t * 1.9) * 0.13 + startle.current * 0.1, Math.sin(a) * r * 0.75)
      g.rotation.y = -a + Math.PI / 2
      g.rotation.z = Math.sin(t * 2.2) * 0.16
      const flap = Math.sin(t * (24 + startle.current * 16))
      if (wingL.current) wingL.current.rotation.z = flap * 0.85
      if (wingR.current) wingR.current.rotation.z = -flap * 0.85
    } else {
      g.position.set(Math.cos(a) * r, 1.55, Math.sin(a) * r * 0.75)
      g.rotation.y = -a + Math.PI / 2
    }
  })

  if (!mid) return null
  return (
    <group
      ref={root}
      visible={false}
      onPointerOver={() => {
        if (!motionPref.reduced) startle.current = 1
      }}
    >
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <capsuleGeometry args={[0.0035, 0.012, 3, 6]} />
      </mesh>
      {high && (
        <>
          <mesh position={[0.0022, 0.002, 0.01]} rotation={[0.4, 0, -0.35]} material={mat}>
            <cylinderGeometry args={[0.0005, 0.0005, 0.012, 4]} />
          </mesh>
          <mesh position={[-0.0022, 0.002, 0.01]} rotation={[0.4, 0, 0.35]} material={mat}>
            <cylinderGeometry args={[0.0005, 0.0005, 0.012, 4]} />
          </mesh>
        </>
      )}
      <mesh ref={wingL} position={[0.013, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
        <planeGeometry args={[0.026, 0.015]} />
      </mesh>
      <mesh ref={wingR} position={[-0.013, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
        <planeGeometry args={[0.026, 0.015]} />
      </mesh>
    </group>
  )
}
