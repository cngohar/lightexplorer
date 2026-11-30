'use client'

/** Quality-aware contact shadows / blob grounding under the furniture. */

import { useMemo } from 'react'
import * as THREE from 'three'
import { ContactShadows } from '@react-three/drei'
import { useQualityAtLeast, useQualityRank } from '@/lib/explorer-quality'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

function BlobGrounding() {
  const low = useQualityRank() === 0
  const tex = useMemo(() => makeSoftDiscTexture(), [])
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        color: '#5a4a38',
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
    [tex],
  )
  if (!low) return null
  const blobs: { p: [number, number, number]; s: number }[] = [
    { p: [0, 0.012, 0.3], s: 3.1 },
    { p: [-2.75, 0.012, -0.8], s: 2.4 },
    { p: [2.85, 0.012, -0.4], s: 2.4 },
  ]
  return (
    <group>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[b.s, b.s * 0.7]} />
          <primitive object={mat} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

export function WorkshopGrounding() {
  const mid = useQualityAtLeast(1)
  if (mid) {
    return (
      <ContactShadows
        position={[0, 1.005, 0.2]}
        scale={[6.4, 3.4]}
        far={1.1}
        blur={2.4}
        opacity={0.42}
        frames={1}
        resolution={512}
      />
    )
  }
  return <BlobGrounding />
}

/** Shadow budget follows the quality tier (same policy as the 1879 lab). */
