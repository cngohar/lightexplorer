'use client'

/**
 * TungstenCameraDirector — intro dolly, component focus, manufacturing
 * framing, exploded framing and camera reset for the 1904 workshop.
 * Stations get their own build-step framing so the sequence walks the
 * visitor through the process (Material → … → Test).
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import type { TungstenComponentId } from '@/data/tungsten-era'
import { TOUR_STOPS } from '@/data/tungsten-tour'
import { getTungstenComponentWorldPos, twLampPose } from './JustHanamanLamp'

const damp = MathUtils.damp

const DEFAULT_POS = new THREE.Vector3(1.05, 1.95, 3.0)
const DEFAULT_TARGET = new THREE.Vector3(0, 1.5, 0.35)
const INTRO_POS = new THREE.Vector3(3.9, 3.1, 6.4)
const INTRO_TARGET = new THREE.Vector3(0, 1.55, 0.3)
const INTRO_DURATION = 2.8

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
  // 7 exhaust — wide enough to hold BOTH ends of the stage-08 story:
  // the bulb on the left (its motes thin out) and the vacuum station on
  // the right (the ExhaustHose now bridges them). The old frame aimed
  // only at the pump, so the bulb was out of shot while it "exhausted".
  [1.9, 2.1, 3.1, 0.85, 1.32, 0.05], // 7 exhaust (bulb + hose + station)
  [0.7, 1.85, 2.6, 0, 1.5, 0.42], // 8 test (wide)
]

const TW_EXPLODED_POS = new THREE.Vector3(1.0, 2.9, 3.6)
const TW_EXPLODED_TARGET = new THREE.Vector3(0, 2.25, 0.42)

/**
 * Free bench visits (no build walk): prep bench on the left, furnace
 * & vacuum bench on the right. 0 = the overview default.
 */
const TW_BENCH_FRAMES: Record<number, { pos: [number, number, number]; target: [number, number, number] }> = {
  1: { pos: [-1.35, 1.78, 1.0], target: [-2.85, 1.06, -0.85] },
  2: { pos: [-2.55, 1.45, 1.78], target: [-4.52, 1.1, 1.5] },
  3: { pos: [1.6, 1.92, 1.55], target: [2.85, 1.18, -0.5] },
}

