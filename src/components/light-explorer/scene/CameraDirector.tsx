'use client'

/**
 * CameraDirector — intro dolly, component focus, build-step framing,
 * exploded framing and camera reset (R key via 'le:reset-camera').
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import { motionPref } from '@/lib/motion-preference'
import type { LampComponentId } from '@/data/types'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'
import { getComponentWorldPos, lampPose } from './lamp/EdisonLamp'

const damp = MathUtils.damp

const DEFAULT_POS = new THREE.Vector3(0.95, 1.95, 2.8)
const DEFAULT_TARGET = new THREE.Vector3(0, 1.5, 0)
const INTRO_POS = new THREE.Vector3(3.8, 3.0, 6.0)
const INTRO_TARGET = new THREE.Vector3(0, 1.55, 0)
const INTRO_DURATION = 2.8

/** Camera framing per build step. */
const BUILD_FRAMES: [number, number, number, number, number, number][] = [
  // px, py, pz, tx, ty, tz
  [0.4, 1.55, 2.3, 0, 1.22, 0], // copper
  [0.4, 1.55, 2.3, 0, 1.22, 0], // platinum
  [0.45, 1.6, 1.7, 0, 1.3, 0], // stem
  [0.35, 1.66, 1.4, 0, 1.47, 0], // carbonize
  [0.35, 1.66, 1.4, 0, 1.47, 0], // mount
  [0.75, 1.85, 2.4, 0, 1.5, 0], // envelope
  [-1.0, 1.95, 2.0, 0, 1.68, 0], // vacuum
  [0.25, 2.0, 1.5, 0, 1.86, 0], // seal
  [0.7, 1.85, 2.5, 0, 1.5, 0], // life test
]

const EXPLODED_POS = new THREE.Vector3(0.95, 2.45, 3.1)
const EXPLODED_TARGET = new THREE.Vector3(0, 1.95, 0)

