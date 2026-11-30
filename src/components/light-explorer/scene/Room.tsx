'use client'

/**
 * Laboratory room — plank floor, walls with baseboards & picture rail,
 * window with day/night states + volumetric-style light shaft + drifting
 * dust, framed engraving, chalkboard, wall clock, ceiling beam, the
 * wooden workbench & shelf and a hanging oil work lamp. Warm, light,
 * historical by day — and the whole rig swings to night with one shared
 * dusk factor (night toggle or the 31 Dec 1879 demonstration).
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { useExplorer, liveSim, liveTrials } from '@/lib/explorer-store'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import {
  makeChalkboardTexture,
  makeEngravingTexture,
  makeEdisonOctoberNoteTexture,
  makePlankGrainTexture,
  makeSoftDiscTexture,
} from '@/lib/scene-textures'

/** Shared day/night atmosphere amount (0 = day, 1 = 31 Dec 1879 night). */
export const atmos = { demo: 0 }

const DAY_BG = new THREE.Color('#f2e8d4')
const NIGHT_BG = new THREE.Color('#181d29')
const FACTORY_BG = new THREE.Color('#24221f')

// WindowView day/night endpoint colors — hoisted so the per-frame
// day→night blend never allocates (was 4 × new THREE.Color per frame).
const WIN_EMISSIVE_DAY = new THREE.Color('#fff3d8')
const WIN_EMISSIVE_NIGHT = new THREE.Color('#0e131c')
const WIN_TINT_DAY = new THREE.Color('#dfe6ea')
const WIN_TINT_NIGHT = new THREE.Color('#20293a')

/** Slow dust drift — sink + sideways wander (shared by both dust fields
 *  of the window shaft). Module scope so the frame loop allocates no
 *  closures. */
function driftDust(geo: THREE.BufferGeometry, dt: number, t: number) {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) - dt * 0.018
    pos.setY(i, y < 0.03 ? 2.6 : y)
    pos.setX(i, pos.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.006)
  }
  pos.needsUpdate = true
}

/** One kettle-steam wisp: rise-and-renew loop, ~7 s, the furnace draft
 *  carries it higher. Module scope — zero per-frame allocations. */
function steamWisp(ref: THREE.Sprite, t: number, fk: number, phase: number) {
  const k = (t * 0.14 + phase) % 1
  ref.position.set(
    0.25 + Math.sin(t * 1.1 + phase * 9) * 0.012,
    1.32 + k * (0.24 + fk * 0.5),
    0.05 + Math.cos(t * 0.9 + phase * 7) * 0.01,
  )
  ref.scale.setScalar(0.05 + k * (0.09 + fk * 0.12))
}

function useWood(color: string, rough = 0.82) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02 }),
    [color, rough],
  )
}

// ── Floor ────────────────────────────────────────────────────

/** Wide-board oak floor — period boards run ONE way, long and staggered
 *  (the old 13-row grid of near-square tiles read as a tiled floor).
 *  16 columns × 2–3 butt-jointed segments each, one instanced draw, with
 *  a shared grain texture + per-board tone jitter. */
function PlankFloor() {
  const subfloor = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#6a5238', roughness: 1 }),
    [],
  )
  const { mat, count } = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.9,
      metalness: 0.02,
      map: makePlankGrainTexture(),
    })
    // 16 columns × up to 3 segments (some boards run the full depth)
    return { mat, count: 16 * 3 }
  }, [])

  const ref = useRef<THREE.InstancedMesh>(null!)

  useEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    let i = 0
    // Deterministic layout: each column splits the 9.36 m depth into
    // staggered board runs with visible butt joints.
    for (let ix = 0; ix < 16; ix++) {
      const x = -6.4 + ix * 0.8
      const dark = ix % 5 === 3
      const jitter = 0.9 + ((ix * 7) % 9) / 30
      // seams land differently per column (staggered joints)
      const seamA = -3.6 + 2.6 + (((ix * 37) % 17) / 17) * 3.4
      const seamB = seamA + 2.9 + (((ix * 53) % 13) / 13) * 2.2
      const cuts = [-3.6, seamA, seamB, 5.76]
      for (let s = 0; s < 3; s++) {
        const z0 = cuts[s]
        const z1 = cuts[s + 1]
        const len = z1 - z0
        if (len <= 0.2) continue // degenerate sliver — skip the instance
        dummy.position.set(x, 0.006 + (ix % 2) * 0.001, (z0 + z1) / 2)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, len)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        color.set('#9c7b52').multiplyScalar((dark ? 0.82 : 1) * jitter)
        mesh.setColorAt(i, color)
        i++
      }
    }
    mesh.count = i
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, 0, 1.08]} receiveShadow material={subfloor}>
        <planeGeometry args={[12.8, 9.36]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} material={mat} receiveShadow>
        {/* unit board scaled per instance along z (grain texture tiles 2×) */}
        <boxGeometry args={[0.77, 0.012, 1]} />
      </instancedMesh>
    </group>
  )
}

// ── Window & light shaft ─────────────────────────────────────

