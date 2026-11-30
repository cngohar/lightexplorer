'use client'

/**
 * QualityArt — the per-mode art direction layer. Each quality tier gets
 * its own visual identity instead of being a bare "effects removed"
 * version of high:
 *
 *  low    → FakeGrounding: hand-placed soft blob shadows under every
 *           hero object (zero shadow-map passes) + warm light pools that
 *           bloom under the lamp when it powers — a deliberate
 *           'baked lighting' look that grounds the scene and keeps the
 *           lamp's presence alive on the weakest GPUs.
 *  medium → SoftGrounding: drei ContactShadows (256px, rendered once)
 *           add soft ambient-occlusion grounding under the bench props
 *           on top of the real 1024px sun shadows.
 *  high   → SoftGrounding at 512px with a softer blur.
 *
 * Everything here is either a handful of textured quads (low) or a
 * one-shot depth pass (medium+), so the layer is honest about its cost
 * at every tier.
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { useQualityRank } from '@/lib/explorer-quality'
import { liveSim, useExplorer } from '@/lib/explorer-store'
import { atmos } from './Room'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

// ── LOW: baked blob shadows ──────────────────────────────────

/**
 * Blob footprints matching the real prop layout (see Props.tsx / Room.tsx).
 * `p` is [x, surfaceY, z]: 1.0 = bench top, 0 = plank floor.
 * s = [x, z] size; t = strength tier (0 strong / 1 medium / 2 faint) —
 * mapped to one of three SHARED materials so 14 quads cost 3 material
 * binds and zero per-frame work.
 */
const BLOBS: { p: [number, number, number]; s: [number, number]; t: 0 | 1 | 2 }[] = [
  // bench-top props (bench top surface ≈ y 1.0)
  { p: [0, 1.003, 0], s: [0.74, 0.74], t: 0 }, // Edison lamp
  { p: [-0.82, 1.003, -0.14], s: [0.64, 0.36], t: 0 }, // vacuum pump
  { p: [0.62, 1.003, 0.26], s: [0.38, 0.22], t: 0 }, // knife switch
  { p: [1.06, 1.003, -0.32], s: [0.38, 0.26], t: 0 }, // battery box
  { p: [-0.38, 1.003, -0.34], s: [0.32, 0.24], t: 1 }, // galvanometer
  { p: [0.98, 1.003, 0.3], s: [0.26, 0.26], t: 2 }, // flask stand
  { p: [-1.08, 1.003, 0.36], s: [0.44, 0.34], t: 1 }, // book pile
  { p: [0.42, 1.003, 0.4], s: [0.42, 0.52], t: 2 }, // notebook
  { p: [0.18, 1.003, 0.48], s: [0.16, 0.16], t: 1 }, // inkwell
  { p: [-0.95, 1.003, -0.3], s: [0.28, 0.28], t: 1 }, // wire coil
  { p: [-0.62, 1.003, 0.44], s: [0.22, 0.22], t: 1 }, // spent lamp
  // floor furniture (y 0)
  { p: [0, 0.004, 0], s: [3.7, 2.0], t: 0 }, // workbench footprint
  { p: [1.85, 0.004, 0.55], s: [0.62, 0.62], t: 1 }, // stool
  { p: [-2.6, 0.004, -2.6], s: [1.2, 1.2], t: 1 }, // stove
]

const BLOB_STRENGTH = [0.34, 0.25, 0.18] as const

function FakeGrounding() {
  const shadowMats = useMemo(
    () =>
      BLOB_STRENGTH.map(
        (opacity) =>
          new THREE.MeshBasicMaterial({
            map: makeSoftDiscTexture(),
            color: '#4a3a28',
            transparent: true,
            opacity,
            depthWrite: false,
          }),
      ),
    [],
  )
  // Warm pools react to the lamp every frame — separate cheap material.
  const poolMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: makeSoftDiscTexture(),
        color: '#ff9d4d',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )
  const benchPool = useRef<THREE.Mesh>(null!)
  const floorPool = useRef<THREE.Mesh>(null!)

  useFrame(() => {
    const st = useExplorer.getState()
    const b = st.broken ? 0 : liveSim.brightness
    const k = b * (0.16 + atmos.demo * 0.52) // pools read strongest at night
    poolMat.opacity = k * 0.85
    if (benchPool.current) benchPool.current.visible = k > 0.015
    if (floorPool.current) floorPool.current.visible = k > 0.015
  })

  return (
    <group>
      {BLOBS.map((b, i) => (
        <mesh
          key={i}
          position={b.p}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[b.s[0], b.s[1], 1]}
          material={shadowMats[b.t]}
          renderOrder={1}
        >
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
      {/* warm light pools under the lit lamp (bench + floor) */}
      <mesh
        ref={benchPool}
        position={[0, 1.006, 0.05]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1.9, 1.7, 1]}
        material={poolMat}
        renderOrder={2}
        visible={false}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh
        ref={floorPool}
        position={[0, 0.007, 0.1]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[3.4, 3.0, 1]}
        material={poolMat}
        renderOrder={2}
        visible={false}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  )
}

// ── MEDIUM / HIGH: soft contact grounding ────────────────────

function SoftGrounding() {
  const rank = useQualityRank()
  if (rank === 0) return null
  const high = rank >= 2
  return (
    <ContactShadows
      position={[0, 1.002, 0]}
      scale={[3.7, 2.1]}
      far={1.25}
      resolution={high ? 512 : 256}
      blur={high ? 2.7 : 2.3}
      opacity={0.4}
      color="#33241a"
      frames={1}
    />
  )
}

/** One mount point for the whole per-mode art layer. */
export default function QualityArt() {
  const rank = useQualityRank()
  return (
    <>
      {rank === 0 ? <FakeGrounding /> : null}
      <SoftGrounding />
    </>
  )
}
