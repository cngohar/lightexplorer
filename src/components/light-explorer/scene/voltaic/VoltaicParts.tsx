import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Group, MathUtils, Vector2 } from 'three'
import { stepDampedSpring } from '@/lib/particle-physics'
import { makeBrushedMetalTexture, makeOakGrainBumpTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { brassTexture, woodTexture } from '../tungsten/period-textures'
import type { Vec } from '../davy/DavyParts'
import { APPARATUS_DETAIL, type DetailProps } from './apparatus-detail'

export function Glow({ at, width, height, color, opacity }: { at: Vec; width: number; height: number; color: string; opacity: number }) {
  return <sprite position={at} scale={[width, height, 1]}><spriteMaterial color={color} map={makeSoftDiscTexture()}
    transparent opacity={opacity} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
}

export function ContactHinge({ angle, axis = 'z', at, quality, reduced, children }: DetailProps & {
  angle: number; axis?: 'x' | 'z'; at: Vec; children: ReactNode
}) {
  const hinge = useRef<Group>(null)
  const spring = useRef({ value: angle, velocity: 0 })
  useFrame((_, delta) => {
    if (!hinge.current) return
    const s = spring.current
    if (reduced || quality === 'low' || (Math.abs(s.value - angle) < 0.0002 && Math.abs(s.velocity) < 0.002)) {
      s.value = angle
      s.velocity = 0
    } else if (quality === 'medium') {
      s.value = MathUtils.damp(s.value, angle, 16, delta)
      s.velocity = 0
    } else {
      const dt = Math.min(delta, 0.1)
      const steps = Math.max(1, Math.ceil(dt * 120))
      for (let i = 0; i < steps; i++) stepDampedSpring(s, angle, 280, 23, dt / steps)
    }
    hinge.current.rotation[axis] = s.value
  })
  return <group ref={hinge} position={at}>{children}</group>
}

const terminal = [[0,0],[0.83,0],[1,0.05],[1,0.13],[0.72,0.17],[0.58,0.26],
  [0.58,0.57],[0.84,0.61],[0.84,0.69],[0.67,0.72],[0.67,0.78],[0.9,0.81],[0.9,0.94],[0.75,1],[0,1]]
  .map(([r,y]) => new Vector2(r,y))

/** A turned binding post with a slotted head. The local origin is its foot. */
export function BindingPost({ at, radius, height, quality }: Pick<DetailProps, 'quality'> & { at: Vec; radius: number; height: number }) {
  const { radial, texture } = APPARATUS_DETAIL[quality]
  return <group position={at} scale={[radius, height, radius]}>
    <mesh><latheGeometry args={[terminal, radial]} />
      <meshStandardMaterial color={texture ? '#fff0ce' : '#bd9659'} map={texture ? brassTexture() : null}
        bumpMap={quality === 'high' ? makeBrushedMetalTexture(texture) : null} bumpScale={0.00016} metalness={0.57} roughness={0.34} /></mesh>
    {texture > 0 && <mesh position-y={1.001} rotation-y={0.43}><boxGeometry args={[1.21, 0.012, 0.13]} /><meshStandardMaterial color="#594b36" /></mesh>}
  </group>
}

export function WoodBlock({ at, size, quality }: Pick<DetailProps, 'quality'> & { at: Vec; size: Vec }) {
  return <mesh position={at} receiveShadow><boxGeometry args={size} />
    <meshStandardMaterial map={woodTexture('#926747', '#68452f', 19)} roughness={0.72}
      bumpMap={quality === 'high' ? makeOakGrainBumpTexture() : null} bumpScale={0.0007} /></mesh>
}
