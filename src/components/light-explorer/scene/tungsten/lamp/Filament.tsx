'use client'

/**
 * The four-arch tungsten filament chain, its support cage and the
 * lead-in wires. Arch layout constants are shared with the burnout
 * effects (fracture point).
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { makeRadialGlowTexture } from '@/lib/scene-textures'

const { damp, lerp } = MathUtils

import { filamentDeath, useGlassMaterial, useMetalMaterial } from './shared'
import { SaggingBridge, WireBetween, handMadeTube } from './primitives'

/**
 * The filament: FOUR SINGLE-ARCH sections in series — the whole point
 * of 1904. Non-ductile tungsten cannot curve gracefully like Edison's
 * horseshoe; it is a chain of rigid ∩ arches, clamped at every joint.
 * (Smithsonian: "four single-arch tungsten filaments in series".)
 *
 * Burnout is legible physics: brittle metal does not bend — it cracks.
 * Arch 2's left leg fractures near mid-leg: the stub below pivots at
 * its clamped foot, the arch above swings at its clamped apex, and the
 * gap opens with a white flash.
 */

// ── Arch chain layout (lamp-local space) ─────────────────────
export const Y_BOTTOM = 0.325
const ARCH_W = 0.05 // semicircle top width
const LEG_H = 0.055
export const Y_APEX = Y_BOTTOM + LEG_H + ARCH_W / 2 // 0.405
/** x of each arch's left leg; arches advance by width + joint gap. */
const ARCH_X0 = [-0.112, -0.054, 0.004, 0.062]
/** hand-made z wander per arch */
const ARCH_Z = [0.004, -0.003, 0.003, -0.004]

/** Full ∩ path for arch i (world/lamp-local points). */
export function archPath(i: number): [number, number, number][] {
  const x0 = ARCH_X0[i]
  const z = ARCH_Z[i]
  const x1 = x0 + ARCH_W
  const yl = Y_BOTTOM + LEG_H * 0.55 // top of straight leg run
  return [
    [x0, Y_BOTTOM, z],
    [x0, Y_BOTTOM + 0.02, z],
    [x0, yl, z],
    [x0 + 0.007, Y_APEX - 0.018, z],
    [x0 + ARCH_W / 2, Y_APEX, z],
    [x1 - 0.007, Y_APEX - 0.018, z],
    [x1, yl, z],
    [x1, Y_BOTTOM + 0.02, z],
    [x1, Y_BOTTOM, z],
  ]
}

// Fracture: arch index 1 (the second), left leg, 55% of the leg up.
const FRAC_ARCH = 1
const FRAC_Y = Y_BOTTOM + LEG_H * 0.55 // 0.355
const FX0 = ARCH_X0[FRAC_ARCH]
const FZ = ARCH_Z[FRAC_ARCH]
const F_APEX_X = FX0 + ARCH_W / 2
/** Fracture point (flash sprite lives here). */
export const F_POINT: [number, number, number] = [FX0, FRAC_Y, FZ]

// Stub geometry is expressed relative to its group origins so the
// recoil pivots read correctly. Shared constant arrays = stable memo
// identity (React Compiler-safe).
/** Stub: from the clamped foot up to the fracture. */
const STUB_PTS: [number, number, number][] = [
  [0, 0, 0],
  [0.0015, 0.014, 0],
  [0, 0.03, 0],
]
/** Upper remainder: fracture → apex → opposite foot (relative to apex). */
const UPPER_PTS: [number, number, number][] = [
  [-(ARCH_W / 2), FRAC_Y - Y_APEX, 0],
  [-(ARCH_W / 2), -0.024, 0],
  [0, 0, 0],
  [ARCH_W / 2, -0.024, 0],
  [ARCH_W / 2, -0.048, 0],
  [ARCH_W / 2, Y_BOTTOM - Y_APEX, 0],
]

