'use client'

import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, Group, MathUtils } from 'three'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

const BOX = new BoxGeometry()

export function Block({ at, size, color, glow = false }: {
  at: [number, number, number]
  size: [number, number, number]
  color: string
  glow?: boolean
}) {
  return (
    <mesh position={at} scale={size} geometry={BOX}>
      <meshStandardMaterial color={color} emissive={glow ? color : '#000000'} emissiveIntensity={0.65} />
    </mesh>
  )
}

export type AvatarPose = { stride: number; moving: boolean; reach: boolean }

export default function WorkshopAvatar({ pose, reducedMotion }: {
  pose: RefObject<AvatarPose>
  reducedMotion: boolean
}) {
  const body = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const shadow = useMemo(() => makeSoftDiscTexture(), [])

  useFrame((_, delta) => {
    if (!body.current || !leftArm.current || !rightArm.current || !leftLeg.current || !rightLeg.current) return
    const { moving, stride, reach } = pose.current
    const gait = !reducedMotion && moving ? Math.sin(stride) * 0.58 : 0
    leftArm.current.rotation.x = -gait * 0.78
    const arm = reach ? 1.22 : gait * 0.78
    rightArm.current.rotation.x = reach && !reducedMotion
      ? MathUtils.damp(rightArm.current.rotation.x, arm, 14, delta)
      : arm
    leftLeg.current.rotation.x = gait
    rightLeg.current.rotation.x = -gait
    body.current.position.y = Math.abs(gait) * 0.06
  })

  return (
    <>
    <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.06, 0.77]} />
      <meshBasicMaterial map={shadow} transparent opacity={0.56} color="#302318" depthWrite={false} />
    </mesh>
    <group ref={body}>
      <Block at={[0, 0.86, 0]} size={[0.49, 0.52, 0.34]} color="#384f42" />
      <Block at={[0, 0.64, 0]} size={[0.43, 0.17, 0.33]} color="#33343a" />
      <Block at={[0, 0.91, 0.182]} size={[0.21, 0.33, 0.05]} color="#976541" />
      <Block at={[0, 1.24, 0]} size={[0.31, 0.34, 0.3]} color="#cb9873" />
      <Block at={[0, 1.29, 0.143]} size={[0.3, 0.19, 0.056]} color="#554039" />
      <Block at={[0, 1.39, 0]} size={[0.41, 0.07, 0.39]} color="#524032" />
      <Block at={[0, 1.46, 0.02]} size={[0.34, 0.12, 0.29]} color="#916b49" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <group ref={side < 0 ? leftArm : rightArm} position={[side * 0.31, 1.05, 0]}>
            <Block at={[0, -0.15, 0]} size={[0.15, 0.35, 0.19]} color="#476253" />
            <Block at={[0, -0.35, 0]} size={[0.13, 0.12, 0.15]} color="#cb9873" />
          </group>
          <group ref={side < 0 ? leftLeg : rightLeg} position={[side * 0.112, 0.63, 0]}>
            <Block at={[0, -0.24, 0]} size={[0.19, 0.49, 0.23]} color="#3b3c43" />
            <Block at={[0, -0.53, -0.048]} size={[0.2, 0.14, 0.33]} color="#332924" />
          </group>
        </group>
      ))}
    </group>
    </>
  )
}
