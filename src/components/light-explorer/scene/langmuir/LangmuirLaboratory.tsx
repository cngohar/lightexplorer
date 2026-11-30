'use client'

/**
 * LangmuirLaboratory — the 1913 era's R3F canvas: warm daylight
 * research laboratory, gas station, test bench, comparison rack,
 * the hero gas-filled lamp and the camera direction. Reuses the shared
 * quality governors, sim runner, audio bridge and cinematic camera
 * layer from the other eras.
 */

import { Suspense, useEffect, useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { useThree } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { CinematicCameraLayer } from '../CameraDirector'
import PhotoOrbit from '../PhotoOrbit'
import GasLamp, { LangmuirLampGlowLight } from './GasLamp'
import LangmuirWorkshop, { LabLights, SceneSky } from './Lab'
import LangmuirCameraDirector from './LangmuirCameraDirector'

/**
 * SceneCursor — grab/grabbing cursor language on the canvas element
 * (same contract as the other eras).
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

const ORBIT_TARGET_1913: [number, number, number] = [0, 1.5, 0.35]

export default function LangmuirLaboratory({ incandescent = false }: { incandescent?: boolean }) {
  const camera = useThree((s) => s.camera)
  const { width, height } = useThree((s) => s.size)
  const comparisonOpen = useExplorer((s) => incandescent && s.activeTool === 'power' && !s.cleanUI)
  useLayoutEffect(() => {
    camera.position.set(3.9, 3.1, 6.4)
    camera.lookAt(...ORBIT_TARGET_1913)
    if (camera instanceof PerspectiveCamera) {
      camera.fov = 40
      camera.updateProjectionMatrix()
    }
  }, [camera])

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || !comparisonOpen || width >= 640) return
    // Keep the lit filament above the bottom panel on narrow screens.
    camera.setViewOffset(width, height, 0, height * 0.18, width, height)
    return () => camera.clearViewOffset()
  }, [camera, comparisonOpen, width, height])

  return (
    <>
      <color attach="background" args={['#f1ead8']} />
      <fog attach="fog" args={['#f1ead8', 10, 28]} />
      <Suspense fallback={null}>
        <SceneSky />
        <LabLights />
        <LangmuirWorkshop incandescent={incandescent} />
        <GasLamp incandescent={incandescent} />
        <LangmuirLampGlowLight />
        <SceneCursor />
        <LangmuirCameraDirector incandescent={incandescent} />
        <PhotoOrbit target={ORBIT_TARGET_1913} maxDistance={9} />
        {/* after OrbitControls — idle breathing + burnout shake offsets */}
        <CinematicCameraLayer />
      </Suspense>
    </>
  )
}
