import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera } from 'three'
import { hasOpenDialog } from '@/components/ui/dialog'
import type { CampusControls } from '../campus/useCampusControls'
import { walkingGrid } from '../campus/walking-grid'
import { BUNHILL_LAYOUT } from './delarue-bunhill-layout'
import { MARYLEBONE_LAYOUT } from './delarue-marylebone-layout'
import { canStandIn, type Point, type Stop, type Venue } from './delarue-layout'

function routesFor(venue: Venue) {
  const canStand = (p: Point) => canStandIn(venue, p)
  return { canStand, ...walkingGrid(canStand) }
}
export const VENUES = { 'bunhill-row': BUNHILL_LAYOUT, 'marylebone-1836': MARYLEBONE_LAYOUT }
export const ROUTES = { 'bunhill-row': routesFor(BUNHILL_LAYOUT), 'marylebone-1836': routesFor(MARYLEBONE_LAYOUT) }
export type Walk = Point & { path: Point[]; stop?: Stop }
export function DeLaRueWalk({
  venue,
  controls,
  focus,
  reduced,
  single,
  arrive,
  onArea,
}: {
  venue: Venue
  controls: RefObject<CampusControls<Walk>>
  focus: Stop | null
  reduced: boolean
  single: boolean
  arrive: (stop?: Stop) => void
  onArea: (place: string) => void
}) {
  const { camera, gl, size } = useThree()
  const leg = useRef({ target: null as Walk | null, index: 0 })
  const aiming = useRef(true),
    lastArea = useRef('')
  useLayoutEffect(() => {
    const start = venue.stops[0]
    camera.position.set(start.eye.x, 1.63, start.eye.z)
    camera.rotation.order = 'YXZ'
    camera.lookAt(...start.look)
  }, [camera, venue])
  useLayoutEffect(() => {
    aiming.current = true
  }, [focus, single])
  useEffect(() => {
    const canvas = gl.domElement
    let drag: { id: number; x: number; y: number } | null = null
    const down = (e: PointerEvent) => {
      if (e.button || controls.current.busy || hasOpenDialog()) return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId || controls.current.busy) return
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (dx || dy) {
        aiming.current = false
        camera.rotation.y -= dx * 0.004
        camera.rotation.x = MathUtils.clamp(camera.rotation.x - dy * 0.004, -1.36, 1.36)
        drag.x = e.clientX
        drag.y = e.clientY
      }
    }
    const up = () => {
      drag = null
    }
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('lostpointercapture', up)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    window.addEventListener('blur', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', up)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      window.removeEventListener('blur', up)
    }
  }, [camera, gl, controls])
  useFrame((_, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const input = controls.current,
      { position: p, keys, target } = input
    if (input.busy || hasOpenDialog()) {
      keys.clear()
      return
    }
    const dt = Math.min(delta, 0.25),
      blend = reduced ? 1 : 1 - Math.exp(-9 * dt)
    const face = (x: number, y: number, z: number) => {
      const turn = Math.atan2(-x, -z) - camera.rotation.y
      camera.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * blend
      camera.rotation.x = MathUtils.lerp(camera.rotation.x, Math.atan2(y, Math.hypot(x, z)), blend)
    }
    if (leg.current.target !== target) {
      leg.current = { target, index: 0 }
      aiming.current = true
    }
    if (target) {
      let budget = reduced ? Infinity : 4.9 * dt
      while (leg.current.index < target.path.length && budget > 0) {
        const node = target.path[leg.current.index],
          dx = node.x - p.x,
          dz = node.z - p.z,
          dist = Math.hypot(dx, dz),
          step = Math.min(dist, budget)
        if (dist > 0) {
          p.x += (dx * step) / dist
          p.z += (dz * step) / dist
          if (!reduced && aiming.current) face(dx, -dist * 0.035, dz)
        }
        budget -= step
        if (step < dist) break
        leg.current.index++
      }
      if (leg.current.index === target.path.length) {
        input.target = null
        arrive(target.stop)
      }
    } else if (keys.size) {
      const yaw = camera.rotation.y
      const forwards = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      const side = Number(keys.has('d')) - Number(keys.has('a'))
      const speed = (2.9 * dt) / Math.max(1, Math.hypot(forwards, side))
      Object.assign(
        p,
        ROUTES[venue.id].moveVisitor(
          p,
          (side * Math.cos(yaw) - forwards * Math.sin(yaw)) * speed,
          -(side * Math.sin(yaw) + forwards * Math.cos(yaw)) * speed,
        ),
      )
      camera.rotation.y += dt * 1.65 * (Number(keys.has('arrowleft')) - Number(keys.has('arrowright')))
    }
    const place =
      p.z > 0
        ? venue.street
        : venue.id === 'bunhill-row'
          ? 'Private workshop'
          : p.z > -12.8
            ? 'Townhouse passage'
            : 'Lecture theatre'
    if (place !== lastArea.current) {
      lastArea.current = place
      onArea(place)
    }
    const atBench = !!focus && focus.id !== 'street' && focus.id !== 'entry' && !target
    const wideView = focus?.id === 'lecture' || focus?.id === 'gallery'
    const eye = atBench && !wideView ? 1.4 : 1.63
    camera.position.set(p.x, MathUtils.lerp(camera.position.y, eye, blend), p.z)
    const cellDetail = single && focus?.id === 'battery'
    const look = cellDetail ? [-2.19, 0.98, -2.46] : focus?.look
    if (look && !target && aiming.current) face(look[0] - p.x, look[1] - camera.position.y, look[2] - p.z)
    const portrait = size.height > size.width && size.width <= 760
    const offX = atBench && !portrait ? Math.min(335, size.width * 0.34) / 2 : 0
    const offY = atBench && portrait ? size.height * 0.16 : 0
    const usableWidth = portrait ? size.width : size.width - 2 * offX
    const distance = look ? Math.hypot(look[0] - p.x, look[1] - camera.position.y, look[2] - p.z) : 1
    const width = cellDetail ? 0.5 : 2.26
    const fitted = MathUtils.radToDeg(2 * Math.atan((width * size.height) / (2 * distance * usableWidth)))
    const fov = atBench && !wideView ? MathUtils.clamp(fitted, 18, 111) : portrait ? 76 : 62
    if (
      camera.fov !== fov ||
      camera.view?.offsetX !== offX ||
      camera.view?.offsetY !== offY ||
      camera.view?.fullWidth !== size.width ||
      camera.view?.fullHeight !== size.height
    ) {
      camera.fov = fov
      camera.setViewOffset(size.width, size.height, offX, offY, size.width, size.height)
    }
  })
  return null
}
