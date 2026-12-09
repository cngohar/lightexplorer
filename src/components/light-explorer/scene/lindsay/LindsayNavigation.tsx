import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera } from 'three'
import { INCH_M, type RailDistance } from '@/data/lindsay-era'
import { hasOpenDialog } from '@/components/ui/dialog'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import { ARRIVAL, ARRIVAL_LOOK, EYE_HEIGHT, STATIONS, areaAt, nearestStation, railFocus, type Area, type Destination, type Point, type StationId } from './lindsay-layout'
import { moveVisitor } from './lindsay-route'

export type StudyTarget = WalkTarget & { path: Point[]; destination?: Destination }
export function LindsayNavigation({ controls, station, pageInches, reduced, arrive, onLocation }: {
  controls: RefObject<CampusControls<StudyTarget>>; station: StationId | null; pageInches: RailDistance | null; reduced: boolean
  arrive: (id?: Destination) => void; onLocation: (area: Area, nearby: StationId | null) => void
}) {
  const { camera, gl, size } = useThree()
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const aiming = useRef(true)
  const previousFocus = useRef<string | null>(null)
  const previousRoom = useRef('')
  const route = useRef<{ target: StudyTarget | null; leg: number }>({ target: null, leg: 0 })
  useLayoutEffect(() => {
    camera.position.set(...ARRIVAL)
    camera.rotation.order = 'YXZ'
    camera.lookAt(...ARRIVAL_LOOK)
  }, [camera])

  useEffect(() => {
    const canvas = gl.domElement
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || controls.current.busy || hasOpenDialog()) return
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const last = drag.current
      if (!last || e.pointerId !== last.id || controls.current.busy) return
      const dx = e.clientX - last.x, dy = e.clientY - last.y
      if (dx || dy) {
        aiming.current = false
        camera.rotation.y -= dx * 0.004
        camera.rotation.x = MathUtils.clamp(camera.rotation.x - dy * 0.004, -1.35, 1.35)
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
  }, [controls, camera, gl])

  useFrame((_, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const input = controls.current, { position, target, keys } = input
    const dt = Math.min(0.35, delta), blend = reduced ? 1 : 1 - Math.exp(-dt * 7)
    if (input.busy || hasOpenDialog()) { keys.clear(); return }
    const face = (yaw: number, pitch: number, fraction: number) => {
      const turn = yaw - camera.rotation.y
      camera.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * fraction
      camera.rotation.x = MathUtils.lerp(camera.rotation.x, pitch, fraction)
    }
    if (route.current.target !== target) {
      route.current = { target, leg: 0 }
      aiming.current = true
    }
    if (target) {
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
          camera.lookAt(look[0], look[1], look[2])
        }
        arrive(target.destination)
      }
    } else if (keys.size) {
      const yaw = camera.rotation.y
      const forward = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      const side = Number(keys.has('d')) - Number(keys.has('a'))
      const stride = 2.55 * dt / Math.max(1, Math.hypot(forward, side))
      Object.assign(position, moveVisitor(position, (Math.cos(yaw) * side - Math.sin(yaw) * forward) * stride,
        -(Math.sin(yaw) * side + Math.cos(yaw) * forward) * stride))
      camera.rotation.y += dt * 1.55 * (Number(keys.has('arrowleft')) - Number(keys.has('arrowright')))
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
    camera.position.set(position.x, MathUtils.lerp(camera.position.y, stop ? stop.eye[1] : EYE_HEIGHT, blend), position.z)
    const phone = size.width < 700 && size.height > size.width
    const side = stop && !phone ? Math.min(350, size.width * 0.37) : 0
    const lift = stop && phone ? size.height * 0.17 : 0
    let fov = phone ? 76 : 59
    if (stop) {
      const look = page ? railFocus(pageInches, INCH_M) : stop.look
      const dx = look[0] - position.x, dz = look[2] - position.z, dy = look[1] - camera.position.y
      if (aiming.current) face(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), blend)
      const width = page ? 0.32 : stop.width
      fov = MathUtils.clamp(MathUtils.radToDeg(2 * Math.atan(width * size.height / (2 * Math.hypot(dx, dy, dz) * (size.width - side)))), page ? 14 : 27, 112)
    }
    const newFov = MathUtils.lerp(camera.fov, fov, blend)
    if (Math.abs(newFov - camera.fov) > 0.01 || camera.view?.offsetX !== side / 2 || camera.view?.offsetY !== lift ||
        camera.view?.fullWidth !== size.width || camera.view?.fullHeight !== size.height) {
      camera.fov = newFov
      camera.setViewOffset(size.width, size.height, side / 2, lift, size.width, size.height)
    }
  })
  return null
}
