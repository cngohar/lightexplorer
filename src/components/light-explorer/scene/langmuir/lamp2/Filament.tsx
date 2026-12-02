'use client'

/**
 * The gas-lab filaments: the 1913 single helix and its straight comparison
 * rod, plus the 1936 double helix. Burnout is a hot-spot
 * failure: the coil sags where it lets go, glows out, and the glass
 * story (blackening) does the talking.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { makeRadialGlowTexture } from '@/lib/scene-textures'
import { coiledCoilPath } from '@/lib/coiled-coil'

const { damp } = MathUtils

import { useMetalMaterial } from '../../tungsten/lamp/shared'
import { handMadeTube, WireBetween } from '../../tungsten/lamp/primitives'
import { lmFilamentDeath } from './shared'

/**
 * Coil layout (lamp-local): a 7½-turn helix, y 0.33 → 0.435 — the half
 * turn puts the two wire ENDS on opposite sides (x ±0.03) so each can
 * land on its own support arm, like the anchored coil in Langmuir's
 * 1913 lamps.
 */
const COIL_Y0 = 0.33
const COIL_Y1 = 0.435
const COIL_R = 0.03
const TURNS = 7.5
const WIRE_R = 0.005 // the thick drawn wire — visibly heavier than 1904 rods

/** The two coil terminations (lamp-local), from the helix geometry:
 *  bottom end at t=0, top end at t=1 of the 7½-turn spiral. */
const END_BOTTOM: [number, number, number] = [COIL_R, COIL_Y0, 0]
const END_TOP: [number, number, number] = [-COIL_R, COIL_Y1, 0]

export { COIL_R }

/** Helix curve points — dense enough for a smooth TubeGeometry. */
function coilPath(): [number, number, number][] {
  const pts: [number, number, number][] = []
  const N = TURNS * 14
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = t * TURNS * Math.PI * 2
    pts.push([Math.cos(a) * COIL_R, COIL_Y0 + (COIL_Y1 - COIL_Y0) * t, Math.sin(a) * COIL_R])
  }
  return pts
}

/** The comparison rod: one straight span with a hand-made bow. */
const ROD_PTS: [number, number, number][] = [
  [-0.085, 0.375, 0],
  [-0.045, 0.379, 0.002],
  [0, 0.384, 0.004],
  [0.045, 0.379, 0.001],
  [0.085, 0.375, 0],
]

export function LmCoiledFilament() {
  const doubleCoil = useExplorer((s) => s.filamentStyle === 'double-coil')
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6a6d72',
        roughness: 0.42,
        metalness: 0.87,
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

  const coilGeo = useMemo(() => {
    const curve = doubleCoil ? coiledCoilPath(new THREE.Vector3(...END_BOTTOM), new THREE.Vector3(...END_TOP), 0.018, 0.0046) : new THREE.CatmullRomCurve3(
      coilPath().map((p) => new THREE.Vector3(...p)),
    )
    return new THREE.TubeGeometry(curve, doubleCoil ? 640 : 220, doubleCoil ? 0.002 : WIRE_R, 10, false)
  }, [doubleCoil])
  useEffect(() => () => coilGeo.dispose(), [coilGeo])
  const rodGeo = useMemo(
    () => handMadeTube(ROD_PTS, 0.0044, { tubular: 26, radial: 8, jitter: 0.04, seed: 77 }),
    [],
  )

  const coilGroup = useRef<THREE.Group>(null!)
  const rodGroup = useRef<THREE.Group>(null!)
  const flashRef = useRef<THREE.Sprite>(null!)
  const wasBroken = useRef(false)
  const breakAt = useRef(0)
  const breakHeat = useRef(0)
  const white = useMemo(() => new THREE.Color(1, 1, 1), [])
  /** Style-swap crossfade + burnout sag. */
  const coilK = useRef(1)
  const rodK = useRef(0)
  const sag = useRef(0)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()

    // Style swap crossfade — a visible change of filament, not a pop.
    const coilTarget = st.filamentStyle === 'straight' ? 0.0001 : 1
    const rodTarget = st.filamentStyle === 'straight' ? 1 : 0.0001
    coilK.current = damp(coilK.current, coilTarget, 6, dt)
    rodK.current = damp(rodK.current, rodTarget, 6, dt)
    if (coilGroup.current) {
      coilGroup.current.scale.setScalar(Math.max(0.0001, coilK.current))
      coilGroup.current.visible = coilK.current > 0.02
    }
    if (rodGroup.current) {
      rodGroup.current.scale.setScalar(Math.max(0.0001, rodK.current))
      rodGroup.current.visible = rodK.current > 0.02
    }

    // Burnout bookkeeping (afterglow, flash)
    if (st.broken && !wasBroken.current) {
      breakAt.current = clock.elapsedTime
      breakHeat.current = Math.max(liveSim.heat, 0.4)
    }
    wasBroken.current = st.broken
    const sinceBreak = st.broken ? clock.elapsedTime - breakAt.current : Infinity
    const cool = st.broken ? Math.exp(-sinceBreak * 1.55) : 0
    const emberHeat = breakHeat.current * cool
    const heat = st.broken ? emberHeat : liveSim.heat
    const glow = st.broken ? emberHeat * 0.55 : liveSim.brightness
    lmFilamentDeath.glow = st.broken ? glow : 0
    lmFilamentDeath.ember = st.broken ? emberHeat : 0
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
    if (flashRef.current) {
      flashMat.opacity = st.broken && sinceBreak < 0.3 ? 0.9 * (1 - sinceBreak / 0.3) : 0
    }

    // Hot-spot sag: the coil lets go mid-span and dips — ductile wire
    // bends (unlike the 1904 brittle snap), it does not shatter.
    const sagTarget = st.broken ? 1 : 0
    sag.current = damp(sag.current, sagTarget, 2.6, dt)
    if (coilGroup.current) {
      coilGroup.current.position.y = -0.028 * sag.current
      coilGroup.current.rotation.z = 0.1 * sag.current
    }
  })

  const BLOOM_Y = (COIL_Y0 + COIL_Y1) / 2

  return (
    <group>
      {/* the 1913 coil */}
      <group ref={coilGroup}>
        <mesh geometry={coilGeo} material={mat} />
      </group>
      {/* the 1904-style comparison rod (swapped in from the Gas panel) */}
      <group ref={rodGroup} visible={false}>
        <mesh geometry={rodGeo} material={mat} />
      </group>
      {/* one-shot white flash at burnout */}
      <sprite ref={flashRef} position={[0, BLOOM_Y, 0]} material={flashMat} scale={[0.1, 0.1, 1]} />
    </group>
  )
}

