'use client'

import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera } from 'three'
import type { OrbitControls } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { makeLabEnamelTexture, makeOakGrainBumpTexture } from '@/lib/scene-textures'
import { FLUORESCENT_SAMPLES } from '@/data/fluorescent-era'
import { Block } from '../WorkshopAvatar'
import PhotoOrbit from '../PhotoOrbit'
import { FluorescentFixture, FluorescentTube } from './FluorescentTube'

const TARGET: [number, number, number] = [0, 1.29, 0.06]
const POSES: [number, number, number][] = [[1.7, 2.65, 4], [-0.65, 1.92, 2.32], [0.22, 1.72, 2.35], [0.82, 2.4, 3.15]]

export default function FluorescentLaboratory() {
  const camera = useThree((s) => s.camera)
  const orbit = useThree((s) => s.controls) as OrbitControls | null
  const { width, height } = useThree((s) => s.size)
  const photoMode = useExplorer((s) => s.photoMode)
  const clean = useExplorer((s) => s.cleanUI)
  const night = useExplorer((s) => s.nightMode)
  const stage = useExplorer((s) => s.fluorescentStage)
  const sample = useExplorer((s) => s.fluorescentSample)
  const mode = useExplorer((s) => s.mode)
  const tour = useExplorer((s) => s.tourStep)
  const quality = useQualityRank()
  const wallTex = useMemo(() => (quality > 0 ? makeLabEnamelTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const woodBump = useMemo(() => (quality > 0 ? makeOakGrainBumpTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const running = stage === 'running'
  const cutaway = mode === 'cutaway' || tour === 1 || tour === 2

  useLayoutEffect(() => {
    const reset = () => {
      camera.position.set(1.7, 2.65, 4)
      camera.lookAt(...TARGET)
      orbit?.target.set(...TARGET)
      orbit?.update()
    }
    reset()
    window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [camera, orbit])

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || width === 0 || height === 0) return
    const horizontalHalfAngle = MathUtils.degToRad(18)
    camera.fov = Math.max(42, MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontalHalfAngle) * height / width)))
    camera.updateProjectionMatrix()
    if (photoMode || clean) return
    // Keep both end caps above the bench controls, including when the records are displayed.
    camera.setViewOffset(width, height, width >= 640 ? width * 0.055 : 0, height * 0.17, width, height)
    return () => camera.clearViewOffset()
  }, [camera, photoMode, clean, width, height])

  useEffect(() => {
    if (tour < 0 || !orbit) return
    const pose = POSES[tour]
    if (!pose) return
    const close = (tour === 1 || tour === 2) && width >= 640
    camera.position.set(...(close || tour === 0 || tour === 3 ? pose : POSES[0]))
    orbit.target.set(tour === 1 && close ? -0.48 : 0, TARGET[1], TARGET[2])
    orbit.update()
  }, [camera, orbit, tour, width])

  return (
    <>
      <color attach="background" args={[night ? '#1a2729' : '#a6b5ab']} />
      <fog attach="fog" args={[night ? '#1a2729' : '#a6b5ab', 10, 25]} />
      <ambientLight color={night ? '#a9bdd0' : '#ffeed5'} intensity={night ? 0.25 : 1.25} />
      <directionalLight position={[-3, 6, 2]} color={night ? '#abc2db' : '#fff1d3'} intensity={night ? 0.34 : 2.25} />
      <mesh position={[0, -0.11, 0]} receiveShadow>
        <boxGeometry args={[13, 0.2, 13]} />
        <meshStandardMaterial color="#7e7463" map={wallTex} roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.5, -3.1]} receiveShadow>
        <boxGeometry args={[14, 7, 0.22]} />
        <meshStandardMaterial color="#b5af98" map={wallTex} roughness={0.85} />
      </mesh>
      <Block at={[-6.97, 3.5, 1.9]} size={[0.22, 7, 10]} color="#a9a58f" />
      <Block at={[0, 0.65, -2.96]} size={[14, 1.3, 0.12]} color="#58736a" />
      {[-4, 0, 4].map((x) => <group key={x} position={[x, 3.22, -2.963]}>
        <Block at={[0, 0, 0]} size={[2.48, 2.55, 0.12]} color="#49635a" />
        <mesh position-z={0.067}>
          <planeGeometry args={[2.21, 2.26]} /><meshBasicMaterial color={night ? '#32434b' : '#ccdcd2'} />
        </mesh>
        {[-0.75, 0, 0.75].map((y) => <Block key={y} at={[0, y, 0.092]} size={[2.25, 0.035, 0.035]} color="#798277" />)}
        <Block at={[0, 0, 0.091]} size={[0.04, 2.26, 0.035]} color="#798277" />
        <Block at={[0, -1.28, 0.11]} size={[2.58, 0.08, 0.34]} color="#6a6f64" />
      </group>)}
      <mesh position={[0, 1.036, 0.04]} receiveShadow castShadow>
        <boxGeometry args={[3.48, 0.126, 1.36]} />
        <meshStandardMaterial color="#927a5d" bumpMap={woodBump} bumpScale={quality === 2 ? 0.005 : 0.003} roughness={0.78} />
      </mesh>
      <Block at={[0, 0.88, 0.52]} size={[3.29, 0.21, 0.13]} color="#705441" />
      {[-1.56, 1.56].map((x) => <Block key={x} at={[x, 0.51, 0.04]} size={[0.13, 1.02, 1.12]} color="#5d6860" />)}
      <group position={[0, 1.23, 0.17]} scale={1.31}>
        <FluorescentFixture />
        <FluorescentTube mounted capped mercury cutaway={cutaway} preheat={stage === 'preheat'}
          lit={running} color={FLUORESCENT_SAMPLES[sample].color} />
      </group>
      <Block at={[0, 1.139, 0.17]} size={[2.64, 0.077, 0.27]} color="#5b6459" />
      <Block at={[1.12, 1.235, -0.37]} size={[0.74, 0.27, 0.33]} color="#37463f" />
      <Block at={[1.12, 1.268, -0.195]} size={[0.55, 0.11, 0.02]} color="#d7c9a8" />
      <Block at={[-1.17, 1.13, -0.32]} size={[0.55, 0.055, 0.34]} color="#d8c9a8" />
      <PhotoOrbit target={TARGET} maxDistance={7.5} />
    </>
  )
}
