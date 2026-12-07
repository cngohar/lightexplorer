'use client'

import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera } from 'three'
import type { OrbitControls } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { makeLabEnamelTexture, makeOakGrainBumpTexture } from '@/lib/scene-textures'
import { HALOGEN_TOUR } from '@/data/halogen-era'
import { Block } from '../WorkshopAvatar'
import PhotoOrbit from '../PhotoOrbit'
import { HalogenFixture, QuartzlineTube } from './QuartzlineTube'

const TARGET: [number, number, number] = [0, 1.32, 0.06]

export default function HalogenLaboratory() {
  const camera = useThree((s) => s.camera)
  const orbit = useThree((s) => s.controls) as OrbitControls | null
  const { width, height } = useThree((s) => s.size)
  const photoMode = useExplorer((s) => s.photoMode)
  const clean = useExplorer((s) => s.cleanUI)
  const night = useExplorer((s) => s.nightMode)
  const powered = useExplorer((s) => s.powered)
  const halogenMode = useExplorer((s) => s.halogenMode)
  const mode = useExplorer((s) => s.mode)
  const tour = useExplorer((s) => s.tourStep)
  const quality = useQualityRank()
  const wallTex = useMemo(() => (quality > 0 ? makeLabEnamelTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const woodBump = useMemo(() => (quality > 0 ? makeOakGrainBumpTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const cutaway = mode === 'cutaway' || tour === 1

  useLayoutEffect(() => {
    const reset = () => {
      camera.position.set(1.35, 2.0, 2.85)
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
    camera.setViewOffset(width, height, width >= 640 ? width * 0.055 : 0, height * 0.17, width, height)
    return () => camera.clearViewOffset()
  }, [camera, photoMode, clean, width, height])

  useEffect(() => {
    if (tour < 0 || !orbit) return
    const pose = HALOGEN_TOUR[tour]?.pose
    if (!pose) return
    camera.position.set(pose[0], pose[1], pose[2])
    orbit.target.set(pose[3], pose[4], pose[5])
    orbit.update()
  }, [camera, orbit, tour])

  return (
    <>
      <color attach="background" args={[night ? '#1a2426' : '#aeb9b4']} />
      <fog attach="fog" args={[night ? '#1a2426' : '#aeb9b4', 10, 25]} />
      <ambientLight color={night ? '#9fb5ca' : '#fff0da'} intensity={night ? 0.25 : 1.2} />
      <directionalLight position={[-3, 6, 2]} color={night ? '#a8bfd8' : '#fff2d8'} intensity={night ? 0.34 : 2.15} />
      <mesh position={[0, -0.11, 0]} receiveShadow>
        <boxGeometry args={[13, 0.2, 13]} />
        <meshStandardMaterial color="#7a7263" map={wallTex} roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.5, -3.1]} receiveShadow>
        <boxGeometry args={[14, 7, 0.22]} />
        <meshStandardMaterial color="#bab39d" map={wallTex} roughness={0.85} />
      </mesh>
      <Block at={[-6.97, 3.5, 1.9]} size={[0.22, 7, 10]} color="#ada994" />
      <Block at={[0, 0.65, -2.96]} size={[14, 1.3, 0.12]} color="#4e6963" />
      {[-4, 0, 4].map((x) => (
        <group key={x} position={[x, 3.22, -2.963]}>
          <Block at={[0, 0, 0]} size={[2.48, 2.55, 0.12]} color="#455f59" />
          <mesh position-z={0.067}>
            <planeGeometry args={[2.21, 2.26]} />
            <meshBasicMaterial color={night ? '#2c3d44' : '#ceddd5'} />
          </mesh>
          <Block at={[0, -1.28, 0.11]} size={[2.58, 0.08, 0.34]} color="#686d63" />
        </group>
      ))}
      <mesh position={[0, 1.036, 0.04]} receiveShadow castShadow>
        <boxGeometry args={[3.48, 0.126, 1.36]} />
        <meshStandardMaterial color="#8d765a" bumpMap={woodBump} bumpScale={quality === 2 ? 0.005 : 0.003} roughness={0.78} />
      </mesh>
      <Block at={[0, 0.88, 0.52]} size={[3.29, 0.21, 0.13]} color="#6d533f" />
      {[-1.56, 1.56].map((x) => (
        <Block key={x} at={[x, 0.51, 0.04]} size={[0.13, 1.02, 1.12]} color="#59645e" />
      ))}
      <group position={[0, 1.24, 0.17]} scale={1.18}>
        <HalogenFixture />
        <QuartzlineTube mounted capped iodine={halogenMode === 'iodine'} cutaway={cutaway} lit={powered} live />
      </group>
      <Block at={[1.18, 1.22, -0.36]} size={[0.62, 0.24, 0.3]} color="#3a4542" />
      <Block at={[-1.15, 1.13, -0.32]} size={[0.52, 0.055, 0.34]} color="#d8c9a8" />
      <PhotoOrbit target={TARGET} maxDistance={7.5} />
    </>
  )
}
