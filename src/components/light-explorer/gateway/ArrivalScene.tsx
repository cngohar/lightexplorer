'use client'

import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, Group, MathUtils, Shape, SRGBColorSpace } from 'three'
import WorkshopAvatar, { Block, type AvatarPose } from '../scene/WorkshopAvatar'
import type { WORKSHOPS } from './workshops'

type Workshop = (typeof WORKSHOPS)[keyof typeof WORKSHOPS]
type Point = { x: number; z: number }

export type WalkInput = { keys: Set<string>; target: Point | null; crossing: boolean }
export const DOOR_Z = -2.8
export const DOOR_TARGET = { x: 0, z: -3.65 }
const WALK_WIDTH = 3.1
const SPAWN = { x: -0.25, z: 2.6 }
const DOOR_WIDTH = 1.22
const DOOR_HEIGHT = 2.24
const DOOR_CLEARANCE = 0.4
const GABLE = new Shape().moveTo(-1.34, 0).lineTo(0, 0.82).lineTo(1.34, 0).closePath()

function WorkshopSign({ label, trim }: { label: string; trim: string }) {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = trim
    ctx.fillRect(0, 0, 768, 128)
    ctx.strokeStyle = '#bf9e6c'
    ctx.lineWidth = 3
    ctx.strokeRect(12, 12, 744, 104)
    ctx.fillStyle = '#ffebc8'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 40px Georgia'
    ctx.fillText(label, 384, 66, 680)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    return texture
  }, [label, trim])
  useEffect(() => () => map.dispose(), [map])

  return (
    <mesh position={[0, 2.63, DOOR_Z + 0.11]}>
      <planeGeometry args={[3.32, 0.53]} />
      <meshStandardMaterial map={map} />
    </mesh>
  )
}