function WindowView() {
  const glass = useRef<THREE.MeshStandardMaterial>(null!)
  const lamps = useRef<THREE.Group>(null!)
  const lampMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffc06e',
        emissive: new THREE.Color('#ffb45e'),
        emissiveIntensity: 2,
        transparent: true,
        opacity: 0,
      }),
    [],
  )
  const groundMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1a2029', transparent: true, opacity: 0 }),
    [],
  )
  const moonMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#e9eef6',
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [],
  )
  const starMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: makeSoftDiscTexture(),
        color: '#dfe8f4',
        size: 0.03,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  )
  // Soft halo around the moon (night only) and the glowing lamp's
  // reflection living in the window glass (night + powered) — two cheap
  // additive sprites that make the glass feel like real glass.
  const moonGlowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#dfe8f4',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )
  const reflMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#ffc98a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const demo = atmos.demo
    if (glass.current) {
      glass.current.emissive.copy(WIN_EMISSIVE_DAY).lerp(WIN_EMISSIVE_NIGHT, demo)
      glass.current.emissiveIntensity = THREE.MathUtils.lerp(1.15, 0.07, demo)
      glass.current.color.copy(WIN_TINT_DAY).lerp(WIN_TINT_NIGHT, demo)
      // the pane itself becomes glass at night — the night sky group
      // (moon, stars, houses) lives just behind it and was previously
      // fully occluded by the opaque pane
      glass.current.opacity = THREE.MathUtils.lerp(1, 0.2, demo)
    }
    if (lamps.current) {
      lamps.current.visible = demo > 0.02
      lampMat.opacity = demo
      lampMat.emissiveIntensity = 2.4
      groundMat.opacity = demo * 0.9
      moonMat.opacity = demo * 0.95
      moonGlowMat.opacity = demo * 0.3
      // stars twinkle individually via size pulse; base opacity follows night
      starMat.opacity = demo * 0.85
    }
    // the lit lamp reflects faintly in the window pane once the room
    // itself has gone dark — brightness-scaled, gone the moment it dies
    const st = useExplorer.getState()
    reflMat.opacity =
      demo * (st.powered && !st.broken && st.entered ? Math.min(0.4, 0.08 + liveSim.brightness * 0.38) : 0)
    if (stars.current) {
      // gentle size breathing so the sky feels alive (one shared pulse is
      // enough at this scale — per-star phase would need a shader)
      const t = clock.elapsedTime
      stars.current.scale.setScalar(1 + Math.sin(t * 1.7) * 0.06)
      stars.current.rotation.z += dt * 0.002
    }
  })

  const starGeo = useMemo(() => {
    const n = 30
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      // scattered across the sky visible through the window opening
      arr[i * 3] = 0.2 + Math.random() * 1.8
      arr[i * 3 + 1] = 1.6 + Math.random() * 1.7
      arr[i * 3 + 2] = -4.55 - Math.random() * 0.5
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])
  const stars = useRef<THREE.Points>(null!)

  const distant = useMemo(
    () =>
      [
        [0.55, 1.25, -3.75],
        [0.9, 1.32, -4.1],
        [1.3, 1.22, -3.85],
        [1.7, 1.3, -4.2],
        [2.0, 1.24, -3.9],
        [0.3, 1.3, -4.05],
        [1.1, 1.35, -4.35],
      ] as [number, number, number][],
    [],
  )

  return (
    <group>
      {/* window pane — blown-out daylight paper by day; at night it
          turns into real glass (transparent) so the moon, stars and the
          distant lit houses behind it show through */}
      <mesh position={[1.1, 2.1, -3.18]}>
        <planeGeometry args={[1.5, 1.3]} />
        <meshStandardMaterial
          ref={glass}
          color="#dfe6ea"
          emissive="#fff3d8"
          emissiveIntensity={1.15}
          transparent
          opacity={1}
        />
      </mesh>
      {/* the lamp's reflection hugging the glass (night + powered) */}
      <sprite position={[0.52, 1.72, -3.15]} material={reflMat} scale={0.55} />
      {/* muntins */}
      <mesh position={[1.1, 2.1, -3.16]}>
        <boxGeometry args={[1.54, 0.035, 0.02]} />
        <meshStandardMaterial color="#8a6a44" roughness={0.7} />
      </mesh>
      <mesh position={[1.1, 2.1, -3.16]}>
        <boxGeometry args={[0.035, 1.34, 0.02]} />
        <meshStandardMaterial color="#8a6a44" roughness={0.7} />
      </mesh>
      {/* distant night grounds + lamps (31 Dec 1879) */}
      <group ref={lamps} visible={false}>
        {/* moon high in the window's slice of sky */}
        <mesh position={[0.62, 2.82, -4.85]} material={moonMat}>
          <circleGeometry args={[0.075, 20]} />
        </mesh>
        <mesh position={[0.585, 2.845, -4.849]} material={moonMat}>
          <circleGeometry args={[0.018, 10]} />
        </mesh>
        <mesh position={[0.66, 2.79, -4.849]} material={moonMat}>
          <circleGeometry args={[0.012, 10]} />
        </mesh>
        <sprite position={[0.62, 2.82, -4.83]} material={moonGlowMat} scale={0.52} />
        <points ref={stars} geometry={starGeo} material={starMat} />
        <mesh position={[1.1, 0.02, -4.2]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
          <planeGeometry args={[10, 2.4]} />
        </mesh>
        {distant.map((p, i) => (
          <group key={i} position={p}>
            <mesh material={lampMat}>
              <sphereGeometry args={[0.028, 10, 8]} />
            </mesh>
            {/* post reaches the night ground (used to float ~13 cm) */}
            <mesh position={[0, -0.75, 0]}>
              <cylinderGeometry args={[0.008, 0.011, 1.5, 6]} />
              <meshStandardMaterial color="#0c0f14" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/** Fake volumetric shaft from the window + dust motes drifting inside it.
 *  Low quality mode keeps the (static, cheap) shaft quads but drops the
 *  per-frame CPU dust simulation entirely. High quality adds a second,
 *  denser dust field so 'premium' genuinely looks denser. */
function LightShaft() {
  const mid = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const shaftMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: makeSoftDiscTexture(),
        color: '#ffe9bf',
        transparent: true,
        opacity: 0.085,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  )
  const dustMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: makeSoftDiscTexture(),
        color: '#fff2d0',
        size: 0.026,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  )

  // Dust volume inside the shaft (window → floor pool near the bench).
  const dustGeo = useMemo(() => {
    const n = 54
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const t = Math.random()
      // lerp along the shaft, spread across its cross-section
      const cx = 1.1 + (0.15 - 1.1) * t
      const cy = 2.5 + (0.06 - 2.5) * t
      const cz = -3.05 + (0.2 + 3.05) * t
      const spread = 0.22 + t * 0.55
      arr[i * 3] = cx + (Math.random() - 0.5) * spread
      arr[i * 3 + 1] = cy + (Math.random() - 0.5) * spread * 0.6
      arr[i * 3 + 2] = cz + (Math.random() - 0.5) * spread
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])

  // High-tier second field — different seed/spread, same material.
  const dustGeoB = useMemo(() => {
    const n = 40
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const t = Math.random()
      const cx = 1.1 + (0.15 - 1.1) * t
      const cy = 2.5 + (0.06 - 2.5) * t
      const cz = -3.05 + (0.2 + 3.05) * t
      const spread = 0.3 + t * 0.7
      arr[i * 3] = cx + (Math.random() - 0.5) * spread
      arr[i * 3 + 1] = cy + (Math.random() - 0.5) * spread * 0.6
      arr[i * 3 + 2] = cz + (Math.random() - 0.5) * spread
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])

  const dust = useRef<THREE.Points>(null!)
  const dustB = useRef<THREE.Points>(null!)
  const group = useRef<THREE.Group>(null!)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const day = 1 - atmos.demo
    group.current.visible = day > 0.05
    if (!mid) return
    const shimmer = motionPref.reduced ? 1 : 1 + Math.sin(state.clock.elapsedTime * 0.7) * 0.06
    shaftMat.opacity = 0.085 * day * shimmer
    dustMat.opacity = 0.38 * day
    // slow drift: sink + sideways wander (shared by both dust fields)
    // — suspended entirely for reduced-motion visitors (the shaft and
    // its motes stay visible, just still)
    if (motionPref.reduced) return
    driftDust(dustGeo, dt, state.clock.elapsedTime)
    if (high) driftDust(dustGeoB, dt, state.clock.elapsedTime)
    if (dust.current) dust.current.visible = day > 0.05
    if (dustB.current) dustB.current.visible = day > 0.05
  })

  return (
    <group ref={group}>
      {/* three stacked quads along the shaft give a soft volumetric read */}
      {[
        { p: [0.62, 1.28, -1.42] as const, r: [-0.72, 0.24, 0.1] as const, s: [0.62, 3.1] as const },
        { p: [1.05, 1.3, -1.35] as const, r: [-0.72, 0.24, 0.1] as const, s: [0.72, 3.2] as const },
        { p: [1.48, 1.32, -1.28] as const, r: [-0.72, 0.24, 0.1] as const, s: [0.62, 3.1] as const },
      ].map((q, i) => (
        <mesh key={i} position={[...q.p]} rotation={[...q.r]} material={shaftMat}>
          <planeGeometry args={[...q.s]} />
        </mesh>
      ))}
      {mid && <points ref={dust} geometry={dustGeo} material={dustMat} />}
      {high && <points ref={dustB} geometry={dustGeoB} material={dustMat} />}
    </group>
  )
}

/** High-tier premium touch: fine glittering motes suspended in the
 *  daylight shaft (GPU-driven points, no CPU sim). Fades out with the
 *  sun like the rest of the shaft. */
function ShaftSparkles() {
  const high = useQualityAtLeast(2)
  const g = useRef<THREE.Group>(null!)
  useFrame(() => {
    if (g.current) g.current.visible = 1 - atmos.demo > 0.05
  })
  if (!high) return null
  return (
    <group ref={g}>
      <Sparkles
        count={34}
        scale={[2.0, 2.6, 2.8]}
        position={[0.85, 1.3, -1.5]}
        size={2.4}
        speed={motionPref.reduced ? 0 : 0.22}
        opacity={0.4}
        color="#ffedc8"
        noise={1.1}
      />
    </group>
  )
}

// ── Wall dressing ────────────────────────────────────────────

/** Framed technical engraving hanging on the side wall. */
function WallEngraving() {
  const paper = useMemo(() => makeEngravingTexture(), [])
  const frame = useWood('#5a3f26', 0.6)
  const liner = useWood('#c8b28a', 0.8)
  return (
    <group position={[-3.36, 2.3, 1.35]} rotation={[0, Math.PI / 2, 0]}>
      <mesh material={frame}>
        <boxGeometry args={[0.66, 0.84, 0.035]} />
      </mesh>
      <mesh position={[0, 0, 0.02]} material={liner}>
        <planeGeometry args={[0.6, 0.78]} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.54, 0.72]} />
        <meshStandardMaterial map={paper} roughness={0.9} />
      </mesh>
    </group>
  )
}