/** Support posts: two slim arms from the anchor plate to the coil's
 *  actual ENDS — a short post meets the bottom termination, a taller
 *  bent arm reaches over the coil flank to clasp the top one. (The
 *  first version anchored to points 3 cm away from the helix ends —
 *  the arms now land on the real terminations.) */
export function LmFilamentSupports() {
  const mat = useMetalMaterial('#9aa0a6', 0.85, 0.4)
  return (
    <group>
      {/* bottom end: short post + clamp bead on the termination */}
      <WireBetween a={[0.02, 0.276, 0]} b={[END_BOTTOM[0], END_BOTTOM[1] - 0.004, 0]} radius={0.0022} material={mat} />
      <mesh position={END_BOTTOM} material={mat}>
        <sphereGeometry args={[0.0052, 10, 8]} />
      </mesh>
      {/* top end: bent arm arcs outside the coil flank and clasps it */}
      <WireBetween a={[-0.02, 0.276, 0]} b={[-0.07, 0.368, 0]} radius={0.0022} material={mat} />
      <WireBetween a={[-0.07, 0.368, 0]} b={[END_TOP[0] - 0.003, END_TOP[1] - 0.003, 0]} radius={0.0022} material={mat} />
      <mesh position={END_TOP} material={mat}>
        <sphereGeometry args={[0.0052, 10, 8]} />
      </mesh>
      {/* center stabilizer */}
      <WireBetween a={[0, 0.276, 0.02]} b={[0, COIL_Y0 + 0.02, COIL_R + 0.004]} radius={0.002} material={mat} />
    </group>
  )
}

/**
 * Mica heat baffle — a thin amber disc on the support wires just above
 * the stem's anchor plate (y 0.276) and below the coil (y 0.33). It
 * deflects the hot convection stream rising off the filament away from
 * the press and lead-in seals; documented on the 1913 Mazda C, shape
 * reconstructed. 1913 lamp only.
 */
export function LmMicaBaffle() {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#9a7440', roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide, transparent: true, opacity: 0.94 }),
    [],
  )
  useEffect(() => () => mat.dispose(), [mat])
  return (
    <group>
      <mesh position={[0, 0.298, 0]} material={mat} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.0018, 32]} />
      </mesh>
    </group>
  )
}

/** Lead-in wires up through the stem to the filament ends. */
export function LmLeadInWires() {
  const mat = useMetalMaterial('#cfd2d8', 0.9, 0.3)
  const solder = useMetalMaterial('#b9b3a4', 0.55, 0.5)
  return (
    <group>
      <mesh position={[-0.007, 0.14, 0]} material={mat}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.24, 8]} />
      </mesh>
      <mesh position={[0.007, 0.14, 0]} material={mat}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.24, 8]} />
      </mesh>
      <mesh position={[-0.007, 0.041, 0]} material={solder}>
        <sphereGeometry args={[0.0055, 8, 6]} />
      </mesh>
      <mesh position={[0.007, 0.041, 0]} material={solder}>
        <sphereGeometry args={[0.0055, 8, 6]} />
      </mesh>
      <WireBetween a={[-0.007, 0.25, 0]} b={[-0.02, 0.278, 0]} radius={0.0034} material={mat} />
      <WireBetween a={[0.007, 0.25, 0]} b={[0.02, 0.278, 0]} radius={0.0034} material={mat} />
    </group>
  )
}
