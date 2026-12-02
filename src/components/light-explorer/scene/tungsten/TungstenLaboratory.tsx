'use client'

/**
 * TungstenLaboratory — the 1904 era's R3F canvas: warm daylight
 * workshop, preparation/forming/furnace/vacuum stations, the hero
 * Just–Hanaman lamp, the brittle-filament demonstration, experiments
 * and camera direction. Reuses the shared quality governors, sim
 * runner, audio bridge and cinematic camera layer from the 1879 lab.
 */

import { Suspense, useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { useThree } from '@react-three/fiber'
import { CinematicCameraLayer } from '../CameraDirector'
import PhotoOrbit from '../PhotoOrbit'
import SceneCursor from '../SceneCursor'
import JustHanamanLamp, { TungstenLampGlowLight } from './JustHanamanLamp'
import TungstenWorkshop, { WorkshopLights } from './Workshop'
import { SceneSky } from './workshop/WorkshopLights'
import BrittleSample from './BrittleSample'
import TungstenCameraDirector from './TungstenCameraDirector'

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
