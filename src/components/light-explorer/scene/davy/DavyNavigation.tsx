import { useEffect, useMemo, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { walkingGrid } from '../campus/walking-grid'
import { useVisitorCamera } from '../campus/ThirdPersonVisitor'
import { VisitorWork, type WorkRoute } from '../campus/visitor-work'
import type { CampusPoint } from '../campus/campus-position'
import { hasOpenDialog } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { NO_FURNITURE, STATIONS, STREET, elevation, stationInReach, walkSurface, type Footprint, type Position, type Station, type StationId } from './davy-layout'

export type WalkInput = {
  work: VisitorWork; stations: readonly Station[]; furniture: readonly Footprint[]
  position: Position; yaw: number; pitch: number; room: string; keys: Set<string>; blocked: boolean
  station: StationId | null; focus: StationId | null; tap: { key: string; time: number } | null; cancelTool: (() => void) | null
}
function face(view: WalkInput, look: readonly number[]) {
  const p = view.position, dx = look[0] - p.x, dz = look[2] - p.z
  view.yaw = Math.atan2(-dx, -dz)
  view.pitch = Math.atan2(look[1] - p.y - 1.62, Math.hypot(dx, dz))
}
export function streetArrival(stations: readonly Station[] = STATIONS, furniture: readonly Footprint[] = NO_FURNITURE): WalkInput {
  const view: WalkInput = {
    position: { x: STREET.x, y: elevation(STREET.level), z: STREET.z }, yaw: 0, pitch: 0, room: STREET.label,
    work: new VisitorWork(), stations, furniture, keys: new Set(), blocked: false, station: null, focus: null, tap: null, cancelTool: null,
  }
  face(view, STREET.look)
  return view
}
export function faceStation(view: WalkInput) {
  const station = view.stations.find((s) => s.id === view.station)
  if (!station || view.blocked) return
  face(view, station.look)
  view.focus = station.id
}
export function DavyNavigation({ input, work, reduced, onLocation }: {
  input: RefObject<WalkInput>; work: VisitorWork; reduced: boolean; onLocation: (room: string, station: StationId | null) => void
}) {
  const { gl, size } = useThree()
  const { update, visitor } = useVisitorCamera(work, reduced)
  const grids = useMemo(() => new Map<number, WorkRoute>(), [])

  useEffect(() => {
    const canvas = gl.domElement
    let pointer: number | null = null, lastX = 0, lastY = 0
    const down = (e: PointerEvent) => {
      if (pointer !== null || work.active || input.current.cancelTool || input.current.blocked || hasOpenDialog() || e.button !== 0) return
      pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (pointer !== e.pointerId || input.current.blocked || input.current.cancelTool) return
      const v = input.current
      v.focus = null
      v.yaw -= (e.clientX - lastX) * 0.0041
      v.pitch = Math.max(-1.35, Math.min(1.35, v.pitch - (e.clientY - lastY) * 0.0041))
      lastX = e.clientX; lastY = e.clientY
    }
    const up = (e: PointerEvent) => { if (pointer === e.pointerId) pointer = null }
    const reset = () => { pointer = null }
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('lostpointercapture', up)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    window.addEventListener('blur', reset)
    return () => {
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', up); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up)
      window.removeEventListener('blur', reset)
    }
  }, [gl, input, work])

  useFrame((_, delta) => {
    const v = input.current, keys = v.keys
    if (v.blocked || v.cancelTool || useExplorer.getState().transitioning || ((keys.size || v.tap) && hasOpenDialog())) {
      keys.clear()
      v.tap = null
    }
    const dt = Math.min(delta, 0.12)
    const held = (key: string) => keys.has(key) || v.tap?.key === key
    const turn = Number(held('arrowleft')) - Number(held('arrowright'))
    const tilt = Number(held('pageup')) - Number(held('pagedown'))
    if (work.active && (keys.size || v.tap)) work.cancel()
    if (turn || tilt) v.focus = null
    v.yaw += turn * dt * 1.6
    v.pitch = Math.max(-1.35, Math.min(1.35, v.pitch + tilt * dt))
    const forward = Number(held('w') || held('arrowup')) - Number(held('s') || held('arrowdown'))
    const right = Number(held('d')) - Number(held('a'))
    if (v.tap && (v.tap.time -= dt) <= 0) v.tap = null
    if (right || forward) {
      const scale = dt * 2.9 / Math.hypot(right, forward)
      const dx = (Math.cos(v.yaw) * right - Math.sin(v.yaw) * forward) * scale
      const dz = (-Math.sin(v.yaw) * right - Math.cos(v.yaw) * forward) * scale
      const n = Math.max(1, Math.ceil(scale / 0.065))
      let room = v.room
      for (let i = 0; i < n; i++) {
        // Slide along walls when only one axis is blocked.
        for (const [sx, sz] of [[dx / n, 0], [0, dz / n]]) {
          if (sx === 0 && sz === 0) continue
          const p = v.position, x = p.x + sx, z = p.z + sz, next = walkSurface(x, z, p.y, v.furniture)
          if (!next) continue
          v.position = { x, z, y: next.y }
          room = next.room
        }
      }
      v.focus = null
      const station = stationInReach(v.position, room, v.stations)
      if (room !== v.room || station !== v.station) {
        v.room = room
        v.station = station
        onLocation(room, station)
      }
    }
    const clear = (p: CampusPoint) => !!walkSurface(p.x, p.z, v.position.y, v.furniture)
    if (work.active && !v.blocked && !hasOpenDialog() && !document.hidden) {
      const floor = v.position.y
      let grid = grids.get(floor)
      if (!grid) {
        const canStand = (p: CampusPoint) => !!walkSurface(p.x, p.z, floor, v.furniture)
        grid = { canStand, ...walkingGrid(canStand) }
        grids.set(floor, grid)
      }
      work.advance(v.position, floor, grid, dt, reduced)
      if (!work.active) faceStation(v)
    }
    const to = v.stations.find(s => s.id === v.focus)
    const width = to?.focusWidth ?? (v.focus === 'stage' ? 1.06 : v.focus === 'battery' ? 3.05 : v.focus === 'tray' ? 2.05 : 0)
    const portrait = size.width <= 800 && size.height > size.width
    const focus = to && width ? { point: to.look, width, detail: width <= 1.1 } : null
    update({ position: v.position, floor: v.position.y, yaw: v.yaw, pitch: v.pitch, clear, focus,
      offsetX: width && !portrait ? -Math.min(202, size.width * 0.18) : 0,
      offsetY: width && portrait ? size.height * 0.045 : 0 }, dt)
  }, -3)
  return visitor
}
