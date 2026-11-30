'use client'

/**
 * Lighting rig of the 1913 laboratory — the same day/night architecture
 * as the 1904 workshop with a slightly cooler institutional daylight.
 * The lamp's warm room glow follows the live brightness (and its death
 * afterglow); the life-test rack carries its own small night light, and
 * the gas-cabinet corner keeps a warm night fill so its bench close-up
 * stays readable after dusk (the room-environment audit's one note).
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { SHADOW_SIZE_BY_QUALITY } from '@/lib/explorer-quality'
import { lmFilamentDeath } from './lamp2/shared'

const { damp, lerp } = MathUtils

interface LightPreset {
  hemiIntensity: number
  hemiSky: string
  hemiGround: string
  sunIntensity: number
  sunColor: string
  fillIntensity: number
  spillIntensity: number
  ambient: number
}

const DAY: LightPreset = {
  hemiIntensity: 0.88,
  hemiSky: '#fdf4e4',
  hemiGround: '#cfc0a2',
  sunIntensity: 1.85,
  sunColor: '#ffead0',
  fillIntensity: 0.5,
  spillIntensity: 1.15,
  ambient: 0.22,
}

const NIGHT: LightPreset = {
  hemiIntensity: 0.15,
  hemiSky: '#37405a',
  hemiGround: '#1b1a20',
  sunIntensity: 0.15,
  sunColor: '#8fa0c8',
  fillIntensity: 0.05,
  spillIntensity: 0.2,
  ambient: 0.06,
}

/** Night intensity of the gas-cabinet corner fill (0 by day). */
const CABINET_NIGHT = 1.15

const tmpSky = new THREE.Color()
const tmpGround = new THREE.Color()

/** Damps scene.background + fog between paper daylight and deep night. */
export function SceneSky() {
  const day = useMemo(() => new THREE.Color('#f1ead8'), [])
  const night = useMemo(() => new THREE.Color('#121822'), [])
  useFrame(({ scene }, rawDt) => {
    const k = 1 - Math.exp(-2.2 * Math.min(rawDt, 0.1))
    const target = useExplorer.getState().nightMode ? night : day
    const bg = scene.background as THREE.Color | null
    if (bg && bg.isColor) bg.lerp(target, k)
    if (scene.fog) (scene.fog as THREE.Fog).color.lerp(target, k)
  })
  return null
}

export function LabLights() {
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const sun = useRef<THREE.DirectionalLight>(null!)
  const fill = useRef<THREE.DirectionalLight>(null!)
  const spill = useRef<THREE.PointLight>(null!)
  const room = useRef<THREE.PointLight>(null!)
  const cabinet = useRef<THREE.PointLight>(null!)
  const ambient = useRef<THREE.AmbientLight>(null!)

  const q = useExplorer((s) => s.effectiveQuality)
  useEffect(() => {
    const light = sun.current
    if (!light) return
    const size = SHADOW_SIZE_BY_QUALITY[q]
    if (size === 0) {
      light.castShadow = false
      return
    }
    light.castShadow = true
    if (light.shadow.mapSize.x !== size) {
      light.shadow.mapSize.set(size, size)
      if (light.shadow.map) {
        light.shadow.map.dispose()
        light.shadow.map = null
      }
    }
  }, [q])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    // after burnout the incandescent metal keeps radiating briefly —
    // follow the shared afterglow instead of snapping to zero
    const b = st.broken ? lmFilamentDeath.glow : liveSim.brightness
    room.current.intensity = b * (st.nightMode ? 3.0 : 2.1)
    room.current.visible = b > 0.01

    // Day/night dusk — damp every static light toward its preset.
    const p = st.nightMode ? NIGHT : DAY
    const k = 1 - Math.exp(-2.2 * dt)
    hemi.current.intensity = damp(hemi.current.intensity, p.hemiIntensity, 2.2, dt)
    hemi.current.color.lerp(tmpSky.set(p.hemiSky), k)
    hemi.current.groundColor.lerp(tmpGround.set(p.hemiGround), k)
    sun.current.intensity = damp(sun.current.intensity, p.sunIntensity, 2.2, dt)
    sun.current.color.lerp(tmpSky.set(p.sunColor), k)
    fill.current.intensity = damp(fill.current.intensity, p.fillIntensity, 2.2, dt)
    spill.current.intensity = damp(spill.current.intensity, p.spillIntensity, 2.2, dt)
    ambient.current.intensity = lerp(ambient.current.intensity, p.ambient, k)

    // Gas-cabinet corner fill — damped to 0 by day, a small warm work-
    // lamp glow after dusk so the nitrogen cylinder / manometer / hand
    // pump bench no longer reads dead in its close-up framing.
    cabinet.current.intensity = damp(
      cabinet.current.intensity,
      st.nightMode ? CABINET_NIGHT : 0,
      2.2,
      dt,
    )
    cabinet.current.visible = cabinet.current.intensity > 0.01
  })

  return (
    <group>
      <hemisphereLight ref={hemi} args={['#fdf4e4', '#cfc0a2', 0.88]} />
      <directionalLight
        ref={sun}
        position={[2.4, 4.6, 2.2]}
        intensity={1.85}
        color="#ffead0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-bias={-0.0004}
      />
      <directionalLight ref={fill} position={[-4, 3.2, 2.5]} intensity={0.5} color="#e4ecf0" />
      {/* window spill from the factory windows (left wall) */}
      <pointLight ref={spill} position={[-3.6, 2.2, 0.3]} color="#ffe9c4" distance={7} decay={1.6} intensity={1.15} />
      {/* lamp's own room glow */}
      <pointLight ref={room} position={[0, 2.0, 0.4]} color="#ff9d4d" distance={9} decay={1.8} intensity={0} />
      {/* gas-cabinet corner fill (left bench, above the cylinder) */}
      <pointLight ref={cabinet} position={[-2.5, 1.95, -0.45]} color="#ffc98a" distance={4.2} decay={1.8} intensity={0} />
      <ambientLight ref={ambient} intensity={0.22} />
    </group>
  )
}
