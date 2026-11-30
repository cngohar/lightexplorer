'use client'

/**
 * Geometry primitives shared by the lamp parts — wire segments,
 * sagging bridges, hand-made tube distortion.
 */

import { useMemo } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'

const { lerp } = MathUtils

// ── Geometry helpers ─────────────────────────────────────────

/** Cylinder between two points (for wires / support arms). */
export function WireBetween({
  a,
  b,
  radius,
  material,
}: {
  a: [number, number, number]
  b: [number, number, number]
  radius: number
  material: THREE.Material
}) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    const length = dir.length()
    const mid = va.clone().add(vb).multiplyScalar(0.5)
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    )
    return { pos: mid, quat: q, len: length }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} material={material}>
      <cylinderGeometry args={[radius, radius, len, 8]} />
    </mesh>
  )
}

/** Short horizontal wire between two clamped points that sags under its
 *  own weight — a 3-point Catmull with a dropped midpoint, extruded as a
 *  tube. Fine bridge wire always hangs in a shallow catenary. */
export function SaggingBridge({
  a,
  b,
  radius,
  sag,
  material,
}: {
  a: [number, number, number]
  b: [number, number, number]
  radius: number
  sag: number
  material: THREE.Material
}) {
  const geo = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const mid = va.clone().lerp(vb, 0.5)
    mid.y -= sag
    const curve = new THREE.CatmullRomCurve3([va, mid, vb])
    return new THREE.TubeGeometry(curve, 10, radius, 6, false)
  }, [a, b, radius, sag])
  return <mesh geometry={geo} material={material} />
}

/** Deterministic pseudo-random — same hand-made wobble every reload. */
export function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * handMadeTube — a paste-extruded rod along a path. Real 1904 filament
 * rods were squirted through a die by hand and sintered by eye, so the
 * thickness wanders along the length: each vertex ring is nudged
 * radially with a deterministic wobble (never machine-perfect).
 */
export function handMadeTube(
  points: [number, number, number][],
  radius: number,
  opts?: { tubular?: number; radial?: number; jitter?: number; seed?: number },
) {
  const { tubular = 24, radial = 8, jitter = 0.05, seed = 1 } = opts ?? {}
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const geo = new THREE.TubeGeometry(curve, tubular, radius, radial, false)
  const rnd = mulberry32(seed)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const rings = tubular + 1
  const factors: number[] = []
  for (let i = 0; i < rings; i++) factors.push(1 + (rnd() - 0.5) * 2 * jitter)
  const v = new THREE.Vector3()
  const c = new THREE.Vector3()
  for (let i = 0; i < rings; i++) {
    // ring centroid
    c.set(0, 0, 0)
    for (let j = 0; j <= radial; j++) {
      v.fromBufferAttribute(pos, i * (radial + 1) + j)
      c.add(v)
    }
    c.multiplyScalar(1 / (radial + 1))
    const f = factors[i]
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(f).add(c)
      pos.setXYZ(idx, v.x, v.y, v.z)
    }
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}
