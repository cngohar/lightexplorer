'use client'

/**
 * Shared low-level building blocks for the 1904 workshop: period
 * material hooks (wood / metal / paste / jar glass) and the two wire
 * primitives (straight cylinder + Catmull tube) used across stations.
 */

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { makeBrushedMetalTexture, makeOakGrainBumpTexture } from '@/lib/scene-textures'
import { woodTexture } from '../period-textures'

// ── Materials helpers ────────────────────────────────────────

export function useWood(color: string, rough = 0.82, map?: THREE.Texture) {
  const quality = useQualityRank()
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: 0.02,
        ...(map ? { map } : {}),
      }),
    [color, rough, map],
  )
  useEffect(() => {
    if (quality >= 1 && rough >= 0.7) {
      mat.bumpMap = makeOakGrainBumpTexture(quality >= 2 ? 128 : 64)
      mat.bumpScale = quality >= 2 ? 0.0028 : 0.0014
    } else {
      mat.bumpMap = null
      mat.bumpScale = 0
    }
    mat.needsUpdate = true
  }, [quality, rough, mat])
  return mat
}

export function useMetal(color: string, metalness = 0.85, roughness = 0.35) {
  const quality = useQualityRank()
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness],
  )
  useEffect(() => {
    if (quality >= 1 && metalness >= 0.5) {
      const tex = makeBrushedMetalTexture(quality >= 2 ? 128 : 64)
      mat.bumpMap = tex
      mat.bumpScale = quality >= 2 ? 0.0022 : 0.0012
      mat.roughnessMap = quality >= 2 ? tex : null
    } else {
      mat.bumpMap = null
      mat.bumpScale = 0
      mat.roughnessMap = null
    }
    mat.needsUpdate = true
  }, [quality, metalness, mat])
  return mat
}

/** Grey tungsten-and-binder paste — shared by the mortar smear, the
 *  die-press thread and the coiled strands. */
let pasteSmear: THREE.MeshStandardMaterial | null = null
export function usePasteMaterial() {
  return useMemo(() => {
    const mat = (pasteSmear ??= new THREE.MeshStandardMaterial({
      color: '#4a443c',
      roughness: 0.8,
      metalness: 0.08,
    }))
    return mat
  }, [])
}

/** Wood texture tiled over a surface (each seed caches its own canvas). */
export function useTiledWood(base: string, dark: string, seed: number, rx: number, ry: number) {
  return useMemo(() => {
    const t = woodTexture(base, dark, seed)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(rx, ry)
    return t
  }, [base, dark, seed, rx, ry])
}

/** Real glass for jars/bell jars at medium+ quality; opacity fallback LOW. */
export function useJarGlass(tint = '#dfe8ea') {
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: tint,
        metalness: 0,
        roughness: 0.08,
        transmission: 0.92,
        thickness: 0.02,
        ior: 1.45,
        transparent: true,
        opacity: 1,
        clearcoat: 0.5,
        clearcoatRoughness: 0.15,
        envMapIntensity: 0.6,
      }),
    [tint],
  )
  const low = useQualityRank() === 0
  useEffect(() => {
    if (low) {
      mat.transmission = 0
      mat.thickness = 0
      mat.roughness = 0.2
      mat.opacity = 0.32
    } else {
      mat.transmission = 0.92
      mat.thickness = 0.02
      mat.roughness = 0.08
      mat.opacity = 1
    }
    mat.needsUpdate = true
  }, [low, mat])
  return mat
}

/** Cylinder between two points. */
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

/** Slack wire lying across a bench: a Catmull tube through the given
 *  points, so cloth-covered leads can droop, curve around pedestals
 *  and read clearly from a top-down view (a straight run of cylinders
 *  cannot). Points are world-space within the parent group. */
export function CurvedWire({
  points,
  radius,
  material,
  tubular = 32,
}: {
  points: [number, number, number][]
  radius: number
  material: THREE.Material
  tubular?: number
}) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, tubular, radius, 7, false)
  }, [points, radius, tubular])
  return <mesh geometry={geo} material={material} />
}
