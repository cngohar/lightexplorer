'use client'

/**
 * Glass parts — straight-sided envelope with neck taper, exhaust
 * tip, and the glass stem with flare foot + trapped air bubble.
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'

const { damp, lerp } = MathUtils

import { useGlassMaterial } from './shared'
import { mulberry32 } from './primitives'

// ── The lamp parts ───────────────────────────────────────────

/**
 * Straight-sided hand-blown envelope with taper at neck (Smithsonian
 * specimen profile). Radius carries a per-point wobble so the wall
 * reads hand-blown rather than lathe-perfect. Overall proportions:
 * slim cylinder ≈ 2.3× taller than wide, domed shoulder, small tip.
 */
export function TwGlassEnvelope() {
  const mat = useGlassMaterial()
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.012), [])
  const CLIP_PLANES = useMemo(() => [clipPlane], [clipPlane])
  const mode = useExplorer((s) => s.mode)
  const soot = useRef(0)
  const baseColor = useMemo(() => new THREE.Color('#ffffff'), [])
  const smokeColor = useMemo(() => new THREE.Color('#8a8478'), [])
  /** Evaporated-tungsten film — the classic blackening of aged bulbs. */
  const ageColor = useMemo(() => new THREE.Color('#6e675c'), [])
  const age = useRef(0)
  const tinted = useMemo(() => new THREE.Color(), [])

  const geo = useMemo(() => {
    // (radius, height) profile — neck → taper → straight side → dome
    const profile: [number, number][] = [
      [0.0, 0.0],
      [0.036, 0.002],
      [0.052, 0.012],
      [0.062, 0.035],
      [0.075, 0.07],
      [0.092, 0.115],
      [0.112, 0.165],
      [0.128, 0.225],
      [0.135, 0.3],
      [0.136, 0.44],
      [0.128, 0.51],
      [0.108, 0.56],
      [0.075, 0.595],
      [0.04, 0.613],
      [0.014, 0.62],
      [0.0, 0.622],
    ]
    const rnd = mulberry32(42)
    const pts = profile.map(([r, y], i) => {
      // hand-blown wall wobble (skip the sealed ends)
      const wobble = i > 1 && i < profile.length - 2 ? 1 + (rnd() - 0.5) * 0.035 : 1
      return new THREE.Vector2(r * wobble, y)
    })
    return new THREE.LatheGeometry(pts, 56)
  }, [])

  // Mode-driven rewrite happens once per toggle; the soot/age film
  // writes early-out once both films have converged (they only move
  // when burnout toggles or the life clock actually drains).
  const lastCutaway = useRef<boolean | null>(null)
  useFrame((_, rawDt) => {
    const cutaway = mode === 'cutaway'
    const modeChanged = lastCutaway.current !== cutaway
    lastCutaway.current = cutaway
    if (modeChanged) {
      mat.clippingPlanes = cutaway ? CLIP_PLANES : null
      mat.clipShadows = cutaway
      mat.side = cutaway ? THREE.DoubleSide : THREE.FrontSide
    }
    const st = useExplorer.getState()
    const sootTarget = st.broken ? 1 : 0
    const ageTarget = 1 - Math.min(1, Math.max(0, st.filamentLife))
    if (
      !modeChanged &&
      Math.abs(soot.current - sootTarget) < 0.001 &&
      Math.abs(age.current - ageTarget) < 0.001
    ) {
      return
    }
    soot.current = damp(soot.current, sootTarget, 0.9, Math.min(rawDt, 0.1))
    // an aging filament evaporates tungsten onto the glass: a grey
    // metallic film grows over the lamp's whole working life. A fresh
    // filament (after the swap choreography) visibly clears the bulb.
    age.current = damp(age.current, ageTarget, 1.4, Math.min(rawDt, 0.1))
    tinted.lerpColors(baseColor, ageColor, Math.min(1, age.current) * 0.55)
    tinted.lerp(smokeColor, soot.current * 0.6)
    mat.color.copy(tinted)
    if (mode !== 'xray') {
      const b =
        (mat as THREE.MeshPhysicalMaterial & { _baseOpacity?: number })._baseOpacity ??
        mat.opacity
      mat.opacity = b * (1 - soot.current * 0.45)
    }
  })

  // Trapped micro-bubbles just inside the wall — hand-blown glass always
  // carries "seeds". Barely visible, but they catch the light when the
  // camera sweeps past, and the X-ray/cutaway makes them pop.
  const bubbles: [number, number, number, number][] = [
    [0.126, 0.205, 0.031, 0.0034],
    [-0.121, 0.312, -0.045, 0.0026],
    [0.118, 0.418, -0.04, 0.0038],
    [-0.126, 0.505, 0.036, 0.0024],
  ]
  const bubbleMat = useGlassMaterial('#f0f5f3')

  return (
    <group>
      <mesh geometry={geo} material={mat} />
      {bubbles.map(([x, y, z, r], i) => (
        <mesh key={`bub${i}`} position={[x, y, z]} material={bubbleMat}>
          <sphereGeometry args={[r, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

/** Small exhaust tip fused at the top — drawn glass, slightly tilted. */
export function TwGlassTip() {
  const mat = useGlassMaterial()
  return (
    <group rotation={[0, 0, 0.07]}>
      <mesh position={[0, 0.628, 0]} material={mat}>
        <cylinderGeometry args={[0.0075, 0.0115, 0.02, 12]} />
      </mesh>
      <mesh position={[0, 0.642, 0]} material={mat}>
        <sphereGeometry args={[0.0062, 12, 10]} />
      </mesh>
    </group>
  )
}

/** Glass stem: flare foot, column, anchor plate — plus a trapped air
 *  bubble, the classic tell of hand-blown lampwork. */
export function TwGlassStem() {
  const mat = useGlassMaterial('#f0f5f2')
  const bubble = useGlassMaterial('#eef4f0')
  return (
    <group>
      <mesh position={[0, 0.03, 0]} material={mat}>
        <cylinderGeometry args={[0.018, 0.038, 0.06, 14]} />
      </mesh>
      <mesh position={[0, 0.155, 0]} material={mat}>
        <cylinderGeometry args={[0.012, 0.012, 0.21, 10]} />
      </mesh>
      {/* anchor plate */}
      <mesh position={[0, 0.262, 0]} material={mat}>
        <cylinderGeometry args={[0.052, 0.052, 0.011, 18]} />
      </mesh>
      {/* short press up to the plate */}
      <mesh position={[0, 0.272, 0]} material={mat}>
        <cylinderGeometry args={[0.009, 0.011, 0.02, 10]} />
      </mesh>
      {/* air bubble frozen in the flare */}
      <mesh position={[0.008, 0.052, 0.006]} material={bubble}>
        <sphereGeometry args={[0.0032, 10, 8]} />
      </mesh>
    </group>
  )
}
