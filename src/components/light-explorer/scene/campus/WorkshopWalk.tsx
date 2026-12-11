import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import { hasOpenDialog } from '@/components/ui/dialog'
import type { CampusControls } from './useCampusControls'
import { useVisitorCamera } from './ThirdPersonVisitor'
import type { VisitorWork, WorkRoute } from './visitor-work'
import type { CampusPoint } from './campus-position'

export type WalkingStop = { eye: CampusPoint; look: [number, number, number] }
export type WorkshopTarget<S extends WalkingStop> = CampusPoint & { path: CampusPoint[]; stop?: S }
type Framing = { point: [number, number, number]; width: number; detail?: boolean }

export function WorkshopWalk<S extends WalkingStop>({
  start, routes, controls, work, focus, atStation, framing, areaAt, reduced, arrive, onArea,
}: {
  start: S
  routes: WorkRoute
  controls: RefObject<CampusControls<WorkshopTarget<S>>>
  work: VisitorWork
  focus: S | null
  atStation: boolean
  framing?: Framing
  areaAt: (p: CampusPoint) => string
  reduced: boolean
  arrive: (stop?: S) => void
  onArea: (place: string) => void
}) {
  const { gl, size } = useThree()
  const { aim, update, visitor } = useVisitorCamera(work, reduced)
  const leg = useRef({ target: null as WorkshopTarget<S> | null, index: 0 })
  const aiming = useRef(true),
    lastArea = useRef('')
  useLayoutEffect(() => {
    aim.position.set(start.eye.x, 1.63, start.eye.z)
    aim.rotation.order = 'YXZ'
    aim.lookAt(...start.look)
  }, [aim, start])
  useLayoutEffect(() => {
    aiming.current = true
  }, [focus, framing?.detail])
  useEffect(() => {
    const canvas = gl.domElement
    let drag: { id: number; x: number; y: number } | null = null
    const down = (e: PointerEvent) => {
      if (e.button || work.active || controls.current.busy || hasOpenDialog()) return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId || controls.current.busy) return
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (dx || dy) {
        aiming.current = false
        aim.rotation.y -= dx * 0.004
        aim.rotation.x = MathUtils.clamp(aim.rotation.x - dy * 0.004, -1.36, 1.36)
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
  }, [aim, gl, controls, work])
  useFrame((_, delta) => {
    const input = controls.current,
      { position: p, keys, target } = input
    if (input.busy || hasOpenDialog()) {
      keys.clear()
      return
    }
    const dt = Math.min(delta, 0.25),
      blend = reduced ? 1 : 1 - Math.exp(-9 * dt)
    const face = (x: number, y: number, z: number) => {
      const turn = Math.atan2(-x, -z) - aim.rotation.y
      aim.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * blend
      aim.rotation.x = MathUtils.lerp(aim.rotation.x, Math.atan2(y, Math.hypot(x, z)), blend)
    }
    if (leg.current.target !== target) {
      leg.current = { target, index: 0 }
      aiming.current = true
    }
    if (work.active) {
      if (!document.hidden) work.advance(p, routes.floorHeight?.(p) ?? 0, routes, dt, reduced)
    } else if (target) {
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
        if (node.level !== undefined) p.level = node.level
        budget -= step
        if (step < dist) break
        leg.current.index++
      }
      if (leg.current.index === target.path.length) {
        input.target = null
        arrive(target.stop)
      }
    } else if (keys.size) {
      const yaw = aim.rotation.y
      const forwards = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      const side = Number(keys.has('d')) - Number(keys.has('a'))
      const speed = (2.9 * dt) / Math.max(1, Math.hypot(forwards, side))
      Object.assign(
        p,
        routes.moveVisitor(
          p,
          (side * Math.cos(yaw) - forwards * Math.sin(yaw)) * speed,
          -(side * Math.sin(yaw) + forwards * Math.cos(yaw)) * speed,
        ),
      )
      aim.rotation.y += dt * 1.65 * (Number(keys.has('arrowleft')) - Number(keys.has('arrowright')))
    }
    const place = areaAt(p)
    if (place !== lastArea.current) {
      lastArea.current = place
      onArea(place)
    }
    const atBench = atStation && !target
    const floor = routes.floorHeight?.(p) ?? 0
    const eye = floor + (atBench && framing ? 1.4 : 1.63)
    aim.position.set(p.x, MathUtils.lerp(aim.position.y, eye, blend), p.z)
    const look = framing?.point ?? focus?.look
    if (look && !target && aiming.current) face(look[0] - p.x, look[1] - aim.position.y, look[2] - p.z)
    const portrait = size.height > size.width && size.width <= 760
    const offX = atBench && !portrait ? Math.min(335, size.width * 0.34) / 2 : 0
    const offY = atBench && portrait ? size.height * 0.16 : 0
    update({ position: p, floor, yaw: aim.rotation.y, pitch: aim.rotation.x, clear: routes.canStand,
      focus: atBench && aiming.current ? framing : null,
      offsetX: offX, offsetY: offY }, dt)
  }, -3)
  return visitor
}
