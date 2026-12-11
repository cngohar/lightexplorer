import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { useThree } from '@react-three/fiber'
import { Group, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import FactoryWorker from '../edison/FactoryWorker'
import type { CampusPoint } from './campus-position'
import type { VisitorWork } from './visitor-work'

type Focus = { point: readonly number[]; width: number; detail?: boolean }
type View = {
  position: CampusPoint; floor: number; yaw: number; pitch: number
  clear: (p: CampusPoint) => boolean; focus?: Focus | null
  offsetX?: number; offsetY?: number
}

export function useVisitorCamera(work: VisitorWork, reduced: boolean) {
  const { camera, size } = useThree()
  const aim = useMemo(() => { const view = new PerspectiveCamera(); view.rotation.order = 'YXZ'; return view }, [])
  const actor = useRef<Group>(null)
  const pose = useRef({ moving: false, stride: 0 })
  const state = useMemo(() => ({
    started: false, boom: 1, yaw: 0, shoulder: 0.36, back: 2.54, lift: 0.56, previous: new Vector3(), eye: new Vector3(),
    target: new Vector3(), look: new Vector3(), reachOrigin: new Vector3(),
  }), [])
  useLayoutEffect(() => {
    camera.userData.visitorEye = state.reachOrigin
    return () => { delete camera.userData.visitorEye }
  }, [camera, state])

  const update = ({ position: p, floor, yaw, pitch, clear, focus, offsetX = 0, offsetY = 0 }: View, delta: number) => {
    if (!actor.current || !(camera instanceof PerspectiveCamera)) return
    const actorRoot = actor.current, working = work.active
    const dt = Math.min(0.25, delta), blend = reduced || !state.started ? 1 : 1 - Math.exp(-10 * dt)
    const dx = p.x - state.previous.x, dz = p.z - state.previous.z
    const moved = state.started ? Math.hypot(dx, dz) : 0
    pose.current.moving = moved > 0.001
    pose.current.stride += moved * 8
    state.previous.set(p.x, floor, p.z)
    state.reachOrigin.set(p.x, floor + 1.62, p.z)
    actorRoot.position.copy(state.previous)
    const facing = working ? work.yaw : moved ? Math.atan2(-dx, -dz) : yaw
    const turn = facing - actorRoot.rotation.y
    actorRoot.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * blend

    if (!working) work.yaw = actorRoot.rotation.y
    const heading = working ? work.viewYaw : yaw
    const orbit = heading - state.yaw
    state.yaw += Math.atan2(Math.sin(orbit), Math.cos(orbit)) * blend
    const sin = Math.sin(state.yaw), cos = Math.cos(state.yaw)
    const bench = working || !!focus, portrait = size.height > size.width
    const shoulder = working ? 1.65 : bench ? 1.06 : 0.36
    const angle = bench ? 0.26 : MathUtils.clamp(0.22 - pitch, -0.24, 0.92)
    const distance = working ? 0.35 : bench ? 1.32 : 2.6
    state.shoulder = MathUtils.lerp(state.shoulder, shoulder, blend)
    state.back = MathUtils.lerp(state.back, distance * Math.cos(angle), blend)
    state.lift = MathUtils.lerp(state.lift, working ? 0.43 : distance * Math.sin(angle), blend)
    const bx = sin * state.back + cos * state.shoulder, bz = cos * state.back - sin * state.shoulder
    // Sweep the camera arm through the same walls, doorways and furniture as the visitor.
    const samples = Math.ceil(Math.hypot(bx, bz) / 0.09)
    let limit = 1
    for (let i = 1; i <= samples; i++) {
      if (!clear({ level: p.level, x: p.x + bx * i / samples, z: p.z + bz * i / samples })) { limit = (i - 1) / samples; break }
    }
    state.boom = Math.min(limit, MathUtils.lerp(state.boom, limit, blend))
    const boom = state.boom
    const pivotY = floor + (bench ? 1.52 : 1.36)
    state.eye.set(p.x + bx * boom, pivotY + state.lift * boom, p.z + bz * boom)
    actorRoot.visible = Math.hypot(bx, bz) * boom > 0.37
    if (working) {
      state.target.set(p.x - sin * 0.28 + cos * 0.21, floor + 1.18, p.z - cos * 0.28 - sin * 0.21)
      state.target.lerp(work.hand, 0.50 * work.reach)
    } else if (focus) state.target.fromArray(focus.point)
    else state.target.set(p.x - sin * 0.50 + cos * 0.30, floor + 1.20 + Math.sin(pitch) * 0.55, p.z - cos * 0.50 - sin * 0.30)
    state.look.lerp(state.target, blend)
    camera.position.copy(state.eye)
    camera.lookAt(state.look)
    const usable = Math.max(size.width * 0.5, size.width - 2 * Math.abs(offsetX))
    const width = working ? 1.64 : Math.max(focus?.width ?? 0, focus?.detail ? 0 : 1.48)
    const fitted = MathUtils.radToDeg(2 * Math.atan(width * size.height / (2 * Math.max(0.1, state.eye.distanceTo(state.look)) * usable)))
    const fov = bench ? MathUtils.clamp(fitted, focus?.detail && !working ? 6 : 29, 100) : portrait ? 68 : 55
    camera.fov = MathUtils.lerp(camera.fov, fov, blend)
    camera.far = 165
    camera.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height)
    state.started = true
  }
  const visitor = <group name="Workshop visitor" ref={actor} scale={1.17}>
    <FactoryWorker pose={pose} reducedMotion={reduced} work={work} />
  </group>
  return { aim, update, visitor }
}

export function WorkControls({ work, children }: { work: VisitorWork; children: ReactNode }) {
  const label = useSyncExternalStore(work.subscribe, work.snapshot, work.snapshot)
  return <>
    {label && <div className="flex items-center gap-2" role="status"><span>{label}…</span>
      <button type="button" className="rounded border border-current/40 px-2 py-1 font-medium" onClick={work.putDown}>{work.flowing ? 'Pause pour' : 'Stop action'}</button></div>}
    <fieldset disabled={!!label} style={{ display: 'contents' }}>{children}</fieldset>
  </>
}