export default function TungstenCameraDirector() {
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null
  const camera = useThree((s) => s.camera)

  // Forensics hooks (mirror __leStore/__leScene) — E2E can read the
  // controls and pose the camera THROUGH the director's damp system
  // (a raw camera.position write gets damped back every frame).
  useEffect(() => {
    if (!controls) return
    const w = window as unknown as {
      __leControls?: OrbitControlsImpl
      __lePose?: (pos: number[], target: number[]) => void
    }
    w.__leControls = controls
    w.__lePose = (pos, target) => {
      desiredPos.current.set(pos[0], pos[1], pos[2])
      desiredTarget.current.set(target[0], target[1], target[2])
      animating.current = true
    }
    return () => {
      w.__leControls = undefined
      w.__lePose = undefined
    }
  }, [controls])

  const focusId = useExplorer((s) => s.focusId)
  const mode = useExplorer((s) => s.mode)
  const buildStep = useExplorer((s) => s.buildStep)
  const buildActive = useExplorer((s) => s.buildActive)
  const entered = useExplorer((s) => s.entered)
  const intro = useExplorer((s) => s.intro)
  const benchFocus = useExplorer((s) => s.benchFocus)
  const tourStep = useExplorer((s) => s.tourStep)
  const photoMode = useExplorer((s) => s.photoMode)

  const desiredPos = useRef(DEFAULT_POS.clone())
  const desiredTarget = useRef(DEFAULT_TARGET.clone())
  const animating = useRef(false)
  /** True while the visitor is actively dragging/zooming — the director
   *  must not fight their hand, or unusual inspection angles (a top-down
   *  view of the bench wiring, for example) rubber-band away. */
  const userControlled = useRef(false)
  const introT = useRef(0)
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    if (intro && !entered) return
    desiredPos.current.copy(DEFAULT_POS)
    desiredTarget.current.copy(DEFAULT_TARGET)
    animating.current = true
  }, [])

  useEffect(() => {
    if (!controls) return
    const onStart = () => {
      // The visitor has taken over — stop every directed damp (position
      // AND target) until they let go, so a hand-flown angle like a
      // top-down bench inspection holds perfectly still.
      userControlled.current = true
      animating.current = false
      desiredPos.current.copy(camera.position)
      if (controls.target) desiredTarget.current.copy(controls.target)
    }
    const onEnd = () => {
      // Freeze the desired pose where the hand left the camera so the
      // view does not rubber-band back to the pre-drag framing.
      userControlled.current = false
      desiredPos.current.copy(camera.position)
      if (controls.target) desiredTarget.current.copy(controls.target)
    }
    controls.addEventListener('start', onStart)
    controls.addEventListener('end', onEnd)
    return () => {
      controls.removeEventListener('start', onStart)
      controls.removeEventListener('end', onEnd)
    }
  }, [controls, camera])

  useEffect(() => {
    const onReset = () => {
      desiredPos.current.copy(mode === 'exploded' ? TW_EXPLODED_POS : DEFAULT_POS)
      desiredTarget.current.copy(mode === 'exploded' ? TW_EXPLODED_TARGET : DEFAULT_TARGET)
      animating.current = true
    }
    window.addEventListener('le:reset-camera', onReset)
    return () => window.removeEventListener('le:reset-camera', onReset)
  }, [mode])

  useEffect(() => {
    if (!focusId || buildActive) {
      if (!focusId) {
        desiredTarget.current.copy(mode === 'exploded' ? TW_EXPLODED_TARGET : DEFAULT_TARGET)
      }
      return
    }
    const p = getTungstenComponentWorldPos(focusId as TungstenComponentId, tmp.clone())
    desiredTarget.current.copy(p)
    const dir = camera.position.clone().sub(p)
    if (dir.lengthSq() < 0.001) dir.set(0.4, 0.25, 1)
    dir.normalize()
    desiredPos.current.copy(p).addScaledVector(dir, 1.05)
    desiredPos.current.y = Math.max(desiredPos.current.y, p.y + 0.1)
    animating.current = true
  }, [focusId, buildActive, mode, camera, tmp])

  useEffect(() => {
    if (buildActive) return
    if (mode === 'exploded') {
      desiredPos.current.copy(TW_EXPLODED_POS)
      desiredTarget.current.copy(TW_EXPLODED_TARGET)
      animating.current = true
    } else if (mode === 'assembly' && !focusId && tourStep < 0) {
      desiredPos.current.copy(DEFAULT_POS)
      desiredTarget.current.copy(DEFAULT_TARGET)
      animating.current = true
    }
  }, [mode, buildActive, focusId, tourStep])

  useEffect(() => {
    if (!buildActive) return
    const f = TW_BUILD_FRAMES[Math.max(0, Math.min(TW_BUILD_FRAMES.length - 1, buildStep))]
    desiredPos.current.set(f[0], f[1], f[2])
    desiredTarget.current.set(f[3], f[4], f[5])
    animating.current = true
  }, [buildStep, buildActive])

  // Free bench visits — fly to the left prep bench or the right
  // furnace/vacuum bench without entering the manufacturing walk.
  // (Suspended while the guided tour owns the camera.)
  useEffect(() => {
    if (buildActive || tourStep >= 0) return
    const f = TW_BENCH_FRAMES[benchFocus]
    if (f) {
      desiredPos.current.set(...f.pos)
      desiredTarget.current.set(...f.target)
    } else {
      desiredPos.current.copy(mode === 'exploded' ? TW_EXPLODED_POS : DEFAULT_POS)
      desiredTarget.current.copy(mode === 'exploded' ? TW_EXPLODED_TARGET : DEFAULT_TARGET)
    }
    animating.current = true
  }, [benchFocus, buildActive, mode, tourStep])

  // Guided OSRAM tour — each stop flies to its tuned pose; ending the
  // tour (or finishing the last stop) glides home to the overview.
  const lastTourStep = useRef(-1)
  useEffect(() => {
    if (buildActive) return
    if (tourStep >= 0) {
      const f = TOUR_STOPS[tourStep]?.pose
      if (f) {
        desiredPos.current.set(f[0], f[1], f[2])
        desiredTarget.current.set(f[3], f[4], f[5])
        animating.current = true
      }
    } else if (lastTourStep.current >= 0) {
      desiredPos.current.copy(DEFAULT_POS)
      desiredTarget.current.copy(DEFAULT_TARGET)
      animating.current = true
    }
    lastTourStep.current = tourStep
  }, [tourStep, buildActive])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    if (!controls) return

    // Photo mode owns the rig — every director write suspends (dolly,
    // focus, bench frames, tour poses AND both damps), the same way the
    // tour owns the camera while tourStep >= 0. Note the start/end
    // handlers above keep syncing the desired pose to the photo orbit
    // while it runs, so exiting leaves the camera exactly where the
    // hand left it — no rubber-band, no snap.
    if (photoMode) return

    if (intro && !entered) {
      introT.current = Math.min(INTRO_DURATION, introT.current + dt)
      const t = introT.current / INTRO_DURATION
      const e = t * t * (3 - 2 * t)
      camera.position.lerpVectors(INTRO_POS, DEFAULT_POS, e)
      controls.target.lerpVectors(INTRO_TARGET, DEFAULT_TARGET, e)
      controls.update()
      return
    }

    // Hands off while the visitor is dragging/zooming — OrbitControls
    // owns the rig until they release (see onStart/onEnd above).
    if (userControlled.current) {
      controls.update()
      return
    }

    if (animating.current) {
      const p = camera.position
      p.x = damp(p.x, desiredPos.current.x, 3.2, dt)
      p.y = damp(p.y, desiredPos.current.y, 3.2, dt)
      p.z = damp(p.z, desiredPos.current.z, 3.2, dt)
      if (p.distanceTo(desiredPos.current) < 0.01) animating.current = false
    }

    const tg = controls.target
    tg.x = damp(tg.x, desiredTarget.current.x, 3.4, dt)
    tg.y = damp(tg.y, desiredTarget.current.y, 3.4, dt)
    tg.z = damp(tg.z, desiredTarget.current.z, 3.4, dt)
    controls.update()
  })

  return null
}
