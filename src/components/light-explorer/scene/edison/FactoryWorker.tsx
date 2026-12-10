'use client'

import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils, Quaternion, Vector3 } from 'three'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { Block } from '../WorkshopAvatar'
import type { EraId } from '@/lib/store/types'
import type { VisitorWork } from '../campus/visitor-work'
import type { Action, Portable } from './factory-work'

const SHIRT = '#c9baa0'
const VEST = '#3a4d43'
const LEATHER = '#775032'
const SKIN = '#c59575'
const DOWN = new Vector3(0, -1, 0)
const BOOT = '#312920'

export default function FactoryWorker({ era, pose, action, progress, grip, held, reducedMotion, children, work }: {
  era?: EraId; work?: VisitorWork; pose: RefObject<{ stride: number; moving: boolean }>; action?: Action | null; progress?: RefObject<number>; grip?: RefObject<Group | null>
  held?: Portable | null; reducedMotion: boolean; children?: ReactNode
}) {
  const vest = era === 'tungsten' ? '#4f5156' : era === 'langmuir' ? '#455b5b' : era === 'cfl' ? '#425b70' : VEST
  const shirt = era === 'langmuir' ? '#d2c9b6' : era === 'cfl' ? '#d8dde0' : SHIRT
  const torso = useRef<Group>(null!)
  const head = useRef<Group>(null!)
  const leftArm = useRef<Group>(null!)
  const rightArm = useRef<Group>(null!)
  const leftElbow = useRef<Group>(null!)
  const rightElbow = useRef<Group>(null!)
  const leftLeg = useRef<Group>(null!)
  const rightLeg = useRef<Group>(null!)
  const gaitBlend = useRef(0)
  const shadow = useMemo(() => makeSoftDiscTexture(), [])
  const gripSpace = useMemo(() => new Quaternion(), [])
  const upright = useMemo(() => new Quaternion(), [])

  const ik = useMemo(() => ({ goal: new Vector3(), elbow: new Vector3(), axis: new Vector3(), pole: new Vector3(),
    upper: new Quaternion(), lower: new Quaternion() }), [])

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.11)
    const { moving, stride } = pose.current
    const t = progress?.current ?? 0
    const effect = action?.effect
    const reach = work ? work.reach : action ? (reducedMotion ? 0.85 : Math.sin(Math.PI * t) ** 0.75) : 0
    const carry = Boolean(held || action?.verb === 'take')
    const twoHands = held === 'lamp' || held === 'globe' || action?.part === 'lamp' || action?.part === 'globe'
    gaitBlend.current = reducedMotion ? 0 : MathUtils.damp(gaitBlend.current, Number(moving), 14, dt)
    const gait = Math.sin(stride) * gaitBlend.current
    const winding = effect === 'wind' || effect === 'rewind'
    const working = effect === 'cut' || effect === 'blow' || effect === 'pump' || effect === 'mix' || effect === 'press' || winding || effect === 'fill'
    const strokes = reducedMotion ? 0 : Math.sin(t * Math.PI * (effect === 'pump' ? 5 : 7)) * reach
    const idle = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 2.6) * 0.012 * (1 - gaitBlend.current)
    const ease = reducedMotion ? 1 : 1 - Math.exp(-18 * dt)

    if (work) {
      rightArm.current.quaternion.identity()
      rightElbow.current.quaternion.identity()
      rightArm.current.scale.setScalar(1)
    }
    torso.current.position.y = Math.abs(gait) * 0.033 + idle
    torso.current.rotation.x = -0.04 * gaitBlend.current - reach * (effect === 'blow' ? 0.27 : 0.18)
    if (work) torso.current.position.z = -0.66 * Math.sin(torso.current.rotation.x) - 0.028 * reach
    torso.current.rotation.z = gait * 0.055
    head.current.rotation.x = -reach * (effect === 'blow' ? 0.05 : 0.16)
    rightArm.current.rotation.x = MathUtils.lerp(rightArm.current.rotation.x,
      carry ? 0.52 + reach * 0.75 : gait * 0.43 + reach * (effect === 'seal' ? 1.86 : 1.37), ease)
    leftArm.current.rotation.x = MathUtils.lerp(leftArm.current.rotation.x,
      twoHands ? 0.56 + reach * 0.6 : -gait * 0.45 + (working ? reach * 0.9 : 0), ease)
    rightArm.current.rotation.z = (twoHands ? -0.31 : -0.05) + (effect === 'cut' || effect === 'mix' || winding ? strokes * 0.33 : 0)
    leftArm.current.rotation.z = twoHands ? 0.4 : 0.055
    rightElbow.current.rotation.x = MathUtils.lerp(rightElbow.current.rotation.x,
      (carry ? 0.94 - reach * 0.74 : 0.14 + reach * 0.28) + (working ? strokes * 0.29 : 0), ease)
    leftElbow.current.rotation.x = (twoHands ? 1.09 : 0.14) + (working ? reach * 0.51 : 0)
    leftLeg.current.rotation.x = gait * 0.51
    rightLeg.current.rotation.x = -gait * 0.51
    if (work && reach > 0 && rightArm.current.parent) {
      // Solve shoulder and elbow in shoulder space so the hand stays on the
      // moving jug handle, including while turning or working at a rotated bench.
      const arm = rightArm.current, elbow = rightElbow.current
      const goal = arm.parent!.worldToLocal(ik.goal.copy(work.hand))
      const upper = 0.263, lower = 0.195
      const stretch = Math.max(1, goal.length() / (upper + lower - 0.004))
      const distance = MathUtils.clamp(goal.length() / stretch, 0.075, upper + lower - 0.001)
      const along = (upper * upper - lower * lower + distance * distance) / (2 * distance)
      ik.axis.copy(goal).normalize()
      ik.pole.set(0.65, -1, 0.3).addScaledVector(ik.axis, -ik.pole.dot(ik.axis)).normalize()
      ik.elbow.copy(ik.axis).multiplyScalar(along).addScaledVector(ik.pole, Math.sqrt(Math.max(0, upper * upper - along * along)))
      ik.lower.setFromUnitVectors(DOWN, goal.divideScalar(stretch).sub(ik.elbow).normalize())
      ik.upper.setFromUnitVectors(DOWN, ik.elbow.normalize())
      arm.quaternion.slerp(ik.upper, reach)
      elbow.quaternion.slerp(ik.lower.premultiply(ik.upper.invert()), reach)
      arm.scale.setScalar(MathUtils.lerp(1, stretch, reach))
    }
    if (grip?.current && torso.current.parent) {
      torso.current.parent.getWorldQuaternion(upright)
      // Follow the wrist without tipping the glass as the elbow bends.
      grip.current.parent?.getWorldQuaternion(gripSpace)
      grip.current.quaternion.copy(gripSpace.invert()).multiply(upright)
    }
  }, -1)

  return (
    <>
      <mesh position-y={0.015} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.05, 0.81]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.68} color="#241910" depthWrite={false} />
      </mesh>
      <group ref={torso}>
        {work && <mesh position-y={0.67} scale={[0.186, 0.10, 0.14]}>
          <sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#4b4844" roughness={0.94} />
        </mesh>}
        <mesh position={[0, 0.89, 0]} scale={[1, 1, 0.72]}>
          <cylinderGeometry args={[0.225, 0.18, 0.43, 10]} />
          <meshStandardMaterial color={vest} roughness={0.92} />
        </mesh>
        <Block at={[0, 0.68, 0.01]} size={[0.386, 0.055, 0.277]} color={BOOT} />
        <Block at={[0, 0.82, -0.145]} size={[0.285, 0.49, 0.048]} color={LEATHER} />
        <Block at={[0, 0.784, -0.173]} size={[0.145, 0.109, 0.016]} color="#926643" />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.103, 0.98, 0.143]} rotation-z={side * 0.23}>
            <Block at={[0, 0, 0]} size={[0.041, 0.295, 0.021]} color={LEATHER} />
          </group>
        ))}
        <group ref={head} position-y={1.11}>
          <mesh position={[0, 0.133, -0.011]} scale={[0.138, 0.174, 0.126]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
          <mesh position={[0, 0.109, -0.127]} scale={[0.035, 0.041, 0.046]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
          <Block at={[0, 0.057, -0.128]} size={[0.097, 0.034, 0.022]} color="#574033" />
          <mesh position-y={0.274} scale={[1, 1, 1.12]}>
            <cylinderGeometry args={[0.149, 0.185, 0.085, 12]} />
            <meshStandardMaterial color="#6f5b46" roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.224, -0.065]} scale={[1, 1, 1.11]}>
            <cylinderGeometry args={[0.184, 0.184, 0.022, 12]} />
            <meshStandardMaterial color="#4d3d30" />
          </mesh>
        </group>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.24, 1.055, 0]}>
            <group ref={side < 0 ? leftArm : rightArm}>
              {work && <mesh scale={[0.08, 0.085, 0.08]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={shirt} /></mesh>}
              <mesh position-y={-0.129}>
                <cylinderGeometry args={[0.082, 0.064, 0.272, 9]} />
                <meshStandardMaterial color={shirt} roughness={0.9} />
              </mesh>
              <group ref={side < 0 ? leftElbow : rightElbow} position-y={-0.263}>
                {work && <mesh scale={[0.064, 0.065, 0.062]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={shirt} /></mesh>}
                <mesh position-y={-0.081}>
                  <cylinderGeometry args={[0.064, 0.048, 0.188, 9]} />
                  <meshStandardMaterial color={shirt} />
                </mesh>
                <mesh position-y={-0.195} scale={[0.055, 0.067, 0.046]}>
                  <sphereGeometry args={[1, 9, 6]} />
                  <meshStandardMaterial color={SKIN} />
                </mesh>
                {side > 0 && <group ref={grip} name="Worker grip" position={[0, -0.188, -0.047]}>{children}</group>}
              </group>
            </group>
          </group>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <group key={side} ref={side < 0 ? leftLeg : rightLeg} position={[side * 0.105, 0.65, 0]}>
          <mesh position-y={-0.23}>
            <cylinderGeometry args={[0.096, 0.071, 0.477, 9]} />
            <meshStandardMaterial color="#4b4844" roughness={0.95} />
          </mesh>
          <mesh position={[0, -0.534, -0.048]} scale={[1, 1, 1.65]}>
            <cylinderGeometry args={[0.09, 0.094, 0.13, 9]} />
            <meshStandardMaterial color={BOOT} roughness={0.78} />
          </mesh>
        </group>
      ))}
    </>
  )
}