function WorkshopFront({ workshop, door, walkToDoor }: {
  workshop: Workshop
  door: RefObject<Group | null>
  walkToDoor: () => void
}) {
  const { view, wall, trim, roof, light, sign } = workshop
  const wood = view === 'lab'
  const front = DOOR_Z - 0.22
  return (
    <>
      <group position={[0, 0, front]}>
        <Block at={[-2.32, 2.05, -1.12]} size={[3.42, 4.1, 2.4]} color={wall} />
        <Block at={[2.32, 2.05, -1.12]} size={[3.42, 4.1, 2.4]} color={wall} />
        <Block at={[0, 3.17, -1.12]} size={[DOOR_WIDTH, 1.86, 2.4]} color={wall} />
        <Block at={[0, 1.12, -1.3]} size={[1.24, 2.25, 0.08]} color={light} glow />
        <Block at={[0, 0.005, -0.4]} size={[1.38, 0.01, 1.6]} color={trim} />
        {Array.from({ length: wood ? 21 : 16 }, (_, i) => (
          <group key={i} position={[0, 0.16 + i * (wood ? 0.19 : 0.245), 0.086]}>
            {[-2.32, 2.32].map((x) => (
              <group key={x} position-x={x}>
                <Block at={[0, 0, 0]} size={[3.42, wood ? 0.021 : 0.012, 0.025]} color={trim} />
                {!wood && [-1, 0, 1].map((brick) => (
                  <Block key={brick} at={[brick * 0.96 + (i % 2 ? 0.4 : -0.08), 0.122, 0]} size={[0.013, 0.24, 0.014]} color={trim} />
                ))}
              </group>
            ))}
          </group>
        ))}
        {[-2.7, -1.48, 1.48, 2.7].map((x) => (
          <group key={x} position={[x, 0, 0.12]}>
            {[1.42, 3.26].map((y) => (
              <group key={y} position-y={y}>
                <Block at={[0, 0, 0]} size={[0.89, 1.18, 0.13]} color={trim} />
                <Block at={[0, 0.02, 0.07]} size={[0.7, 0.98, 0.04]} color={light} glow />
                <Block at={[0, 0, 0.1]} size={[0.048, 1.04, 0.045]} color={trim} />
                {[-0.17, 0.19].map((bar) => <Block key={bar} at={[0, bar, 0.1]} size={[0.75, 0.05, 0.045]} color={trim} />)}
                <Block at={[0, -0.61, 0.08]} size={[1, 0.096, 0.23]} color={roof} />
              </group>
            ))}
          </group>
        ))}
        {wood ? (
          <>
            <mesh position={[-4.01, 4.08, -1.12]} rotation={[0, Math.PI / 2, 0]}>
              <extrudeGeometry args={[GABLE, { depth: 8.02, bevelEnabled: false }]} />
              <meshStandardMaterial color={wall} />
            </mesh>
            {[-1, 1].map((side) => (
              <group key={side} position={[0, 4.49, -1.12 + side * 0.7]} rotation={[side * 0.55, 0, 0]}>
                <Block at={[0, 0, 0]} size={[8.45, 0.09, 1.66]} color={roof} />
              </group>
            ))}
          </>
        ) : (
          <>
            <Block at={[0, 4.16, -1.08]} size={[8.27, 0.18, 2.6]} color={roof} />
            <Block at={[0, 4.37, 0.02]} size={[8.03, 0.3, 0.24]} color={wall} />
            <Block at={[0, 4.55, 0.03]} size={[8.21, 0.09, 0.31]} color={roof} />
          </>
        )}
        <Block at={[2.98, 4.5, -1.46]} size={[0.5, 1.32, 0.56]} color={wall} />
        <Block at={[2.98, 5.18, -1.46]} size={[0.61, 0.12, 0.67]} color={roof} />
      </group>
      <WorkshopSign label={sign} trim={trim} />
      <group onClick={(event) => { event.stopPropagation(); walkToDoor() }}>
        {[-1, 1].map((side) => (
          <group key={side} position-x={side}>
            <Block at={[-side * 0.33, 1.12, DOOR_Z + 0.04]} size={[0.13, 2.28, 0.18]} color={trim} />
            <Block at={[0, 2.02, DOOR_Z + 0.1]} size={[0.09, 0.08, 0.22]} color={roof} />
            <Block at={[0, 1.88, DOOR_Z + 0.24]} size={[0.13, 0.23, 0.13]} color={light} glow />
            <Block at={[0, 2.02, DOOR_Z + 0.24]} size={[0.19, 0.07, 0.19]} color={roof} />
            <pointLight position={[0, 1.85, DOOR_Z + 0.43]} color={light} intensity={4.5} distance={2.4} />
          </group>
        ))}
        <Block at={[0, 2.28, DOOR_Z + 0.04]} size={[1.53, 0.16, 0.18]} color={trim} />
        <group ref={door} position={[-DOOR_WIDTH / 2, 0, DOOR_Z]}>
          <Block at={[DOOR_WIDTH / 2, DOOR_HEIGHT / 2, 0]} size={[DOOR_WIDTH, DOOR_HEIGHT, 0.08]} color={trim} />
          <Block at={[0.61, 1.65, 0.048]} size={[0.79, 0.67, 0.024]} color={roof} />
          <Block at={[0.61, 1.65, 0.06]} size={[0.67, 0.55, 0.025]} color={light} glow />
          <Block at={[0.61, 1.65, 0.08]} size={[0.045, 0.55, 0.03]} color={trim} />
          <Block at={[0.61, 0.54, 0.049]} size={[0.79, 0.74, 0.025]} color={roof} />
          <Block at={[1.03, 1.01, 0.075]} size={[0.085, 0.085, 0.075]} color="#c9a263" />
        </group>
      </group>
    </>
  )
}