/** Slate chalkboard with formulas — now STANDS on the floor against the
 *  back wall, tilted slightly back like a real leaning slate (it used to
 *  hang at 2 m with nothing holding it up). */
function Chalkboard() {
  const slate = useMemo(() => makeChalkboardTexture(), [])
  const frame = useWood('#6a4a2c', 0.65)
  const chalk = useWood('#e8e4d8', 0.9)
  const felt = useWood('#4a4540', 0.95)
  return (
    <group position={[-1.75, 0.6025, -3.06]} rotation={[-0.05, 0.06, 0]}>
      <mesh material={frame} castShadow>
        <boxGeometry args={[1.5, 1.12, 0.045]} />
      </mesh>
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[1.4, 1.02]} />
        <meshStandardMaterial map={slate} roughness={0.95} />
      </mesh>
      {/* half-wiped chalk smudge — the board is reused, never clean */}
      <mesh position={[0.3, 0.1, 0.029]} rotation={[0, 0, -0.25]}>
        <planeGeometry args={[0.42, 0.13]} />
        <meshStandardMaterial color="#f0efe8" roughness={1} transparent opacity={0.07} depthWrite={false} />
      </mesh>
      {/* chalk ledge */}
      <mesh position={[0, -0.585, 0.05]} material={frame}>
        <boxGeometry args={[1.5, 0.035, 0.09]} />
      </mesh>
      {/* chalk stick on the ledge — resting ON it (was sunk 12 mm in) */}
      <mesh position={[0.42, -0.5425, 0.05]} rotation={[0, 0.4, 0]} material={chalk}>
        <cylinderGeometry args={[0.008, 0.008, 0.05, 8]} />
      </mesh>
 {/* felt eraser with a wood back */}
      <mesh position={[-0.38, -0.552, 0.05]} rotation={[0, -0.12, 0]} material={frame}>
        <boxGeometry args={[0.13, 0.03, 0.055]} />
      </mesh>
      <mesh position={[-0.38, -0.569, 0.05]} rotation={[0, -0.12, 0]} material={felt}>
        <boxGeometry args={[0.13, 0.008, 0.055]} />
      </mesh>
    </group>
  )
}

/** Round wall clock with slowly moving hands. */
function WallClock() {
  const face = useWood('#efe6d2', 0.85)
  const rim = useWood('#4f3520', 0.55)
  const hourHand = useRef<THREE.Group>(null!)
  const minuteHand = useRef<THREE.Group>(null!)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // theatrical time: 10:08-ish, minute hand creeps visibly
    // (frozen at the composed pose for reduced-motion visitors)
    const minute = motionPref.reduced ? -1.25 : -t * 0.0085 - 1.25
    const hour = motionPref.reduced ? -2.4 : -t * 0.0007 - 2.4
    if (minuteHand.current) minuteHand.current.rotation.z = minute
    if (hourHand.current) hourHand.current.rotation.z = hour
  })

  return (
    <group position={[2.75, 2.55, -3.1]}>
      {/* rim — cylinder axis rotated to face out of the wall */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rim}>
        <cylinderGeometry args={[0.24, 0.24, 0.05, 28]} />
      </mesh>
      {/* face — circleGeometry already faces +z */}
      <mesh position={[0, 0, 0.028]} material={face}>
        <circleGeometry args={[0.215, 28]} />
      </mesh>
      {/* 12 / 3 / 6 / 9 tick marks */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin((i * Math.PI) / 2) * 0.185, Math.cos((i * Math.PI) / 2) * 0.185, 0.03]}
          rotation={[0, 0, -i * (Math.PI / 2)]}
        >
          <boxGeometry args={[0.012, 0.045, 0.002]} />
          <meshStandardMaterial color="#3a3020" roughness={0.7} />
        </mesh>
      ))}
      <group ref={hourHand} position={[0, 0, 0.032]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.014, 0.1, 0.004]} />
          <meshStandardMaterial color="#2c2620" roughness={0.6} />
        </mesh>
      </group>
      <group ref={minuteHand} position={[0, 0, 0.036]}>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[0.01, 0.15, 0.004]} />
          <meshStandardMaterial color="#2c2620" roughness={0.6} />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]}>
        <cylinderGeometry args={[0.012, 0.012, 0.008, 10]} />
        <meshStandardMaterial color="#b08d57" metalness={0.8} roughness={0.35} />
      </mesh>
    </group>
  )
}

