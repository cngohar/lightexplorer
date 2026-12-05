'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import type { TungstenComponentId } from '@/data/tungsten-era'
import { TOUR_STOPS } from '@/data/tungsten-tour'
import { BUILDINGS } from '../edison/campus-layout'
import { getTungstenComponentWorldPos } from './JustHanamanLamp'
import { TUNGSTEN_BENCHES, TUNGSTEN_ROOM_OFFSET, type TungstenBench } from './tungsten-campus'

/** Camera framing per manufacturing stage (§14) — walks the stations. */
const TW_BUILD_FRAMES: [number, number, number, number, number, number][] = [
  // px, py, pz, tx, ty, tz
  [-2.2, 1.75, 0.9, -3.1, 1.15, -1.0], // 0 material (powder jar)
  [-2.2, 1.7, 0.6, -2.75, 1.12, -0.75], // 1 binder
  [-1.5, 1.62, -0.28, -2.2, 1.12, -0.9], // 2 form (die press)
  [2.0, 1.68, 0.75, 2.55, 1.22, -1.0], // 3 heat (furnace)
  [2.15, 1.5, 0.3, 2.55, 1.2, -1.0], // 4 sinter
  [0.45, 1.8, 1.6, 0, 1.5, 0.42], // 5 mount (lamp interior)
  [0.8, 1.95, 2.2, 0, 1.55, 0.42], // 6 enclose
  [1.45, 2.35, 4.75, 0.08, 1.32, 0.05], // 7 exhaust (bulb + hose + station)
  [0.7, 1.85, 2.6, 0, 1.5, 0.42], // 8 test (wide)
]


const DEFAULT_POSE = [1.05, 1.95, 3.0, 0, 1.5, 0.35]
const EXPLODED_POSE = [1, 2.9, 3.6, 0, 2.25, 0.42]
const BENCH_POSES = {
  0: DEFAULT_POSE,
  1: [-1.35, 1.78, 1.0, -2.85, 1.06, -0.85],
  2: TOUR_STOPS[6].pose,
  3: [1.6, 1.92, 1.55, 2.55, 1.18, -0.85],
  4: TW_BUILD_FRAMES[7],
  5: TOUR_STOPS[0].pose,
} as const

export default function TungstenCameraDirector({ bench }: { bench: TungstenBench }) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const camera = useThree((s) => s.camera)
  const focusId = useExplorer((s) => s.focusId)
  const mode = useExplorer((s) => s.mode)
  const buildStep = useExplorer((s) => s.buildActive ? s.buildStep : -1)
  const tourStep = useExplorer((s) => s.tourStep)
  const photoMode = useExplorer((s) => s.photoMode)
  const { room } = TUNGSTEN_BENCHES[bench]
  const offset = useMemo(() => {
    const { x, z } = BUILDINGS[room]
    const [dx, dy, dz] = TUNGSTEN_ROOM_OFFSET[room]
    return new Vector3(x + dx, dy, z + dz)
  }, [room])
  const pose = TW_BUILD_FRAMES[buildStep] ?? TOUR_STOPS[tourStep]?.pose ?? (bench === 0 && mode === 'exploded' ? EXPLODED_POSE : BENCH_POSES[bench])
  const desired = useRef({ position: new Vector3(), target: new Vector3(), flying: false })
  const lastRoom = useRef<typeof room | null>(null)

  useLayoutEffect(() => {
    const { position, target } = desired.current
    position.set(pose[0], pose[1], pose[2]).add(offset)
    target.set(pose[3], pose[4], pose[5]).add(offset)
    const changedRoom = room !== lastRoom.current
    if (changedRoom) {
      camera.position.copy(position)
      camera.lookAt(target)
      if (camera instanceof PerspectiveCamera) {
        camera.fov = 40
        camera.updateProjectionMatrix()
      }
    }
    if (!controls) return
    if (changedRoom) {
      lastRoom.current = room
      controls.target.copy(target)
      controls.update()
    }
    if (focusId?.startsWith('tw-') && buildStep < 0 && tourStep < 0 && (bench === 0 || bench === 4)) {
      target.copy(getTungstenComponentWorldPos(focusId as TungstenComponentId)).add(offset)
      const direction = camera.position.clone().sub(target).normalize()
      position.copy(target).addScaledVector(direction, 1.05)
      position.y = Math.max(position.y, target.y + 0.1)
    }
    desired.current.flying = true
  }, [bench, buildStep, camera, controls, focusId, offset, pose, room, tourStep])

  useEffect(() => {
    if (!controls) return
    const onStart = () => { desired.current.flying = false }
    const reset = () => {
      desired.current.position.set(pose[0], pose[1], pose[2]).add(offset)
      desired.current.target.set(pose[3], pose[4], pose[5]).add(offset)
      desired.current.flying = true
    }
    const w = window as unknown as { __leControls?: OrbitControlsImpl; __lePose?: (pos: number[], target: number[]) => void }
    w.__leControls = controls
    w.__lePose = (pos, target) => {
      desired.current.position.set(pos[0], pos[1], pos[2])
      desired.current.target.set(target[0], target[1], target[2])
      desired.current.flying = true
    }
    controls.addEventListener('start', onStart)
    window.addEventListener('le:reset-camera', reset)
    return () => {
      controls.removeEventListener('start', onStart)
      window.removeEventListener('le:reset-camera', reset)
      w.__leControls = undefined
      w.__lePose = undefined
    }
  }, [controls, offset, pose])

  useFrame((_, delta) => {
    const { position, target, flying } = desired.current
    if (!controls || photoMode || !flying) return
    const blend = 1 - Math.exp(-Math.min(delta, 0.1) * 3.6)
    camera.position.lerp(position, blend)
    controls.target.lerp(target, blend)
    controls.update()
    if (camera.position.distanceToSquared(position) < 0.0001 && controls.target.distanceToSquared(target) < 0.0001) desired.current.flying = false
  })

  return null
}
