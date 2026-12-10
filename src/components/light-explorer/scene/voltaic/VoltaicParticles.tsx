import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, InstancedMesh, Object3D, Vector3, type Curve } from 'three'
import type { Vec } from '../davy/DavyParts'
import { APPARATUS_DETAIL, ballisticOffset, type DetailProps } from './apparatus-detail'

const UP = new Vector3(0, 1, 0)
const MIN_SCALE = 0.000001

/** Arrows sit on the physical lead. Their spacing and speed are illustrative. */
export function CurrentTrace({ curve, reverse = false, amps, radius, quality, reduced }: DetailProps & {
  curve: Curve<Vector3>; reverse?: boolean; amps: number; radius: number
}) {
  const mesh = useRef<InstancedMesh>(null)
  const phase = useRef(0)
  const pose = useMemo(() => new Object3D(), [])
  const tangent = useMemo(() => new Vector3(), [])
  const length = useMemo(() => curve.getLength(), [curve])
  const path = useMemo(() => curve.getSpacedPoints(Math.min(2000, Math.max(48, Math.ceil(length/(radius*2))))), [curve, length, radius])
  const count = Math.min(56, Math.max(1, Math.ceil(length / (radius * 60)))) * APPARATUS_DETAIL[quality].stems
  const write = useCallback((offset: number) => {
    const batch = mesh.current
    if (!batch) return
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count + offset) % 1
      const t = (reverse ? 1 - u : u) * (path.length - 1)
      const j = Math.min(path.length - 2, Math.floor(t))
      pose.position.lerpVectors(path[j], path[j+1], t-j)
      tangent.subVectors(path[j+1], path[j]).normalize()
      if (reverse) tangent.negate()
      pose.quaternion.setFromUnitVectors(UP, tangent)
      pose.scale.set(radius, radius * 3.8, radius)
      pose.updateMatrix()
      batch.setMatrixAt(i, pose.matrix)
    }
    batch.instanceMatrix.needsUpdate = true
  }, [count, path, pose, tangent, radius, reverse])
  useLayoutEffect(() => { write(0) }, [write, reduced, quality])
  useFrame((_, dt) => {
    if (reduced || quality === 'low' || amps <= 0) return
    phase.current = (phase.current + Math.min(dt, 0.15) * (0.08 + 0.32 * amps / (amps + 1)) / length) % 1
    write(phase.current)
  })
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} visible={amps > 0} frustumCulled={false} name="Conventional current">
    <coneGeometry args={[1, 1, quality === 'high' ? 8 : 5]} /><meshBasicMaterial color="#ffce77" toneMapped={false} />
  </instancedMesh>
}

/** Gas rises from the immersed plates to the meniscus, where each bubble disappears. */
export function CellBubbles({ sites, bottom, surface, spread, radius, activity, quality, reduced }: DetailProps & {
  sites: readonly Vec[]; bottom: number; surface: number; spread: number; radius: number; activity: number
}) {
  const mesh = useRef<InstancedMesh>(null)
  const pose = useMemo(() => new Object3D(), [])
  const age = useRef(0)
  const count = Math.max(sites.length, APPARATUS_DETAIL[quality].bubbles * sites.length)
  const write = useCallback((time: number) => {
    const batch = mesh.current
    if (!batch) return
    for (let i = 0; i < count; i++) {
      const [x,y,z] = sites[i % sites.length]
      const f = (time * (0.83 + (i % 4) * 0.08) + (i + 1) * 0.61803) % 1
      const a = i * 2.39996, sway = f * spread * 0.1
      pose.position.set(x + Math.sin(a) * spread + Math.sin(a + f * 5) * sway, y + bottom + (surface - bottom) * f,
        z + Math.cos(a) * spread * 0.62)
      pose.scale.setScalar(radius * (0.52 + f * 0.65) * (0.75 + 0.25 * Math.sin(a)))
      pose.updateMatrix()
      batch.setMatrixAt(i, pose.matrix)
    }
    batch.instanceMatrix.needsUpdate = true
  }, [count, sites, bottom, surface, radius, spread, pose])
  useLayoutEffect(() => { write(0) }, [write, quality, reduced])
  useFrame((_, dt) => {
    if (reduced || quality === 'low' || activity <= 0) return
    age.current += Math.min(dt, 0.15) * (0.35 + activity * 0.85)
    write(age.current)
  })
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false} visible={activity > 0 && surface > bottom} name="Electrode bubbles">
    <sphereGeometry args={[1, quality === 'high' ? 9 : 6, 5]} /><meshStandardMaterial color="#d2e8d6" roughness={0.17} transparent opacity={0.72} depthWrite={false} />
  </instancedMesh>
}

export function HotSpecks({ quality, at, floor, color, halfWidth = 0, speed = 1, rate = 1, burst = false }: {
  quality: DetailProps['quality']; at: Vec; floor: number; color: string; halfWidth?: number; speed?: number; rate?: number; burst?: boolean
}) {
  const mesh = useRef<InstancedMesh>(null)
  const elapsed = useRef(0)
  const pose = useMemo(() => new Object3D(), [])
  const colors = useMemo(() => ({ hot: new Color(color), cool: new Color('#ac4125'), value: new Color() }), [color])
  const count = APPARATUS_DETAIL[quality].sparks
  useFrame((_, dt) => {
    const batch = mesh.current
    if (!batch) return
    if (burst && elapsed.current > 0.52) {
      batch.visible = false
      return
    }
    elapsed.current += Math.min(dt, 0.12) * rate
    for (let i = 0; i < count; i++) {
      const seed = (i + 1) * 0.61803 % 1
      const period = 0.48 + seed * 0.27
      const age = burst ? elapsed.current - seed * 0.05 : (elapsed.current + i * 0.141) % period
      const angle = i * 2.39996
      const v = speed * (0.09 + seed * 0.13)
      const y = ballisticOffset(speed * (0.26 + seed * 0.35), -2.7, 1.3, age)
      pose.position.set((i % 2 ? halfWidth : -halfWidth) + ballisticOffset(Math.cos(angle) * v, 0, 1.3, age),
        Math.max(floor, y), ballisticOffset(Math.sin(angle) * v, 0, 1.3, age))
      const life = Math.min(1, Math.max(0, age / 0.46))
      const r = age < 0 || age > 0.46 ? MIN_SCALE : (1 - life) * (0.0009 + seed * 0.0007) * speed
      pose.scale.set(r, r * (y > floor ? 2.3 : 0.65), r)
      pose.rotation.z = -Math.cos(angle) * (0.65 + age * 4)
      pose.updateMatrix()
      batch.setMatrixAt(i, pose.matrix)
      batch.setColorAt(i, colors.value.lerpColors(colors.hot, colors.cool, life))
    }
    batch.instanceMatrix.needsUpdate = true
    if (batch.instanceColor) batch.instanceColor.needsUpdate = true
  })
  return <instancedMesh ref={mesh} position={at} frustumCulled={false} args={[undefined, undefined, count]} name="Cooling incandescent particles">
    <octahedronGeometry /><meshBasicMaterial toneMapped={false} />
  </instancedMesh>
}