// ── Furniture ────────────────────────────────────────────────

function Workbench() {
  const top = useWood('#9a6b3f')
  const leg = useWood('#7a5330')
  const dark = useWood('#5f3f24')
  return (
    <group>
      {/* top */}
      <mesh position={[0, 0.96, 0]} castShadow receiveShadow material={top}>
        <boxGeometry args={[2.7, 0.08, 1.15]} />
      </mesh>
      {/* apron */}
      <mesh position={[0, 0.86, 0]} material={dark}>
        <boxGeometry args={[2.5, 0.12, 1.0]} />
      </mesh>
      {/* legs */}
      {[
        [-1.22, -0.42],
        [1.22, -0.42],
        [-1.22, 0.42],
        [1.22, 0.42],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.44, z]} castShadow material={leg}>
          <boxGeometry args={[0.09, 0.88, 0.09]} />
        </mesh>
      ))}
      {/* stretchers between legs */}
      <mesh position={[0, 0.28, -0.42]} material={dark}>
        <boxGeometry args={[2.36, 0.05, 0.05]} />
      </mesh>
      <mesh position={[0, 0.28, 0.42]} material={dark}>
        <boxGeometry args={[2.36, 0.05, 0.05]} />
      </mesh>
      <mesh position={[-1.22, 0.28, 0]} material={dark}>
        <boxGeometry args={[0.05, 0.05, 0.79]} />
      </mesh>
      <mesh position={[1.22, 0.28, 0]} material={dark}>
        <boxGeometry args={[0.05, 0.05, 0.79]} />
      </mesh>
      {/* saw nicks on the top edge: thin darker strip */}
      <mesh position={[0, 0.921, 0.576]} material={dark}>
        <boxGeometry args={[2.7, 0.018, 0.008]} />
      </mesh>
    </group>
  )
}

/** Wooden workshop stool tucked by the bench end. */
function Stool() {
  const wood = useWood('#7a5330')
  const dark = useWood('#5f3f24')
  return (
    <group position={[1.85, 0, 0.55]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.52, 0]} castShadow material={wood}>
        <cylinderGeometry args={[0.17, 0.15, 0.035, 18]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.11, 0.26, Math.sin(a) * 0.11]} castShadow material={dark} rotation={[Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16]}>
            <cylinderGeometry args={[0.016, 0.02, 0.52, 8]} />
          </mesh>
        )
      })}
      {/* foot ring */}
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={dark}>
        <torusGeometry args={[0.105, 0.008, 6, 20]} />
      </mesh>
    </group>
  )
}

function Shelf() {
  const plank = useWood('#8a6238')
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e8f0ee',
        roughness: 0.1,
        transmission: 0.7,
        thickness: 0.02,
        transparent: true,
        opacity: 0.55,
      }),
    [],
  )
  // Shelf top surface: group y 0.06 + plank center 2.72 + half 0.0175 =
  // world 2.7975. Prop bottoms are set to rest exactly on it — several
  // jars used to sit a few millimetres sunk INTO the plank and the box
  // floated 2 cm above it.
  const TOP = 2.7375 // local y of the plank's top face
  return (
    // moved left: the old right end (x 0.5 world) physically clipped the
    // window's top frame member (frame spans x 0.315…1.885)
    <group position={[-0.55, 0.06, -3.02]}>
      <mesh position={[0, 2.72, 0]} castShadow material={plank}>
        <boxGeometry args={[1.35, 0.035, 0.24]} />
      </mesh>
      {/* support blocks under the shelf ends */}
      <mesh position={[-0.6, 2.66, -0.07]} material={plank}>
        <boxGeometry args={[0.045, 0.09, 0.18]} />
      </mesh>
      <mesh position={[0.6, 2.66, -0.07]} material={plank}>
        <boxGeometry args={[0.045, 0.09, 0.18]} />
      </mesh>
      <mesh position={[-0.45, TOP + 0.065, 0]} material={glass}>
        <cylinderGeometry args={[0.05, 0.05, 0.13, 14]} />
      </mesh>
      <mesh position={[-0.45, TOP + 0.138, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.016, 14]} />
        <meshStandardMaterial color="#b08d57" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[-0.18, TOP + 0.055, 0]} material={glass}>
        <cylinderGeometry args={[0.062, 0.055, 0.11, 14]} />
      </mesh>
      <mesh position={[0.14, TOP + 0.06, 0]}>
        <boxGeometry args={[0.16, 0.12, 0.1]} />
        <meshStandardMaterial color="#5c4a38" roughness={0.8} />
      </mesh>
      {/* extra jar with contents */}
      <mesh position={[0.42, TOP + 0.06, 0.01]} material={glass}>
        <cylinderGeometry args={[0.045, 0.045, 0.12, 14]} />
      </mesh>
      <mesh position={[0.42, TOP + 0.038, 0.01]}>
        <cylinderGeometry args={[0.038, 0.038, 0.05, 14]} />
        <meshStandardMaterial color="#7a6a3a" roughness={0.9} />
      </mesh>
    </group>
  )
}

// ── Atmosphere: cast-iron stove ──────────────────────────────

/** Kerosene work lamp hanging over the bench — the workshop's own warm
 *  light while the Edison lamp is dark. By day it burns quietly; at
 *  night (toggle or demonstration) its flame and pool of light carry
 *  the room, the way 1904's hanging work lamp carries that workshop.
 *  The cord climbs past the beam line and reads as tied to unseen
 *  joists — the diorama stays open for top-down inspections. */