function Courtyard({ workshop, onWalk }: { workshop: Workshop; onWalk: (point: Point) => void }) {
  const { ground, foliage } = workshop
  return (
    <>
      <mesh
        position={[0, -0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={({ point }) => onWalk({ x: MathUtils.clamp(point.x, -WALK_WIDTH, WALK_WIDTH), z: MathUtils.clamp(point.z, DOOR_Z + 0.3, 4.6) })}
      >
        <planeGeometry args={[80, 65]} />
        <meshStandardMaterial color={ground} />
      </mesh>
      <group>
        {Array.from({ length: 12 }, (_, row) => (
          <group key={row} position={[0, 0.003, -2.55 + row * 0.67]}>
            {[-0.78, -0.26, 0.26, 0.78].map((x, column) => (
              <Block key={x} at={[x + (row % 2 ? 0.08 : -0.07), 0, 0]} size={[0.49, 0.014, 0.62]} color={['#a59176', '#8e7b62', '#a08e74'][(row + column * 2) % 3]} />
            ))}
          </group>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <group key={side}>
          {[0, 1, 2, 3, 4].map((index) => (
            <group key={index} position={[side * (4.5 + index * 1.16), 0, -4.1 - index * 1.26]} scale={1 + (index % 3) * 0.21}>
              <Block at={[0, 1, 0]} size={[0.25, 2, 0.23]} color="#514235" />
              <mesh position={[0, 2.45, 0]} rotation={[0.2, index, 0.15]} scale={[0.85, 1.25, 0.83]}>
                <icosahedronGeometry args={[1.2, 1]} />
                <meshStandardMaterial color={foliage} flatShading />
              </mesh>
            </group>
          ))}
          <Block at={[side * 2.33, 0.16, -2.25]} size={[1.72, 0.31, 0.75]} color={workshop.trim} />
          {[0, 1, 2, 3, 4].map((shrub) => (
            <mesh key={shrub} position={[side * (1.68 + shrub * 0.32), 0.44, -2.25]} scale={[1, 0.86 + (shrub % 3) * 0.22, 1]}>
              <icosahedronGeometry args={[0.33, 1]} />
              <meshStandardMaterial color={foliage} flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

export default function ArrivalScene({ workshop, input, reducedMotion, onEnter }: {
  workshop: Workshop
  input: RefObject<WalkInput>
  reducedMotion: boolean
  onEnter: () => void
}) {
  const player = useRef<Group>(null)
  const door = useRef<Group>(null)
  const pose = useRef<AvatarPose>({ stride: 0, moving: false, reach: false })
  const arrived = useRef(false)

  useFrame(({ camera, size }, rawDelta) => {
    if (!player.current || !door.current) return
    const { position, rotation } = player.current
    const controls = input.current
    const delta = Math.min(rawDelta, 0.1)
    const { keys } = controls
    const target = controls.crossing ? DOOR_TARGET : controls.target
    const dx = target ? target.x - position.x : Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
    const dz = target ? target.z - position.z : Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'))
    const distance = Math.hypot(dx, dz)
    const beforeX = position.x
    const beforeZ = position.z

    if (!arrived.current && distance > 0.001) {
      const step = Math.min(target ? distance : Infinity, delta * 2.9) / distance
      const x = MathUtils.clamp(position.x + dx * step, -WALK_WIDTH, WALK_WIDTH)
      const atDoor = Math.abs(x) < DOOR_CLEARANCE
      if (controls.crossing || position.z >= DOOR_Z + 0.18 || atDoor) position.x = x
      position.z = MathUtils.clamp(position.z + dz * step, atDoor ? DOOR_TARGET.z : DOOR_Z + 0.18, 4.6)
      if (position.z < DOOR_Z + 0.16) controls.crossing = true
      if (position.z <= DOOR_TARGET.z + 0.01) {
        arrived.current = true
        onEnter()
      }
    }

    const traveled = Math.hypot(position.x - beforeX, position.z - beforeZ)
    pose.current.moving = traveled > 0.001
    if (pose.current.moving) {
      rotation.y = Math.atan2(beforeX - position.x, beforeZ - position.z)
      pose.current.stride += traveled * 8.2
    }

    const nearDoor = Math.abs(position.x) < 0.92 && position.z < DOOR_Z + 1.3
    const hinge = nearDoor || controls.crossing ? Math.PI * 0.56 : 0
    door.current.rotation.y = reducedMotion ? hinge : MathUtils.damp(door.current.rotation.y, hinge, 10, delta)

    const portrait = MathUtils.clamp(1 - size.width / size.height, 0, 0.75)
    const followX = reducedMotion ? 0 : position.x * 0.31
    camera.position.set(followX + 0.34, 3.8 + portrait, 9.65 + portrait * 1.85)
    camera.lookAt(followX * 0.52, 1.66 - portrait * 0.38, -0.55)
  }, -1)

  return (
    <>
      <color attach="background" args={[workshop.sky]} />
      <fog attach="fog" args={[workshop.sky, 12, 28]} />
      <hemisphereLight args={['#fff0d6', '#806956', 2.2]} />
      <directionalLight position={[-3, 7, 4]} color="#fff1cc" intensity={1.5} />
      <Courtyard workshop={workshop} onWalk={(point) => { if (!input.current.crossing) input.current.target = point }} />
      <WorkshopFront workshop={workshop} door={door} walkToDoor={() => { input.current.target = DOOR_TARGET }} />
      <group ref={player} position={[SPAWN.x, 0, SPAWN.z]}>
        <WorkshopAvatar pose={pose} reducedMotion={reducedMotion} />
      </group>
    </>
  )
}
