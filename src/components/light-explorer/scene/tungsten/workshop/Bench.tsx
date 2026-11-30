'use client'

/** Period work bench — turned legs, aprons, tiled plank top. Shared
 *  by all stations; geometry identical to the pre-split original. */

import { useWood, useTiledWood } from './shared'

export function Bench({
  position,
  rotation = 0,
  w = 2.4,
  d = 1.0,
}: {
  position: [number, number, number]
  rotation?: number
  w?: number
  d?: number
}) {
  const top = useWood('#a8805a', 0.8, useTiledWood('#a8805a', '#6e4f30', 12, 2, 1))
  const leg = useWood('#7a5a3a', 0.85, useTiledWood('#7a5a3a', '#543a20', 13, 1, 2))
  const apron = useWood('#8a6a45', 0.85, useTiledWood('#8a6a45', '#5f4426', 14, 2, 1))
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.98, 0]} material={top} castShadow receiveShadow>
        <boxGeometry args={[w, 0.055, d]} />
      </mesh>
      <mesh position={[0, 0.9, d / 2 - 0.06]} material={apron}>
        <boxGeometry args={[w - 0.12, 0.16, 0.03]} />
      </mesh>
      <mesh position={[0, 0.9, -d / 2 + 0.06]} material={apron}>
        <boxGeometry args={[w - 0.12, 0.16, 0.03]} />
      </mesh>
      {[
        [-w / 2 + 0.12, -d / 2 + 0.1],
        [w / 2 - 0.12, -d / 2 + 0.1],
        [-w / 2 + 0.12, d / 2 - 0.1],
        [w / 2 - 0.12, d / 2 - 0.1],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.47, z]} material={leg} castShadow>
          <boxGeometry args={[0.09, 0.94, 0.09]} />
        </mesh>
      ))}
    </group>
  )
}