function HangingOilLamp() {
  const brass = useWood('#b08d57', 0.4)
  const tin = useWood('#8f8878', 0.45)
  const fount = useWood('#6e5a34', 0.5)
  const chimney = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e8eef0',
        roughness: 0.15,
        metalness: 0,
        transparent: true,
        opacity: 0.28,
      }),
    [],
  )
  const flameMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffc06e',
        transparent: true,
        opacity: 0.85,
        toneMapped: false,
      }),
    [],
  )
  const flame = useRef<THREE.Mesh>(null!)
  const light = useRef<THREE.PointLight>(null!)
  // Damped day→night burn — emissive mirrors 1904's hanging lamp
  // (0.85 → 2.1) and the point light follows (0.55 → 1.7).
  const burn = useRef(0.85)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const night = st.nightMode || st.demonstration
    burn.current = MathUtils.damp(burn.current, night ? 2.1 : 0.85, 2.2, dt)
    // small twin-voice flicker keeps the flame alive (held still for
    // reduced-motion visitors)
    const t = clock.elapsedTime
    const flicker = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 7.3) * 0.05 + Math.sin(t * 12.1 + 0.7) * 0.03
    if (flame.current) flame.current.scale.y = flicker
    if (light.current) light.current.intensity = burn.current * 0.81 * flicker
  })

  return (
    <group position={[-0.55, 0, 0.15]}>
      {/* cord up to unseen joists (beam plane is y 4.06, z −1.1 / 1.7 —
          this hangs between them, so nothing is pierced) */}
      <mesh position={[0, 3.46, 0]} material={tin}>
        <cylinderGeometry args={[0.006, 0.006, 1.66, 6]} />
      </mesh>
      {/* cord grip + ceiling hook look */}
      <mesh position={[0, 2.66, 0]} material={brass}>
        <cylinderGeometry args={[0.014, 0.02, 0.05, 10]} />
      </mesh>
      {/* tin reflector shade — a work lamp, not a parlor lamp */}
      <mesh position={[0, 2.56, 0]} material={tin} castShadow>
        <cylinderGeometry args={[0.17, 0.06, 0.11, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 2.615, 0]} material={tin}>
        <sphereGeometry args={[0.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* brass burner collar under the shade */}
      <mesh position={[0, 2.5, 0]} material={brass}>
        <cylinderGeometry args={[0.028, 0.034, 0.045, 12]} />
      </mesh>
      {/* glass chimney */}
      <mesh position={[0, 2.585, 0]} material={chimney}>
        <cylinderGeometry args={[0.032, 0.045, 0.15, 12, 1, true]} />
      </mesh>
      {/* the flame itself — slightly egg-shaped, flicker-scaled */}
      <mesh ref={flame} position={[0, 2.565, 0]} material={flameMat}>
        <capsuleGeometry args={[0.007, 0.016, 4, 8]} />
      </mesh>
      {/* brass fount (kerosene reservoir) below the burner */}
      <mesh position={[0, 2.45, 0]} material={fount} castShadow>
        <cylinderGeometry args={[0.05, 0.038, 0.09, 14]} />
      </mesh>
      <mesh position={[0, 2.408, 0]} material={brass}>
        <torusGeometry args={[0.042, 0.007, 8, 16]} />
      </mesh>
      {/* warm pool of light over the bench */}
      <pointLight
        ref={light}
        position={[0, 2.42, 0]}
        color="#ffb45e"
        distance={7}
        decay={1.8}
        intensity={0.45}
      />
    </group>
  )
}

/** The trials-game bake flame — an actual fire working on the stove's
 *  burner lid while the Filament Trials card holds the furnace feed.
 *  Mounted ONLY while the card is open (scene probes, taken without the
 *  card, never see it); its size/light follow the damped furnace heat so
 *  the room visibly answers the visitor's hand. Zero cost when closed. */
function FurnaceFlame() {
  const group = useRef<THREE.Group>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff9d4d',
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      }),
    [],
  )
  const heat = useRef(0)
  const cold = useMemo(() => new THREE.Color('#ff7a2e'), [])
  const hot = useMemo(() => new THREE.Color('#ffd070'), [])
  const tmp = useMemo(() => new THREE.Color(), [])
  // ember flecks — six additive sparks cycling up off the flame tip
  const sparkMats = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5].map(
        () =>
          new THREE.SpriteMaterial({
            map: makeSoftDiscTexture(),
            color: '#ffcf82',
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0,
            toneMapped: false,
          }),
      ),
    [],
  )
  const sparks = useRef<(THREE.Sprite | null)[]>([null, null, null, null, null, null])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    heat.current = MathUtils.damp(heat.current, liveTrials.furnace, 5, dt)
    const k = heat.current
    const t = clock.elapsedTime
    const still = motionPref.reduced
    const fl = still ? 1 : 1 + Math.sin(t * 13) * 0.14 + Math.sin(t * 21) * 0.09
    // pilot flicker at zero feed → working furnace flame at full feed
    const s = 0.22 + k * 0.9
    group.current.scale.set(s * (still ? 1 : 1 + Math.sin(t * 17) * 0.06), s * fl, s)
    mat.color.copy(tmp.copy(cold).lerp(hot, k))
    mat.opacity = 0.4 + k * 0.55
    light.current.intensity = (0.25 + k * 1.7) * fl
    light.current.color.copy(mat.color)
    // sparks rise only once the feed is actually working (k > ~0.4)
    const sparkK = Math.max(0, (k - 0.4) / 0.6)
    for (let i = 0; i < 6; i++) {
      const sp = sparks.current[i]
      if (!sp) continue
      sp.visible = sparkK > 0.02 && !still
      if (sp.visible) {
        const p = (t * (0.9 + i * 0.17) + i / 6) % 1
        sparkMats[i].opacity = (1 - p) * 0.7 * sparkK
        sp.position.set(
          Math.sin(t * 3.1 + i * 2.4) * 0.05 * p,
          0.1 + p * 0.34,
          Math.cos(t * 2.6 + i * 1.8) * 0.04 * p,
        )
        sp.scale.setScalar(0.011 + (1 - p) * 0.012)
      }
    }
  })

  return (
    <group ref={group} position={[-0.1, 1.18, 0.03]}>
      <mesh material={mat}>
        <coneGeometry args={[0.042, 0.17, 8]} />
      </mesh>
      <pointLight
        ref={light}
        position={[0.12, 0.12, 0.12]}
        color="#ff9d4d"
        intensity={0}
        distance={2.6}
        decay={2}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <sprite
          key={i}
          ref={(el) => {
            sparks.current[i] = el
          }}
          material={sparkMats[i]}
          visible={false}
        />
      ))}
    </group>
  )
}