export default function CameraDirector() {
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
  const tourStep = useExplorer((s) => s.tourStep)
  const photoMode = useExplorer((s) => s.photoMode)

  const desiredPos = useRef(DEFAULT_POS.clone())
  const desiredTarget = useRef(DEFAULT_TARGET.clone())
  const animating = useRef(false)
  const introT = useRef(0)
  const tmp = useMemo(() => new THREE.Vector3(), [])

  // Revisit (lab re-entered without the intro dolly): ease the camera
  // in from the far Canvas default to the seated default framing
  // instead of leaving it stranded at the intro position.
  // Mount-only by design — the dolly branch owns the first-visit path.
  // (intro/entered are stable across this component's lifetime.)
  useEffect(() => {
    if (intro && !entered) return
    desiredPos.current.copy(DEFAULT_POS)
    desiredTarget.current.copy(DEFAULT_TARGET)
    animating.current = true
  }, [])

  // Cancel focus animation when the user grabs the camera.
  useEffect(() => {
    if (!controls) return
    const cancel = () => {
      animating.current = false
    }
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
  }, [controls])

  // Reset camera (R key).
  useEffect(() => {
    const onReset = () => {
      desiredPos.current.copy(mode === 'exploded' ? EXPLODED_POS : DEFAULT_POS)
      desiredTarget.current.copy(mode === 'exploded' ? EXPLODED_TARGET : DEFAULT_TARGET)
      animating.current = true
    }
    window.addEventListener('le:reset-camera', onReset)
    return () => window.removeEventListener('le:reset-camera', onReset)
  }, [mode])

  // Trials-game focus — opening the Great Filament Trials card flies the
  // camera to a two-subject framing that keeps BOTH trials stations in
  // view: the potbelly stove (bake, back-left corner) and the exhibit
  // lamp (mount + burn test). Same deferred-flight contract as the
  // reset event; the tour/build/photo owners still outrank it.
  useEffect(() => {
    const onFocusTrials = () => {
      if (buildActive || tourStep >= 0 || photoMode) return
      desiredPos.current.set(1.3, 2.1, 1.55)
      desiredTarget.current.set(-1.5, 0.85, -1.55)
      animating.current = true
    }
    window.addEventListener('le:focus-trials', onFocusTrials)
    return () => window.removeEventListener('le:focus-trials', onFocusTrials)
  }, [buildActive, tourStep, photoMode])

  // Focus on selected component — suspended while the guided tour owns
  // the camera (selection stays live, only the flight is deferred).
  useEffect(() => {
    if (!focusId || buildActive || tourStep >= 0) {
      if (!focusId && tourStep < 0) {
        desiredTarget.current.copy(mode === 'exploded' ? EXPLODED_TARGET : DEFAULT_TARGET)
      }
      return
    }
    const p = getComponentWorldPos(focusId as LampComponentId, tmp.clone())
    desiredTarget.current.copy(p)
    const dir = camera.position.clone().sub(p)
    if (dir.lengthSq() < 0.001) dir.set(0.4, 0.25, 1)
    dir.normalize()
    desiredPos.current.copy(p).addScaledVector(dir, 1.05)
    desiredPos.current.y = Math.max(desiredPos.current.y, p.y + 0.1)
    animating.current = true
  }, [focusId, buildActive, mode, camera, tmp, tourStep])

  // Framing for exploded mode and build steps — the default re-frame
  // yields to the tour, exactly like the 1904 director guards bench-nav.
  useEffect(() => {
    if (buildActive) return
    if (mode === 'exploded') {
      desiredPos.current.copy(EXPLODED_POS)
      desiredTarget.current.copy(EXPLODED_TARGET)
      animating.current = true
    } else if (mode === 'assembly' && !focusId && tourStep < 0) {
      desiredPos.current.copy(DEFAULT_POS)
      desiredTarget.current.copy(DEFAULT_TARGET)
      animating.current = true
    }
  }, [mode, buildActive, focusId, tourStep])

  useEffect(() => {
    if (!buildActive) return
    const f = BUILD_FRAMES[Math.max(0, Math.min(BUILD_FRAMES.length - 1, buildStep))]
    desiredPos.current.set(f[0], f[1], f[2])
    desiredTarget.current.set(f[3], f[4], f[5])
    animating.current = true
  }, [buildStep, buildActive])

  // Guided tour — "Edison's demonstration walk": each stop flies to its
  // tuned pose; ending the tour (or finishing the last stop) glides
  // home to the overview. Focus/mode re-framing above stand down while
  // tourStep >= 0, exactly the way TungstenCameraDirector guards
  // bench-nav for the OSRAM tour.
  const lastTourStep = useRef(-1)
  useEffect(() => {
    if (buildActive) return
    if (tourStep >= 0) {
      const f = EDISON_TOUR_STOPS[tourStep]?.pose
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

    // Photo mode owns the rig — the visitor orbits freely via
    // PhotoOrbit, so every director write (dolly, focus, framing AND
    // the always-on target damp) suspends, the same way the tour owns
    // the camera while tourStep >= 0. On exit the damped return picks
    // up naturally from wherever the hand left the camera.
    if (photoMode) return

    if (intro && !entered) {
      introT.current = Math.min(INTRO_DURATION, introT.current + dt)
      const t = introT.current / INTRO_DURATION
      const e = t * t * (3 - 2 * t) // smoothstep
      camera.position.lerpVectors(INTRO_POS, DEFAULT_POS, e)
      controls.target.lerpVectors(INTRO_TARGET, DEFAULT_TARGET, e)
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

/**
 * CinematicCameraLayer — mounts AFTER <OrbitControls> so its offset is
 * applied on top of the controls' own position write for the current
 * frame. Two hand-crafted motions:
 *  • idle breathing — a very slow drift that fades in after a few seconds
 *    without input, keeping the frame alive while the visitor reads
 *  • burnout shake — a short decaying jolt the instant the filament fails
 * The previous frame's offset is subtracted first so the controls never
 * accumulate it into their internal orbit state.
 */
export function CinematicCameraLayer() {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null
  const lastOffset = useRef(new THREE.Vector3())
  const shakeAt = useRef(-Infinity)
  const wasBroken = useRef(false)
  const idle = useRef({ interacting: false, since: 0 })

  useEffect(() => {
    if (!controls) return
    const start = () => {
      idle.current.interacting = true
      idle.current.since = 0
    }
    const end = () => {
      idle.current.interacting = false
    }
    controls.addEventListener('start', start)
    controls.addEventListener('end', end)
    return () => {
      controls.removeEventListener('start', start)
      controls.removeEventListener('end', end)
    }
  }, [controls])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    // undo the previous frame's cinematic offset before anyone else reads
    camera.position.sub(lastOffset.current)

    const st = useExplorer.getState()
    if (st.broken && !wasBroken.current) shakeAt.current = performance.now()
    wasBroken.current = st.broken

    const t = clock.elapsedTime
    const offset = lastOffset.current
    offset.set(0, 0, 0)

    // burnout shake wins while active — 0.55 s of decaying jolt
    // (kept — it is short, functional feedback — but softened for
    // visitors who prefer reduced motion)
    const s = (performance.now() - shakeAt.current) / 1000
    if (s >= 0 && s < 0.55) {
      const k = Math.exp(-s * 7.5) * 0.028 * (motionPref.reduced ? 0.35 : 1)
      offset.set(Math.sin(s * 92) * k, Math.cos(s * 79) * k * 0.7, Math.sin(s * 65) * k * 0.5)
    } else if (
      st.entered &&
      !st.intro &&
      !st.photoMode &&
      controls &&
      !idle.current.interacting &&
      !motionPref.reduced
    ) {
      idle.current.since += dt
      // fade in after 3.5 s of stillness, at full strength ~3 s later
      const k = MathUtils.smoothstep(MathUtils.clamp((idle.current.since - 3.5) / 3, 0, 1), 0, 1)
      offset.set(
        Math.sin(t * 0.13) * 0.02,
        Math.sin(t * 0.09 + 1.2) * 0.013,
        Math.cos(t * 0.11) * 0.02,
      )
      offset.multiplyScalar(k)
    }

    if (offset.lengthSq() > 0) camera.position.add(offset)
  })
  return null
}
