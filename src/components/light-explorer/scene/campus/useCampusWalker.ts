import { useLayoutEffect, useRef, type RefObject } from 'react'
import { Group, MathUtils } from 'three'
import { SLOTS, type Action, type StationId } from '../edison/factory-work'
import { sameLevel, type CampusPoint } from './campus-position'
import type { CampusControls, WalkTarget } from './useCampusControls'

export function useCampusWalker<T extends WalkTarget>({ controls, animation, reducedMotion, active = true, speed, floor, route, step, origin, onMove, onArrive }: {
  controls: RefObject<CampusControls<T>>
  animation: Action | null
  reducedMotion: boolean
  active?: boolean
  speed: number
  floor: (point: CampusPoint) => number
  route: (from: CampusPoint, to: CampusPoint) => CampusPoint[]
  step: (from: CampusPoint, to: CampusPoint) => CampusPoint
  origin: (station: StationId) => [number, number, number]
  onMove: (point: CampusPoint) => void
  onArrive: (target: T) => void
}) {
  const actor = useRef<Group>(null)
  const grip = useRef<Group>(null)
  const fraction = useRef(0)
  const gesture = useRef<Action | null>(null)
  const pose = useRef({ stride: 0, moving: false })
  const path = useRef<{ target: T | null; points: CampusPoint[] }>({ target: null, points: [] })

  useLayoutEffect(() => {
    if (!active) return
    const point = controls.current.position
    actor.current?.position.set(point.x, floor(point), point.z)
  }, [active, controls, floor])

  const advance = (dt: number, frozen = false) => {
    if (!active || !actor.current) return
    const { position, rotation } = actor.current
    const input = controls.current
    const { keys, target } = input
    pose.current.moving = false
    if (gesture.current !== animation) {
      gesture.current = animation
      fraction.current = 0
    }

    if (path.current.target !== target) path.current = { target, points: target ? route(input.position, target) : [] }
    if (target && !path.current.points.length) input.target = null
    const waypoint = path.current.points[0]
    let facing = rotation.y

    if (animation) {
      const slot = SLOTS[animation.slot]
      const [x, , z] = origin(slot.station)
      facing = Math.atan2(position.x - x - slot.point[0], position.z - z - slot.point[2])
    } else if (!input.busy && !frozen) {
      const dx = waypoint ? waypoint.x - position.x : Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
      const dz = waypoint ? waypoint.z - position.z : Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'))
      const distance = Math.hypot(dx, dz)
      if (distance > 0.001) {
        const scale = Math.min(waypoint ? distance : Infinity, speed * dt) / distance
        const next = step(input.position, { x: position.x + dx * scale, z: position.z + dz * scale })
        const moved = Math.hypot(next.x - position.x, next.z - position.z)
        if (moved > 0.0005) {
          facing = Math.atan2(position.x - next.x, position.z - next.z)
          pose.current.moving = true
          pose.current.stride += moved * 8.5
          position.set(next.x, floor(next), next.z)
          Object.assign(input.position, next)
          onMove(next)
        }
      }

      if (waypoint && sameLevel(waypoint, input.position) && Math.hypot(waypoint.x - position.x, waypoint.z - position.z) < 0.009) {
        path.current.points.shift()
        if (!path.current.points.length && target) {
          input.target = null
          onArrive(target)
        }
      }
    }

    const turn = facing - rotation.y
    rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 20))
    return position
  }

  return { actor, grip, fraction, pose, advance }
}

export type CampusWalker = ReturnType<typeof useCampusWalker>