/** Potbelly stove in the back-left corner — the warm heart of any 1879
 *  workshop. Flickering ember glow behind grate bars, a live ember light,
 *  stovepipe up through the ceiling, kettle on the plate, wood pile and
 *  ash bucket beside it. Ember strength rises with the night atmosphere —
 *  and while the opt-in Filament Trials game holds the furnace feed, the
 *  whole stove answers: grate flares white, ember light triples and an
 *  actual bake flame works on the burner lid. */
export function Stove() {
  // Reactive game gate: the bake flame only EXISTS while the trials card
  // is open, so scene probes (taken without the card) never see it.
  const trialsOn = useExplorer((s) => s.trialsGameOn)
  const iron = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#33363b', metalness: 0.6, roughness: 0.55 }),
    [],
  )
  const ironDark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#26282c', metalness: 0.55, roughness: 0.6 }),
    [],
  )
  const brass = useWood('#b08d57', 0.4)
  const logMat = useWood('#6e4e2e', 0.9)
  const logEnd = useWood('#a8845a', 0.95)
  const bucket = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4a4e54', metalness: 0.7, roughness: 0.45 }),
    [],
  )

  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff8a2e',
        transparent: true,
        opacity: 0.75,
        toneMapped: false,
      }),
    [],
  )
  const emberLight = useRef<THREE.PointLight>(null!)
  const glow = useRef<THREE.Mesh>(null!)

  // Filament-Trials furnace response — while the opt-in game's bake
  // loop holds the feed, the stove flares from cozy ember to a working
  // carbonization furnace (grate goes white-orange, light doubles, the
  // body itself heats). Damped so release lets it settle like real coals.
  // Zero new geometry: existing emissive/light/scale channels only.
  const furnaceSm = useRef(0)
  const emberCold = useMemo(() => new THREE.Color('#ff7a2e'), [])
  const emberHot = useMemo(() => new THREE.Color('#ffd9a0'), [])
  const glowCold = useMemo(() => new THREE.Color('#ff8a2e'), [])
  const glowHot = useMemo(() => new THREE.Color('#ffe9b8'), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])

  // Kettle steam — two lazy wisps looping above the spout (medium+
  // quality, like the window dust). The kettle is always on the stove;
  // the workshop never fully sleeps.
  const mid = useQualityAtLeast(1)
  const steamMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#f2ede2',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  const steamA = useRef<THREE.Sprite>(null!)
  const steamB = useRef<THREE.Sprite>(null!)

  useFrame(({ clock }, rawDt) => {
    const t = clock.elapsedTime
    const still = motionPref.reduced
    // two incommensurate flicker voices + night boost
    // (reduced motion: calm mid values, no flicker, no rising wisps)
    const fl = still
      ? 1
      : 1 +
        Math.sin(t * 9.2) * 0.09 +
        Math.sin(t * 15.7 + 1.3) * 0.06 +
        Math.sin(t * 3.1) * 0.05
    const night = 1 + atmos.demo * 0.75
    // the game's furnace feed, smoothed in AND out (writers just set the
    // target; a release settles like real coals, a card close goes cold)
    furnaceSm.current = MathUtils.damp(
      furnaceSm.current,
      liveTrials.furnace,
      5,
      Math.min(rawDt, 0.1),
    )
    const fk = furnaceSm.current
    if (emberLight.current) {
      emberLight.current.intensity = (0.62 + fk * 2.6) * fl * night
      emberLight.current.color.copy(tmpColor.copy(emberCold).lerp(emberHot, fk))
    }
    if (glow.current) {
      glowMat.opacity =
        (still ? 0.62 : 0.62 + 0.16 * Math.sin(t * 7.7 + 0.6)) *
          Math.min(1, 0.55 + atmos.demo * 0.5) +
        fk * 0.38
      glowMat.color.copy(tmpColor.copy(glowCold).lerp(glowHot, fk))
      // the grate light swells as the charge climbs toward white heat
      glow.current.scale.setScalar(1 + fk * 0.7)
    }
    if (steamA.current && steamB.current) {
      steamMat.opacity = 0.11 * (still ? 1 : 0.8 + 0.2 * Math.sin(t * 2.3))
      if (!still) {
        steamWisp(steamA.current, t, fk, 0)
        steamWisp(steamB.current, t, fk, 0.5)
      }
    }
  })

  return (
    <group position={[-2.6, 0, -2.6]} rotation={[0, Math.PI / 4, 0]}>
      {/* legs + ash pan base */}
      {[
        [-0.16, -0.16],
        [0.16, -0.16],
        [-0.16, 0.16],
        [0.16, 0.16],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.11, z]} castShadow material={ironDark}>
          <cylinderGeometry args={[0.024, 0.03, 0.22, 8]} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, 0]} material={ironDark}>
        <boxGeometry args={[0.42, 0.03, 0.42]} />
      </mesh>
      {/* potbelly body: drum + bulge + shoulders */}
      <mesh position={[0, 0.42, 0]} castShadow material={iron}>
        <cylinderGeometry args={[0.2, 0.22, 0.3, 18]} />
      </mesh>
      <mesh position={[0, 0.72, 0]} scale={[1, 0.86, 1]} castShadow material={iron}>
        <sphereGeometry args={[0.29, 20, 16]} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow material={iron}>
        <cylinderGeometry args={[0.15, 0.2, 0.24, 18]} />
      </mesh>
      {/* top plate + rims */}
      <mesh position={[0, 1.135, 0]} castShadow material={ironDark}>
        <cylinderGeometry args={[0.21, 0.17, 0.035, 18]} />
      </mesh>
      <mesh position={[0, 1.16, 0]} material={ironDark}>
        <torusGeometry args={[0.085, 0.014, 8, 20]} />
      </mesh>
      {/* burner lid disk (slightly ajar look via two tones) */}
      <mesh position={[0, 1.155, 0]} material={iron}>
        <cylinderGeometry args={[0.075, 0.075, 0.012, 16]} />
      </mesh>
      {/* door: ring + grate bars + ember glow behind */}
      <mesh position={[0, 0.68, 0.262]} rotation={[Math.PI / 2, 0, 0]} material={ironDark}>
        <cylinderGeometry args={[0.13, 0.13, 0.035, 20]} />
      </mesh>
      <mesh ref={glow} position={[0, 0.68, 0.252]} material={glowMat}>
        <circleGeometry args={[0.1, 18]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.62 + i * 0.06, 0.282]} material={ironDark}>
          <boxGeometry args={[0.2, 0.012, 0.01]} />
        </mesh>
      ))}
      {/* door hinge + latch knob */}
      <mesh position={[0.128, 0.62, 0.268]} material={ironDark}>
        <sphereGeometry args={[0.016, 8, 6]} />
      </mesh>
      <mesh position={[-0.128, 0.74, 0.268]} material={brass}>
        <sphereGeometry args={[0.014, 8, 6]} />
      </mesh>
      {/* damper handle on the pipe collar */}
      <mesh position={[0.1, 1.24, 0.06]} rotation={[0, 0, 0.7]} material={ironDark}>
        <boxGeometry args={[0.11, 0.008, 0.008]} />
      </mesh>
      {/* stovepipe up through the ceiling + collar — extended to the
          wall top so it no longer stops mid-air just below the beams */}
      <mesh position={[0, 2.715, 0]} castShadow material={ironDark}>
        <cylinderGeometry args={[0.07, 0.07, 3.17, 12]} />
      </mesh>
      <mesh position={[0, 4.13, 0]} material={iron}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 12]} />
      </mesh>
      <mesh position={[0, 1.27, 0]} material={iron}>
        <cylinderGeometry args={[0.085, 0.085, 0.05, 12]} />
      </mesh>
      {/* kettle on the top plate — seated ON the plate face (was floating
          2.6 cm above it: group y had ignored the body's local offset) */}
      <group position={[0.16, 1.1488, 0.05]} scale={0.75}>
        <mesh position={[0, 0.07, 0]} castShadow material={ironDark}>
          <cylinderGeometry args={[0.075, 0.09, 0.13, 14]} />
        </mesh>
        <mesh position={[0, 0.145, 0]} material={iron}>
          <cylinderGeometry args={[0.045, 0.07, 0.035, 12]} />
        </mesh>
        <mesh position={[0.1, 0.15, 0]} rotation={[0, 0, -0.5]} material={iron}>
          <cylinderGeometry args={[0.008, 0.011, 0.1, 6]} />
        </mesh>
        <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]} material={iron}>
          <torusGeometry args={[0.05, 0.006, 6, 14, Math.PI]} />
        </mesh>
      </group>
      {/* lazy steam above the kettle spout */}
      {mid && (
        <>
          <sprite ref={steamA} position={[0.25, 1.32, 0.05]} material={steamMat} scale={0.06} />
          <sprite ref={steamB} position={[0.25, 1.44, 0.05]} material={steamMat} scale={0.1} />
        </>
      )}
      {/* the trials-game bake flame — mounted only while the card is open */}
      {trialsOn && <FurnaceFlame />}
      {/* ember light spilling from the grate */}
      <pointLight
        ref={emberLight}
        position={[0.15, 0.7, 0.45]}
        color="#ff7a2e"
        intensity={0.6}
        distance={3.4}
        decay={1.9}
      />
      {/* wood pile beside the stove */}
      <group position={[-0.55, 0.05, 0.72]} rotation={[0, 0.5, 0]}>
        {[
          [0, 0, 0, 0.06],
          [0.035, 0.055, 0.1, -0.12],
          [-0.03, 0.055, -0.08, 0.2],
          [0.01, 0.105, 0.02, 0.02],
        ].map(([x, y, z, r], i) => (
          <group key={i} position={[x, y, z]} rotation={[Math.PI / 2 + r, 0, r * 2]}>
            <mesh castShadow material={logMat}>
              <cylinderGeometry args={[0.032, 0.028, 0.34, 8]} />
            </mesh>
            <mesh position={[0, 0.172, 0]} material={logEnd}>
              <cylinderGeometry args={[0.032, 0.032, 0.004, 8]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* ash bucket */}
      <group position={[0.52, 0, 0.34]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.07, 0]} castShadow material={bucket}>
          <cylinderGeometry args={[0.095, 0.075, 0.14, 12]} />
        </mesh>
        <mesh position={[0, 0.145, 0]} material={bucket}>
          <torusGeometry args={[0.095, 0.006, 6, 16]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={bucket}>
          <torusGeometry args={[0.085, 0.004, 5, 12, Math.PI]} />
        </mesh>
        {/* ash heap */}
        <mesh position={[0, 0.135, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshStandardMaterial color="#8d8880" roughness={1} />
        </mesh>
      </group>
    </group>
  )
}

// ── Root ─────────────────────────────────────────────────────

export default function Room({ factoryView }: { factoryView: boolean }) {
  const wall = useWood('#e6d9bf', 0.95)
  const wallSide = useWood('#ded0b4', 0.95)
  const trim = useWood('#b89a6a', 0.85)
  const beam = useWood('#4a3421', 0.8)
  const frameMat = useWood('#8a6a44', 0.7)
  const demo = useExplorer((s) => s.demonstration)
  const nightMode = useExplorer((s) => s.nightMode)

  // Damped atmosphere value shared by lights/window/shaft/stove — the
  // night toggle and the 31 Dec 1879 demonstration both drive it, so
  // the whole room swings as one slow dusk (1879 keeps its own warm
  // day paper tone and its own deep night blue; no 1904 colors).
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    atmos.demo = MathUtils.damp(atmos.demo, demo || nightMode ? 1 : 0, 1.6, dt)
    const scene = state.scene
    const bg = (scene.background as THREE.Color | null) ?? DAY_BG.clone()
    bg.copy(factoryView ? FACTORY_BG : DAY_BG).lerp(NIGHT_BG, atmos.demo)
    scene.background = bg
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(bg)
  })

  return (
    <group>
      <PlankFloor />
      {/* back wall segments around the window opening (x 0.35..1.85, y 1.45..2.75) */}
      <mesh position={[-2.825, 2.1, -3.2]} receiveShadow material={wall}>
        <boxGeometry args={[6.35, 4.2, 0.12]} />
      </mesh>
      <mesh position={[3.925, 2.1, -3.2]} receiveShadow material={wall}>
        <boxGeometry args={[4.15, 4.2, 0.12]} />
      </mesh>
      <mesh position={[1.1, 0.725, -3.2]} receiveShadow material={wall}>
        <boxGeometry args={[1.5, 1.45, 0.12]} />
      </mesh>
      <mesh position={[1.1, 3.475, -3.2]} receiveShadow material={wall}>
        <boxGeometry args={[1.5, 1.45, 0.12]} />
      </mesh>
      {/* window frame */}
      <mesh position={[0.35, 2.1, -3.16]} material={frameMat}>
        <boxGeometry args={[0.07, 1.38, 0.1]} />
      </mesh>
      <mesh position={[1.85, 2.1, -3.16]} material={frameMat}>
        <boxGeometry args={[0.07, 1.38, 0.1]} />
      </mesh>
      <mesh position={[1.1, 1.45, -3.16]} material={frameMat}>
        <boxGeometry args={[1.57, 0.07, 0.1]} />
      </mesh>
      <mesh position={[1.1, 2.75, -3.16]} material={frameMat}>
        <boxGeometry args={[1.57, 0.07, 0.1]} />
      </mesh>
      {/* window sill */}
      <mesh position={[1.1, 1.395, -3.08]} material={trim} castShadow>
        <boxGeometry args={[1.66, 0.045, 0.16]} />
      </mesh>
      {/* canvas roller shade — partially lowered, the way a working
          window is left; pull cords reach the sill */}
      <mesh position={[1.1, 2.845, -3.1]} rotation={[0, 0, Math.PI / 2]} material={trim} castShadow>
        <cylinderGeometry args={[0.032, 0.032, 1.6, 14]} />
      </mesh>
      <mesh position={[1.1, 2.755, -3.085]}>
        <planeGeometry args={[1.58, 0.17]} />
        <meshStandardMaterial color="#e2d5b2" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {[
        [0.42, 1.1],
        [1.78, 1.1],
      ].map(([x], i) => (
        <mesh key={i} position={[x, 2.08, -3.06]} material={frameMat}>
          <cylinderGeometry args={[0.004, 0.004, 1.46, 6]} />
        </mesh>
      ))}
      {!factoryView && <WindowView />}
      {/* side wall */}
      <mesh position={[-3.4, 2.1, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={wallSide}>
        <planeGeometry args={[8, 4.2]} />
      </mesh>
      {/* baseboards */}
      <mesh position={[0, 0.09, -3.12]} material={trim}>
        <boxGeometry args={[10.4, 0.18, 0.04]} />
      </mesh>
      <mesh position={[-3.36, 0.09, 0.5]} rotation={[0, Math.PI / 2, 0]} material={trim}>
        <boxGeometry args={[7.9, 0.18, 0.04]} />
      </mesh>
      {/* picture rail */}
      <mesh position={[0, 3.05, -3.11]} material={trim}>
        <boxGeometry args={[10.4, 0.07, 0.05]} />
      </mesh>
      <mesh position={[-3.37, 3.05, 0.5]} rotation={[0, Math.PI / 2, 0]} material={trim}>
        <boxGeometry args={[7.9, 0.07, 0.05]} />
      </mesh>
      {/* exposed ceiling beam */}
      <mesh position={[0, 4.06, -1.1]} material={beam} castShadow>
        <boxGeometry args={[10.4, 0.22, 0.16]} />
      </mesh>
      <mesh position={[0, 4.06, 1.7]} material={beam} castShadow>
        <boxGeometry args={[10.4, 0.22, 0.16]} />
      </mesh>
      <Workbench />
      {!factoryView && (
        <>
          <WallEngraving />
          <PinnedNotes />
          <Chalkboard />
          <WallClock />
          <LightShaft />
          <ShaftSparkles />
          <HangingOilLamp />
          <Stool />
          <Shelf />
          <Stove />
          <GlowDust />
        </>
      )}
    </group>
  )
}

// ── Atmosphere: wall notes & lamp dust ─────────────────────

/** October cotton-thread sketch and notebook readings, pinned beside the engraving. */
function PinnedNotes() {
  const noteA = useMemo(() => makeEdisonOctoberNoteTexture(0), [])
  const noteB = useMemo(() => makeEdisonOctoberNoteTexture(1), [])
  const paperA = useMemo(
    () => new THREE.MeshStandardMaterial({ map: noteA, roughness: 0.92 }),
    [noteA],
  )
  const paperB = useMemo(
    () => new THREE.MeshStandardMaterial({ map: noteB, roughness: 0.92 }),
    [noteB],
  )
  const pin = useWood('#8a6a3a', 0.35)
  return (
    <group>
      <group position={[-3.372, 2.24, 0.32]} rotation={[0, Math.PI / 2, 0.035]}>
        <mesh material={paperA}>
          <planeGeometry args={[0.155, 0.195]} />
        </mesh>
        <mesh position={[0, 0.086, 0.004]} material={pin}>
          <sphereGeometry args={[0.006, 8, 6]} />
        </mesh>
      </group>
      <group position={[-3.372, 2.32, 0.62]} rotation={[0, Math.PI / 2, -0.05]}>
        <mesh material={paperB}>
          <planeGeometry args={[0.15, 0.19]} />
        </mesh>
        <mesh position={[0, 0.084, 0.004]} material={pin}>
          <sphereGeometry args={[0.006, 8, 6]} />
        </mesh>
      </group>
    </group>
  )
}

/** Motes hanging in the air around the lamp — they only read once the
 *  lamp itself is the room's light source (night + powered). Medium+
 *  quality only, like the window-shaft dust; high quality adds a second
 *  denser ring. */
function GlowDust() {
  const mid = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: makeSoftDiscTexture(),
        color: '#ffd9a0',
        size: 0.02,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  )
  const geo = useMemo(() => {
    const n = 26
    return makeRing(n)
  }, [])
  // High-tier second ring — wider, different seed, same material.
  const geoB = useMemo(() => {
    const n = 20
    return makeRing(n, 0.45, 0.95)
  }, [])
  const pts = useRef<THREE.Points>(null!)
  const ptsB = useRef<THREE.Points>(null!)

  useFrame(({ clock }) => {
    const st = useExplorer.getState()
    const t = clock.elapsedTime
    const still = motionPref.reduced
    const strength =
      atmos.demo * (st.powered && !st.broken ? 0.1 + liveSim.brightness * 0.22 : 0)
    mat.opacity = strength
    if (pts.current) {
      pts.current.visible = strength > 0.01
      if (!still) pts.current.rotation.y = t * 0.045
    }
    if (ptsB.current) {
      ptsB.current.visible = strength > 0.01
      if (!still) ptsB.current.rotation.y = -t * 0.032 // counter-rotating ring
    }
  })

  if (!mid) return null
  return (
    <>
      <points ref={pts} geometry={geo} material={mat} />
      {high && <points ref={ptsB} geometry={geoB} material={mat} />}
    </>
  )
}

/** Glow-dust ring generator — motes scattered in a loose cylinder
 *  around the lamp (rMin/rMax shape the ring). */
function makeRing(n: number, rMin = 0.28, rMax = 0.7): THREE.BufferGeometry {
  const arr = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2
    const r = rMin + Math.random() * (rMax - rMin)
    arr[i * 3] = Math.cos(a) * r
    arr[i * 3 + 1] = 1.15 + Math.random() * 0.85
    arr[i * 3 + 2] = Math.sin(a) * r * 0.8
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
  return g
}
