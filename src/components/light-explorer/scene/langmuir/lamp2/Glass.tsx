'use client'

/**
 * Glass parts of the 1913 gas-filled lamp — rounder "soft" envelope
 * with neck taper, exhaust & fill tip, glass stem, and the blackening
 * film shell that carries the era's core story: the glass stays clear
 * when the fill holds, browns when evaporation wins.
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'

const { damp } = MathUtils

import { useGlassMaterial } from '../../tungsten/lamp/shared'
import { mulberry32 } from '../../tungsten/lamp/primitives'

/** Lamp-local heights the other parts align to. */
export const LM_GLASS_TOP = 0.622
const pearProfileScale = (height: number) => 0.71 + 0.45 * MathUtils.smoothstep(height, 0.11, 0.48)
const SPHERICAL_PROFILE = [
  [0.048, 0], [0.058, 0.037], [0.06, 0.148], [0.074, 0.177],
  [0.117, 0.192], [0.161, 0.225], [0.195, 0.268], [0.217, 0.324],
  [0.226, 0.396], [0.215, 0.465], [0.181, 0.53], [0.132, 0.578],
  [0.071, 0.611], [0, LM_GLASS_TOP],
]

/**
 * The envelope: a slightly rounder hand-blown bulb than the 1904 slim
 * form — early gas-filled lamps softened the profile. Per-point wall
 * wobble keeps it hand-blown, not lathe-perfect.
 */
export function LmGlassEnvelope({ incandescent = false }: { incandescent?: boolean }) {
  const envelope = useRef<THREE.Mesh>(null)
  const mat = useGlassMaterial()
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.012), [])
  const CLIP_PLANES = useMemo(() => [clipPlane], [clipPlane])
  const mode = useExplorer((s) => s.mode)

  const geo = useMemo(() => {
    // (radius, height) profile — neck → taper → soft side → dome
    const profile: [number, number][] = [
      [0.0, 0.0],
      [0.036, 0.002],
      [0.052, 0.012],
      [0.064, 0.038],
      [0.082, 0.08],
      [0.105, 0.14],
      [0.126, 0.21],
      [0.14, 0.3],
      [0.144, 0.4],
      [0.138, 0.49],
      [0.116, 0.55],
      [0.082, 0.585],
      [0.044, 0.608],
      [0.016, 0.62],
      [0.0, 0.622],
    ]
    const rnd = mulberry32(4711)
    const pts = (incandescent ? profile : SPHERICAL_PROFILE).map(([r, y], i) => {
      const wobble = i > 1 && i < profile.length - 2 ? 1 + (rnd() - 0.5) * 0.03 : 1
      return new THREE.Vector2(r * (incandescent ? pearProfileScale(y) : wobble), y)
    })
    return new THREE.LatheGeometry(pts, 56)
  }, [incandescent])

  // Mode-driven material rewrite — applied once per cutaway toggle,
  // not damped into every frame of the render loop.
  const lastCutaway = useRef<boolean | null>(null)
  useFrame(() => {
    const cutaway = mode === 'cutaway'
    if (lastCutaway.current === cutaway) return
    lastCutaway.current = cutaway
    if (cutaway && envelope.current) {
      envelope.current.updateWorldMatrix(true, false)
      clipPlane.constant = 0.012 + envelope.current.matrixWorld.elements[14]
    }
    mat.clippingPlanes = cutaway ? CLIP_PLANES : null
    mat.clipShadows = cutaway
    mat.side = cutaway ? THREE.DoubleSide : THREE.FrontSide
  })

  return <mesh ref={envelope} geometry={geo} material={mat} castShadow />
}

/**
 * The blackening film — the era's silent antagonist and scoreboard.
 * A thin inner shell whose opacity follows the store's bulbBlackening
 * mirror (written by the sim loop at ~5 Hz). Painted with a vertical
 * gradient: evaporated tungsten deposits heavier toward the lower
 * dome, exactly like the aged bulbs on the comparison rack.
 */
export function LmBlackeningShell({ incandescent = false }: { incandescent?: boolean }) {
  const mat = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const x = c.getContext('2d')!
    const g = x.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, 'rgba(46,38,28,0.94)')
    g.addColorStop(0.55, 'rgba(62,52,38,0.55)')
    g.addColorStop(1, 'rgba(84,72,54,0.12)')
    x.fillStyle = g
    x.fillRect(0, 0, 64, 128)
    const tex = new THREE.CanvasTexture(c)
    const m = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.BackSide,
      toneMapped: true,
    })
    return m
  }, [])

  const geo = useMemo(() => {
    const profile: [number, number][] = [
      [0.0, 0.004],
      [0.03, 0.008],
      [0.06, 0.05],
      [0.1, 0.14],
      [0.126, 0.24],
      [0.132, 0.36],
      [0.12, 0.47],
      [0.086, 0.545],
      [0.04, 0.585],
      [0.0, 0.6],
    ]
    const pts = incandescent ? profile.map(([r, y]) => new THREE.Vector2(r * pearProfileScale(y), y))
      : SPHERICAL_PROFILE.map(([r, y]) => new THREE.Vector2(r * 0.925, y * 0.977))
    return new THREE.LatheGeometry(pts, 40)
  }, [incandescent])

  const shown = useRef(0)
  const meshRef = useRef<THREE.Mesh>(null!)
  useFrame((_, rawDt) => {
    const st = useExplorer.getState()
    const target = st.broken ? Math.min(1, st.bulbBlackening + 0.16) : st.bulbBlackening
    shown.current = damp(shown.current, target, 2.2, Math.min(rawDt, 0.1))
    mat.opacity = shown.current * 0.62
    // Visibility must follow the LIVE opacity — a render-time prop would
    // stay frozen at its mount value (React never re-renders mid-burn).
    if (meshRef.current) meshRef.current.visible = mat.opacity > 0.01
  })

  return <mesh ref={meshRef} geometry={geo} material={mat} visible={false} />
}

/** Exhaust & fill tip — the doorway of the 1913 fill cycle. */
export function LmGlassTip() {
  const mat = useGlassMaterial('#f4f7f2')
  return (
    <group>
      <mesh position={[0, 0.638, 0]} material={mat}>
        <cylinderGeometry args={[0.006, 0.011, 0.045, 12]} />
      </mesh>
      <mesh position={[0, 0.668, 0]} material={mat}>
        <sphereGeometry args={[0.0075, 10, 8]} />
      </mesh>
    </group>
  )
}

/** Glass stem — flare foot, column and anchor plate. */
export function LmGlassStem() {
  const mat = useGlassMaterial('#eef2ee')
  return (
    <group>
      {/* flare foot around the lead wires */}
      <mesh position={[0, 0.022, 0]} material={mat}>
        <cylinderGeometry args={[0.026, 0.052, 0.044, 20]} />
      </mesh>
      {/* column with a small trapped air bubble (period craft detail) */}
      <mesh position={[0, 0.16, 0]} material={mat}>
        <cylinderGeometry args={[0.011, 0.013, 0.24, 14]} />
      </mesh>
      <mesh position={[0.012, 0.115, 0.004]} material={mat}>
        <sphereGeometry args={[0.0075, 10, 8]} />
      </mesh>
      {/* anchor plate */}
      <mesh position={[0, 0.276, 0]} material={mat}>
        <cylinderGeometry args={[0.042, 0.042, 0.006, 22]} />
      </mesh>
    </group>
  )
}
