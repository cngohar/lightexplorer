'use client'

import { CinematicCameraLayer } from '../CameraDirector'
import PhotoOrbit from '../PhotoOrbit'
import SceneCursor from '../SceneCursor'
import { BUILDINGS } from '../edison/campus-layout'
import TungstenCameraDirector from './TungstenCameraDirector'
import type { TungstenBench } from './tungsten-campus'

const ORBIT_TARGET: [number, number, number] = [BUILDINGS.lab.x, 1.5, -2.15]

export default function TungstenLaboratory({ bench }: { bench: TungstenBench }) {
  return <>
    <SceneCursor />
    <PhotoOrbit target={ORBIT_TARGET} maxDistance={6} />
    <TungstenCameraDirector bench={bench} />
    <CinematicCameraLayer />
  </>
}