export function TwTungstenFilament() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6a6d72',
        roughness: 0.44,
        metalness: 0.86,
        emissive: new THREE.Color('#000000'),
        toneMapped: false,
      }),
    [],
  )
  const flashTex = useMemo(
    () =>
      makeRadialGlowTexture('rgba(255,252,235,1)', 'rgba(255,210,130,0.5)', 'rgba(255,160,60,0)'),
    [],
  )
  const flashMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: flashTex,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [flashTex],
  )

  // Paste-extruded rod geometries — built once, deterministic wobble.
  const archGeos = useMemo(
    () =>
      [0, 2, 3].map((i) =>
        handMadeTube(archPath(i), 0.0042, { tubular: 26, radial: 8, jitter: 0.055, seed: 10 + i }),
      ),
    [],
  )
  const stubGeo = useMemo(
    () => handMadeTube(STUB_PTS, 0.0042, { tubular: 8, radial: 8, jitter: 0.05, seed: 31 }),
    [],
  )
  const upperGeo = useMemo(
    () => handMadeTube(UPPER_PTS, 0.0042, { tubular: 20, radial: 8, jitter: 0.055, seed: 32 }),
    [],
  )

  const groupRef = useRef<THREE.Group>(null!)
  const stubRef = useRef<THREE.Group>(null!)
  const upperRef = useRef<THREE.Group>(null!)
  const flashRef = useRef<THREE.Sprite>(null!)
  const sootA = useRef<THREE.Mesh>(null!)
  const sootB = useRef<THREE.Mesh>(null!)
  const wasBroken = useRef(false)
  const breakAt = useRef(0)
  /** Thermal state at the instant of failure — drives the afterglow. */
  const breakHeat = useRef(0)
  const white = useMemo(() => new THREE.Color(1, 1, 1), [])
  // Burnout blackens the metal at the failure point — tungsten oxide
  // and sputtered deposit turn the fresh-grey rod ends coal-dark.
  const sootMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17140f',
        roughness: 0.9,
        metalness: 0.1,
        transparent: true,
        opacity: 0,
      }),
    [],
  )

  // The lossy middle chunk: brittle tungsten does not shear cleanly —
  // a short fragment is ejected, falls glowing through the vacuum and
  // comes to rest on the envelope floor. It stays there until the
  // dead filament is swapped out.
  const fragRef = useRef<THREE.Group>(null!)
  const fragState = useRef({ t: -1, vy: 0, bounces: 0, settled: false })

  // Swap choreography (store: filamentSwap) — 'removing' sinks every
  // slot away, 'installing' pops the fresh chain back slot by slot.
  const removeK = useRef(0)
  const installT = useRef(0)
  const slotRefs = useRef<(THREE.Group | null)[]>([null, null, null, null])

  // Staggered ease-out-back pop per slot — a fresh rod is "placed",
  // overshooting a hair as the clamps take the load.
  const slotPop = (k: number): number => {
    const p = Math.min(1, Math.max(0, (installT.current - k * 0.17) / 0.26))
    if (p <= 0) return 0.0001
    const q = p - 1
    return Math.max(0.0001, 1 + 2.7 * q * q * q + 1.7 * q * q)
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const swap = st.filamentSwap

    if (st.broken && !wasBroken.current) {
      breakAt.current = clock.elapsedTime
      breakHeat.current = Math.max(liveSim.heat, 0.4)
      fragState.current = { t: -1, vy: 0, bounces: 0, settled: false }
      if (fragRef.current) {
        fragRef.current.position.set(F_POINT[0], F_POINT[1], F_POINT[2])
        fragRef.current.rotation.z = 0
      }
    }
    wasBroken.current = st.broken
    const sinceBreak = st.broken ? clock.elapsedTime - breakAt.current : Infinity

    // Thermal afterglow: incandescent tungsten keeps radiating for a
    // beat after the circuit dies — orange → deep red → dark.
    const cool = st.broken ? Math.exp(-sinceBreak * 1.55) : 0
    const emberHeat = breakHeat.current * cool
    const heat = st.broken ? emberHeat : liveSim.heat
    const glow = st.broken ? emberHeat * 0.55 : liveSim.brightness
    filamentDeath.glow = st.broken ? glow : 0
    filamentDeath.ember = st.broken ? emberHeat : 0
    const [r, g, b] = glowColorAt(heat)
    mat.emissive.setRGB(r, g, b)

    const flashK = st.broken && sinceBreak < 0.35 ? 1 - sinceBreak / 0.35 : 0
    if (flashK > 0) {
      mat.emissive.lerp(white, flashK * 0.85)
      mat.emissiveIntensity = flashK * 5.5
    } else {
      const flicker =
        heat > 0.5 && !motionPref.reduced
          ? 1 + Math.sin(clock.elapsedTime * 12.2) * 0.04 + Math.sin(clock.elapsedTime * 6.9) * 0.03
          : 1
      mat.emissiveIntensity = heat <= 0.03 ? 0 : (0.25 + glow * 3.4) * flicker
    }

    // Fracture recoil: the stub springs at its foot, the arch swings at
    // its clamped apex — and rings briefly like a struck tuning fork
    // (damped wobble). Brittle metal does not bend; it snaps and twangs.
    const recoil = st.broken ? 1 : 0
    const wobble =
      st.broken && !motionPref.reduced
        ? Math.sin(sinceBreak * 13) * 0.05 * Math.exp(-sinceBreak * 2.6)
        : 0
    if (stubRef.current) {
      stubRef.current.rotation.z = damp(stubRef.current.rotation.z, 0.52 * recoil, 7, dt)
      stubRef.current.rotation.x = damp(stubRef.current.rotation.x, 0.06 * recoil, 7, dt)
    }
    if (upperRef.current) {
      upperRef.current.rotation.z =
        damp(upperRef.current.rotation.z, -0.2 * recoil, 7, dt) + wobble
      upperRef.current.rotation.x =
        damp(upperRef.current.rotation.x, -0.07 * recoil, 7, dt) + wobble * 0.35
    }
    if (flashRef.current) {
      flashMat.opacity = st.broken && sinceBreak < 0.3 ? 0.95 * (1 - sinceBreak / 0.3) : 0
    }
    // soot caps bloom in just after the flash, then stay
    const sootK = st.broken ? MathUtils.clamp((sinceBreak - 0.12) / 0.5, 0, 1) : 0
    sootMat.opacity = sootK * 0.92
    if (sootA.current) sootA.current.visible = sootK > 0.01
    if (sootB.current) sootB.current.visible = sootK > 0.01

    // Ejected fragment: arcs away from the fracture, falls under
    // gravity while still glowing, bounces once on the glass and rests.
    const fs = fragState.current
    if (fragRef.current) {
      const showFrag = st.broken && swap !== 'installing' && removeK.current < 0.6
      fragRef.current.visible = showFrag && fs.t >= 0
      if (st.broken && swap === 'none') {
        if (fs.t < 0) fs.t = 0
        if (!fs.settled) {
          fs.t += dt
          fs.vy -= 1.35 * dt
          const y = fragRef.current.position.y + fs.vy * dt
          const restY = 0.016
          if (y <= restY && fs.vy < 0) {
            if (fs.bounces < 1 && Math.abs(fs.vy) > 0.12) {
              fs.vy = -fs.vy * 0.18
              fs.bounces += 1
              fragRef.current.position.y = restY
            } else {
              fs.vy = 0
              fs.settled = true
              fragRef.current.position.y = restY
            }
          } else {
            fragRef.current.position.y = y
          }
          fragRef.current.position.x = F_POINT[0] - 0.03 * fs.t
          fragRef.current.position.z = F_POINT[2] + 0.012 * fs.t
          fragRef.current.rotation.z = Math.min(1.15, fragRef.current.rotation.z + dt * 2.1)
        }
      }
    }

    // Swap choreography: shrink everything away, then pop the fresh
    // chain back in slot by slot (arch 1 → fractured arch → 3 → 4).
    removeK.current = damp(removeK.current, swap === 'removing' ? 1 : 0, 6.5, dt)
    if (swap === 'installing') installT.current = Math.min(1.4, installT.current + dt)
    else if (swap === 'none') installT.current = 0
    const removeScale = 1 - removeK.current * 0.995
    for (let k = 0; k < 4; k++) {
      const slot = slotRefs.current[k]
      if (!slot) continue
      const pop = swap === 'installing' ? slotPop(k) : 1
      slot.scale.setScalar(Math.max(0.0001, pop * removeScale))
    }

    // White-hot distress: the chain sags a hair as stress climbs —
    // brittle metal distorts before it fails. Dead/swap state: calm.
    const distress =
      st.broken || swap !== 'none'
        ? 0
        : MathUtils.clamp(Math.max((liveSim.stress - 0.2) / 0.8, (heat - 1.05) / 0.4), 0, 1)
    if (groupRef.current) {
      groupRef.current.position.y = -0.006 * distress
      const fl =
        heat > 0.85 && !motionPref.reduced && !st.broken
          ? 1 + Math.sin(clock.elapsedTime * 15) * 0.018
          : 1
      groupRef.current.scale.setScalar(fl)
    }
  })

  return (
    <group ref={groupRef}>
      {/* slot 0 — first arch with its two clamp feet */}
      <group ref={(el) => { slotRefs.current[0] = el }}>
        <mesh geometry={archGeos[0]} material={mat} />
        <mesh position={[ARCH_X0[0], Y_BOTTOM, ARCH_Z[0]]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <mesh position={[ARCH_X0[0] + ARCH_W, Y_BOTTOM, ARCH_Z[0]]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
      </group>
      {/* slot 1 — the fractured arch: clamped stub + swinging remainder,
          their soot tips, the foot clamps, the bridge to arch 1, the
          ejected fragment and the one-shot flash */}
      <group ref={(el) => { slotRefs.current[1] = el }}>
        <group ref={stubRef} position={[FX0, Y_BOTTOM, FZ]}>
          <mesh geometry={stubGeo} material={mat} />
          {/* soot-blackened break tip */}
          <mesh ref={sootA} position={[0, 0.031, 0]} material={sootMat} visible={false}>
            <sphereGeometry args={[0.0048, 8, 6]} />
          </mesh>
        </group>
        <group ref={upperRef} position={[F_APEX_X, Y_APEX, FZ]}>
          <mesh geometry={upperGeo} material={mat} />
          {/* soot-blackened break tip on the swinging remainder */}
          <mesh
            ref={sootB}
            position={[-ARCH_W / 2, FRAC_Y - Y_APEX, 0]}
            material={sootMat}
            visible={false}
          >
            <sphereGeometry args={[0.0048, 8, 6]} />
          </mesh>
        </group>
        <mesh position={[FX0, Y_BOTTOM, FZ]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <mesh position={[FX0 + ARCH_W, Y_BOTTOM, FZ]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <SaggingBridge
          a={[ARCH_X0[0] + ARCH_W, Y_BOTTOM, ARCH_Z[0]]}
          b={[ARCH_X0[1], Y_BOTTOM, ARCH_Z[1]]}
          radius={0.0034}
          sag={0.0045}
          material={mat}
        />
        {/* ejected glowing fragment — shares the live material so it
            cools from orange to dark as it falls */}
        <group ref={fragRef} position={F_POINT} visible={false}>
          <mesh material={mat}>
            <cylinderGeometry args={[0.004, 0.0044, 0.017, 8]} />
          </mesh>
        </group>
        {/* one-shot white flash at the fracture point */}
        <sprite
          ref={flashRef}
          position={[F_POINT[0], F_POINT[1] + 0.01, F_POINT[2]]}
          material={flashMat}
          scale={[0.08, 0.08, 1]}
        />
      </group>
      {/* slot 2 — third arch, its feet, the bridge back to arch 2 */}
      <group ref={(el) => { slotRefs.current[2] = el }}>
        <mesh geometry={archGeos[1]} material={mat} />
        <mesh position={[ARCH_X0[2], Y_BOTTOM, ARCH_Z[2]]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <mesh position={[ARCH_X0[2] + ARCH_W, Y_BOTTOM, ARCH_Z[2]]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <SaggingBridge
          a={[ARCH_X0[1] + ARCH_W, Y_BOTTOM, ARCH_Z[1]]}
          b={[ARCH_X0[2], Y_BOTTOM, ARCH_Z[2]]}
          radius={0.0034}
          sag={0.0045}
          material={mat}
        />
      </group>
      {/* slot 3 — fourth arch, its feet, the bridge back to arch 3 */}
      <group ref={(el) => { slotRefs.current[3] = el }}>
        <mesh geometry={archGeos[2]} material={mat} />
        <mesh position={[ARCH_X0[3], Y_BOTTOM, ARCH_Z[3]]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <mesh position={[ARCH_X0[3] + ARCH_W, Y_BOTTOM, ARCH_Z[3]]} material={mat}>
          <sphereGeometry args={[0.0062, 10, 8]} />
        </mesh>
        <SaggingBridge
          a={[ARCH_X0[2] + ARCH_W, Y_BOTTOM, ARCH_Z[2]]}
          b={[ARCH_X0[3], Y_BOTTOM, ARCH_Z[3]]}
          radius={0.0034}
          sag={0.0045}
          material={mat}
        />
      </group>
    </group>
  )
}

/**
 * The support cage — Smithsonian counts "4 upper, 6 lower supports".
 * A slim spine rises from the anchor plate and reaches every arch apex
 * (4 upper arms); the plate anchors the series joints and stiffens the
 * outer legs (lower supports); lead-ins complete the foot anchors.
 */
export function TwFilamentSupports() {
  const mat = useMetalMaterial('#9aa0a6', 0.85, 0.4)
  const armMat = useMetalMaterial('#8a9096', 0.8, 0.45)
  return (
    <group>
      {/* central spine up the middle */}
      <WireBetween a={[0, 0.268, 0]} b={[0, 0.432, 0]} radius={0.0028} material={armMat} />
      {/* 4 upper arms to the arch apexes */}
      {[0, 1, 2, 3].map((i) => (
        <WireBetween
          key={`u${i}`}
          a={[0, 0.426, 0]}
          b={[ARCH_X0[i] + ARCH_W / 2, Y_APEX + 0.002, ARCH_Z[i]]}
          radius={0.0022}
          material={armMat}
        />
      ))}
      {/* apex clamp beads */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`ab${i}`}
          position={[ARCH_X0[i] + ARCH_W / 2, Y_APEX + 0.002, ARCH_Z[i]]}
          material={mat}
        >
          <sphereGeometry args={[0.0056, 10, 8]} />
        </mesh>
      ))}
      {/* lower supports: plate → series joints */}
      <WireBetween a={[-0.03, 0.264, 0.01]} b={[ARCH_X0[0] + ARCH_W + 0.004, Y_BOTTOM + 0.002, (ARCH_Z[0] + ARCH_Z[1]) / 2]} radius={0.0024} material={armMat} />
      <WireBetween a={[0, 0.264, 0.028]} b={[(ARCH_X0[1] + ARCH_W + ARCH_X0[2]) / 2, Y_BOTTOM + 0.002, 0]} radius={0.0024} material={armMat} />
      <WireBetween a={[0.03, 0.264, -0.01]} b={[ARCH_X0[2] + ARCH_W + 0.004, Y_BOTTOM + 0.002, (ARCH_Z[2] + ARCH_Z[3]) / 2]} radius={0.0024} material={armMat} />
      {/* stiffeners to the outer legs (legs 6 and 7 of the count) */}
      <WireBetween a={[-0.042, 0.264, -0.012]} b={[ARCH_X0[0], Y_BOTTOM + 0.028, ARCH_Z[0]]} radius={0.0022} material={armMat} />
      <WireBetween a={[0.042, 0.264, 0.012]} b={[ARCH_X0[3] + ARCH_W, Y_BOTTOM + 0.028, ARCH_Z[3]]} radius={0.0022} material={armMat} />
    </group>
  )
}

/** Lead-in wires: up through the stem, out to the chain ends.
 *  Glass bead insulators sit where each wire crosses the stem plate. */
export function TwLeadInWires() {
  const mat = useMetalMaterial('#cfd2d8', 0.9, 0.3)
  const bead = useGlassMaterial('#eef4f0')
  const solder = useMetalMaterial('#b9b3a4', 0.55, 0.5)
  const endL: [number, number, number] = [ARCH_X0[0], Y_BOTTOM, ARCH_Z[0]]
  const endR: [number, number, number] = [ARCH_X0[3] + ARCH_W, Y_BOTTOM, ARCH_Z[3]]
  return (
    <group>
      <mesh position={[-0.007, 0.14, 0]} material={mat}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.24, 8]} />
      </mesh>
      <mesh position={[0.007, 0.14, 0]} material={mat}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.24, 8]} />
      </mesh>
      {/* glass beads where the wires pass through the anchor plate */}
      <mesh position={[-0.007, 0.252, 0]} material={bead}>
        <sphereGeometry args={[0.008, 10, 8]} />
      </mesh>
      <mesh position={[0.007, 0.252, 0]} material={bead}>
        <sphereGeometry args={[0.008, 10, 8]} />
      </mesh>
      {/* solder beads over the glass-to-metal seals in the flare foot */}
      <mesh position={[-0.007, 0.041, 0]} material={solder}>
        <sphereGeometry args={[0.0055, 8, 6]} />
      </mesh>
      <mesh position={[0.007, 0.041, 0]} material={solder}>
        <sphereGeometry args={[0.0055, 8, 6]} />
      </mesh>
      <WireBetween a={[-0.007, 0.25, 0]} b={endL} radius={0.0035} material={mat} />
      <WireBetween a={[0.007, 0.25, 0]} b={endR} radius={0.0035} material={mat} />
    </group>
  )
}
