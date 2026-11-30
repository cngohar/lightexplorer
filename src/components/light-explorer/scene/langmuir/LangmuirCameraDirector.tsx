'use client'

/**
 * LangmuirCameraDirector — intro dolly, component focus, manufacturing
 * framing, exploded framing and camera reset for the 1913 laboratory.
 * The build walk follows the fill-cycle story (glass → wire → coil →
 * mount → seal → exhaust → FILL → burn test).
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import type { LangmuirComponentId } from '@/data/langmuir-era'
import { LANGMUIR_TOUR_STOPS } from '@/data/langmuir-tour'
import { INCANDESCENT_TOUR } from '@/data/incandescent-era'
import { getLangmuirComponentWorldPos, lmLampPose } from './GasLamp'

const damp = MathUtils.damp

const DEFAULT_POS = new THREE.Vector3(1.25, 2.12, 3.55)
const DEFAULT_TARGET = new THREE.Vector3(0, 1.5, 0.35)
const INTRO_POS = new THREE.Vector3(3.9, 3.1, 6.4)
const INTRO_TARGET = new THREE.Vector3(0, 1.55, 0.3)
const INTRO_DURATION = 2.8

/** Camera framing per manufacturing stage — walks the fill cycle. */
const LM_BUILD_FRAMES: [number, number, number, number, number, number][] = [
  [-1.2, 1.7, 1.5, -0.2, 1.3, 0.35], // 0 envelope (glassblowing)
  [0.9, 1.55, 1.5, 0.1, 1.35, 0.35], // 1 drawn wire
  [0.5, 1.5, 1.35, 0.02, 1.42, 0.38], // 2 winding the coil
  [0.35, 1.45, 1.2, 0, 1.38, 0.38], // 3 stem & supports
  [0.45, 1.7, 1.6, 0, 1.45, 0.4], // 4 mount the filament
  [0.8, 1.9, 2.0, 0, 1.55, 0.42], // 5 seal & tip
  [-0.35, 2.05, 0.85, 0, 1.8, 0.4], // 6 exhaust — up at the tip
  [-1.6, 1.75, 1.05, -2.9, 1.1, -0.6], // 7 flush & fill — gas station
  [0.7, 1.85, 2.6, 0, 1.5, 0.42], // 8 base + burn test (wide)
]

const LM_EXPLODED_POS = new THREE.Vector3(1.0, 2.9, 3.6)
const LM_EXPLODED_TARGET = new THREE.Vector3(0, 2.25, 0.42)

/**
 * Free bench visits: gas cabinet (1), comparison rack (2), test bench
 * close (3), winding bench (4). 0 = the overview default.
 */
const LM_BENCH_FRAMES: Record<number, { pos: [number, number, number]; target: [number, number, number] }> = {
  1: { pos: [-1.35, 1.78, 1.0], target: [-2.9, 1.08, -0.85] },
  2: { pos: [1.7, 1.7, 1.3], target: [2.95, 1.05, -0.45] },
  3: { pos: [0.7, 1.7, 1.9], target: [0, 1.35, 0.38] },
  4: { pos: [-1.75, 1.75, 2.55], target: [-2.6, 1.28, 1.4] },
}

export default function LangmuirCameraDirector({ incandescent = false }: { incandescent?: boolean }) {
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null
  const camera = useThree((s) => s.camera)

  // Forensics hooks (mirror __leControls/__lePose).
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
      userControlled.current = true
      animating.current = false
      desiredPos.current.copy(camera.position)
      if (controls.target) desiredTarget.current.copy(controls.target)
    }
    const onEnd = () => {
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
      desiredPos.current.copy(mode === 'exploded' ? LM_EXPLODED_POS : DEFAULT_POS)
      desiredTarget.current.copy(mode === 'exploded' ? LM_EXPLODED_TARGET : DEFAULT_TARGET)
      animating.current = true
    }
    window.addEventListener('le:reset-camera', onReset)
    return () => window.removeEventListener('le:reset-camera', onReset)
  }, [mode])

  useEffect(() => {
    if (!focusId || buildActive) {
      if (!focusId) {
        desiredTarget.current.copy(mode === 'exploded' ? LM_EXPLODED_TARGET : DEFAULT_TARGET)
      }
      return
    }
    const p = getLangmuirComponentWorldPos(focusId as LangmuirComponentId, tmp.clone())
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
      desiredPos.current.copy(LM_EXPLODED_POS)
      desiredTarget.current.copy(LM_EXPLODED_TARGET)
      animating.current = true
    } else if (mode === 'assembly' && !focusId && tourStep < 0) {
      desiredPos.current.copy(DEFAULT_POS)
      desiredTarget.current.copy(DEFAULT_TARGET)
      animating.current = true
    }
  }, [mode, buildActive, focusId, tourStep])

  useEffect(() => {
    if (!buildActive) return
    const f = LM_BUILD_FRAMES[Math.max(0, Math.min(LM_BUILD_FRAMES.length - 1, buildStep))]
    desiredPos.current.set(f[0], f[1], f[2])
    desiredTarget.current.set(f[3], f[4], f[5])
    animating.current = true
  }, [buildStep, buildActive])

  // Free bench visits (suspended while the guided tour owns the camera).
  useEffect(() => {
    if (buildActive || tourStep >= 0) return
    const f = LM_BENCH_FRAMES[benchFocus]
    if (f) {
      desiredPos.current.set(...f.pos)
      desiredTarget.current.set(...f.target)
    } else {
      desiredPos.current.copy(mode === 'exploded' ? LM_EXPLODED_POS : DEFAULT_POS)
      desiredTarget.current.copy(mode === 'exploded' ? LM_EXPLODED_TARGET : DEFAULT_TARGET)
    }
    animating.current = true
  }, [benchFocus, buildActive, mode, tourStep])

  // Guided tour — each stop flies to its tuned pose.
  const lastTourStep = useRef(-1)
  useEffect(() => {
    if (buildActive) return
    if (tourStep >= 0) {
      const f = (incandescent ? INCANDESCENT_TOUR : LANGMUIR_TOUR_STOPS)[tourStep]?.pose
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
  }, [tourStep, buildActive, incandescent])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    if (!controls) return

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
