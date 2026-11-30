'use client'

/**
 * TungstenLaboratory — the 1904 era's R3F canvas: warm daylight
 * workshop, preparation/forming/furnace/vacuum stations, the hero
 * Just–Hanaman lamp, the brittle-filament demonstration, experiments
 * and camera direction. Reuses the shared quality governors, sim
 * runner, audio bridge and cinematic camera layer from the 1879 lab.
 */

import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { PerspectiveCamera } from 'three'
import { useThree } from '@react-three/fiber'
import { CinematicCameraLayer } from '../CameraDirector'
import PhotoOrbit from '../PhotoOrbit'
import JustHanamanLamp, { TungstenLampGlowLight } from './JustHanamanLamp'
import TungstenWorkshop, { WorkshopLights } from './Workshop'
import { SceneSky } from './workshop/WorkshopLights'
import BrittleSample from './BrittleSample'
import TungstenCameraDirector from './TungstenCameraDirector'

/**
 * SceneCursor — grab/grabbing cursor language on the canvas element
 * (same contract as the 1879 lab).
 */
function SceneCursor() {
  const gl = useThree((s) => s.gl)
  const controls = useThree((s) => s.controls) as unknown as {
    addEventListener: (t: 'start' | 'end', f: () => void) => void
    removeEventListener: (t: 'start' | 'end', f: () => void) => void
  } | null

  useEffect(() => {
    const el = gl.domElement
    el.style.cursor = 'grab'
    if (!controls) return
    const start = () => {
      el.style.cursor = 'grabbing'
    }
    const end = () => {
      el.style.cursor = 'grab'
    }
    controls.addEventListener('start', start)
    controls.addEventListener('end', end)
    return () => {
      controls.removeEventListener('start', start)
      controls.removeEventListener('end', end)
      el.style.cursor = ''
    }
  }, [gl, controls])
  return null
}

const ORBIT_TARGET_1904: [number, number, number] = [0, 1.5, 0.35]

export default function TungstenLaboratory() {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    camera.position.set(3.9, 3.1, 6.4)
    camera.lookAt(...ORBIT_TARGET_1904)
    if (camera instanceof PerspectiveCamera) {
      camera.fov = 40
      camera.updateProjectionMatrix()
    }
  }, [camera])
  return (
    <>
      <color attach="background" args={['#f2e8d4']} />
      <fog attach="fog" args={['#f2e8d4', 10, 28]} />
      <Suspense fallback={null}>
        <SceneSky />
        <WorkshopLights />
        <TungstenWorkshop />
        <JustHanamanLamp />
        <TungstenLampGlowLight />
        <BrittleSample />
        <SceneCursor />
        <TungstenCameraDirector />
        <PhotoOrbit target={ORBIT_TARGET_1904} maxDistance={9} />
        {/* after OrbitControls — idle breathing + burnout shake offsets */}
        <CinematicCameraLayer />
      </Suspense>
    </>
  )
}
