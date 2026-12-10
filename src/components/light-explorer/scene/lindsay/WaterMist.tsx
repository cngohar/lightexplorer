import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, Object3D } from 'three'
import { APPARATUS_DETAIL, type DetailProps } from '../voltaic/apparatus-detail'
import { sampleMist } from './mist-physics'

export function WaterMist({ glass, quality, reduced }: DetailProps & { glass: boolean }) {
  const mesh = useRef<InstancedMesh>(null), elapsed = useRef(0)
  const pose = useMemo(() => new Object3D(), [])
  const count = APPARATUS_DETAIL[quality].mist
  const write = useCallback((time: number) => {
    const batch = mesh.current
    if (!batch) return
    for (let i=0; i<count; i++) {
      const seed = (i+1)*0.61803 % 1
      const f = (seed + time*(1.6+seed*0.6)) % 1
      sampleMist(pose.position, f, seed, glass)
      const r = 0.0013 + 0.0014 * seed
      pose.scale.set(r, r*(glass && f>0.7 ? 1.6 : 1.04), r)
      pose.updateMatrix()
      batch.setMatrixAt(i, pose.matrix)
    }
    batch.instanceMatrix.needsUpdate = true
  }, [count, pose, glass])
  useLayoutEffect(() => { write(0) }, [write, reduced, quality])
  useFrame((_,dt) => {
    if (reduced || quality === 'low') return
    elapsed.current += Math.min(dt,0.15)
    write(elapsed.current)
  })
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false} name="Water mist">
    <sphereGeometry args={[1,quality === 'high' ? 9 : 6,5]} /><meshStandardMaterial color="#c2e6e1"
      roughness={0.14} transparent opacity={0.83} depthWrite={false} /></instancedMesh>
}
