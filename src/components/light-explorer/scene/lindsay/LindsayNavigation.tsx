import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import { INCH_M, type RailDistance } from '@/data/lindsay-era'
import { hasOpenDialog } from '@/components/ui/dialog'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import { ARRIVAL, ARRIVAL_LOOK, EYE_HEIGHT, STATIONS, areaAt, nearestStation, railFocus, type Area, type Destination, type Point, type StationId } from './lindsay-layout'
import { canStand, moveVisitor, walkingRoute } from './lindsay-route'
import { useVisitorCamera } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'

const workRoutes = { canStand, walkingRoute, moveVisitor }

export type StudyTarget = WalkTarget & { path: Point[]; destination?: Destination }
export function LindsayNavigation({ controls, work, station, pageInches, reduced, arrive, onLocation }: {
  work: VisitorWork; controls: RefObject<CampusControls<StudyTarget>>; station: StationId | null; pageInches: RailDistance | null; reduced: boolean
  arrive: (id?: Destination) => void; onLocation: (area: Area, nearby: StationId | null) => void
}) {
  const { gl, size } = useThree()
  const { aim, update, visitor } = useVisitorCamera(work, reduced)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const aiming = useRef(true)
  const previousFocus = useRef<string | null>(null)
  const previousRoom = useRef('')
  const route = useRef<{ target: StudyTarget | null; leg: number }>({ target: null, leg: 0 })
  useLayoutEffect(() => {
    aim.position.set(...ARRIVAL)
    aim.rotation.order = 'YXZ'
    aim.lookAt(...ARRIVAL_LOOK)
  }, [aim])

  useEffect(() => {
    const canvas = gl.domElement
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || work.active || controls.current.busy || hasOpenDialog()) return
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const last = drag.current
      if (!last || e.pointerId !== last.id || controls.current.busy) return
      const dx = e.clientX - last.x, dy = e.clientY - last.y
      if (dx || dy) {
        aiming.current = false
        aim.rotation.y -= dx * 0.004
        aim.rotation.x = MathUtils.clamp(aim.rotation.x - dy * 0.004, -1.35, 1.35)
        last.x = e.clientX; last.y = e.clientY
      }
    }
    const up = () => { drag.current = null }
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    canvas.addEventListener('lostpointercapture', up)
    window.addEventListener('blur', up)
    return () => {
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('lostpointercapture', up); window.removeEventListener('blur', up)
    }
  }, [controls, aim, gl, work])

  useFrame((_, delta) => {
    const input = controls.current, { position, target, keys } = input
    const dt = Math.min(0.35, delta), blend = reduced ? 1 : 1 - Math.exp(-dt * 7)
    if (input.busy || hasOpenDialog()) { keys.clear(); return }
    const face = (yaw: number, pitch: number, fraction: number) => {
      const turn = yaw - aim.rotation.y
      aim.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * fraction
      aim.rotation.x = MathUtils.lerp(aim.rotation.x, pitch, fraction)
    }
    if (route.current.target !== target) {
      route.current = { target, leg: 0 }
      aiming.current = true
    }
    if (work.active) {
      if (!document.hidden) work.advance(position, 0, workRoutes, dt, reduced)
    } else if (target) {
      let budget = 3.65 * dt
      while (budget > 0 && route.current.leg < target.path.length) {
        const node = target.path[route.current.leg]
        const dx = node.x - position.x, dz = node.z - position.z, dist = Math.hypot(dx, dz)
        const step = Math.min(budget, dist)
        if (dist > 0) {
          position.x += dx * step / dist; position.z += dz * step / dist
          if (!reduced && aiming.current) face(Math.atan2(-dx, -dz), -0.045, blend)
        }
        budget -= step
        if (step < dist) break
        route.current.leg++
      }
      if (route.current.leg >= target.path.length) {
        input.target = null
        if (target.destination === 'street' || target.destination === 'entrance') {
          const look = target.destination === 'street' ? ARRIVAL_LOOK : [-1.4, 1.4, -9]
          aim.position.set(position.x, EYE_HEIGHT, position.z)
          aim.lookAt(look[0], look[1], look[2])
        }
        arrive(target.destination)
      }
    } else if (keys.size) {
      const yaw = aim.rotation.y
      const forward = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      const side = Number(keys.has('d')) - Number(keys.has('a'))
      const stride = 2.55 * dt / Math.max(1, Math.hypot(forward, side))
      Object.assign(position, moveVisitor(position, (Math.cos(yaw) * side - Math.sin(yaw) * forward) * stride,
        -(Math.sin(yaw) * side + Math.cos(yaw) * forward) * stride))
      aim.rotation.y += dt * 1.55 * (Number(keys.has('arrowleft')) - Number(keys.has('arrowright')))
    }
    const area = areaAt(position), near = nearestStation(position)
    const place = area + '/' + near
    if (place !== previousRoom.current) {
      previousRoom.current = place
      onLocation(area, near)
    }
    const stop = station && !target ? STATIONS[station] : null
    const page = stop?.id === 'rail' && pageInches !== null
    const focus = page ? 'page-' + pageInches : stop?.id ?? null
    if (focus !== previousFocus.current) aiming.current = true
    previousFocus.current = focus
    aim.position.set(position.x, MathUtils.lerp(aim.position.y, stop ? stop.eye[1] : EYE_HEIGHT, blend), position.z)
    const phone = size.width < 700 && size.height > size.width
    const side = stop && !phone ? Math.min(350, size.width * 0.37) : 0
    const lift = stop && phone ? size.height * 0.17 : 0
    const look = page ? railFocus(pageInches, INCH_M) : stop?.look
    if (look && aiming.current) {
      const dx = look[0] - position.x, dz = look[2] - position.z, dy = look[1] - aim.position.y
      face(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), blend)
    }
    update({ position, floor: 0, yaw: aim.rotation.y, pitch: aim.rotation.x, clear: canStand,
      focus: stop && look && aiming.current ? { point: look, width: page ? 0.32 : stop.width, detail: page } : null,
      offsetX: side / 2, offsetY: lift }, dt)
  }, -3)
  return visitor
}
