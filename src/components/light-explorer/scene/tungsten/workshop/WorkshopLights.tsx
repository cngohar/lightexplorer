'use client'

/**
 * Lighting rig of the 1904 workshop: hemisphere + warm sun + cool fill
 * + window spill, with a room point light that follows the lamp's
 * brightness (and its death afterglow).
 *
 * Day / night: `nightMode` retargets every static light — sun drops to
 * cool moonlight, the hemisphere sinks to a night-blue whisper, the
 * window spill and ambient dim — while the lamp's own warm room glow
 * (and the hanging work lamp) take over visually. All transitions are
 * damped in useFrame so the switch reads as a slow dusk, not a cut.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { SHADOW_SIZE_BY_QUALITY } from '@/lib/explorer-quality'
import { filamentDeath } from '../JustHanamanLamp'

const { damp, lerp } = MathUtils

/** Light preset for one time of day. */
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
  hemiIntensity: 0.9,
  hemiSky: '#fff7e8',
  hemiGround: '#d6c2a0',
  sunIntensity: 1.9,
  sunColor: '#ffedcf',
  fillIntensity: 0.5,
  spillIntensity: 1.2,
  ambient: 0.22,
}

const NIGHT: LightPreset = {
  hemiIntensity: 0.16,
  hemiSky: '#39415c',
  hemiGround: '#1c1a22',
  sunIntensity: 0.16,
  sunColor: '#8fa0c8',
  fillIntensity: 0.05,
  spillIntensity: 0.22,
  ambient: 0.06,
}

const tmpSky = new THREE.Color()
const tmpGround = new THREE.Color()

/** Damps scene.background + fog between the daylight paper tone and a
 *  deep night blue — the sky IS the room's plaster fog here. */
export function SceneSky() {
  const day = useMemo(() => new THREE.Color('#f2e8d4'), [])
  const night = useMemo(() => new THREE.Color('#141824'), [])
  useFrame(({ scene }, rawDt) => {
    const k = 1 - Math.exp(-2.2 * Math.min(rawDt, 0.1))
    const target = useExplorer.getState().nightMode ? night : day
    const bg = scene.background as THREE.Color | null
    if (bg && bg.isColor) bg.lerp(target, k)
    if (scene.fog) (scene.fog as THREE.Fog).color.lerp(target, k)
  })
  return null
}

export function WorkshopLights() {
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const sun = useRef<THREE.DirectionalLight>(null!)
  const fill = useRef<THREE.DirectionalLight>(null!)
  const spill = useRef<THREE.PointLight>(null!)
  const room = useRef<THREE.PointLight>(null!)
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
    const b = st.broken ? filamentDeath.glow : liveSim.brightness
    room.current.intensity = b * (st.nightMode ? 3.0 : 2.1)
    // zero-intensity lights still cost per-fragment — park it when out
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
  })

  return (
    <group>
      <hemisphereLight ref={hemi} args={['#fff7e8', '#d6c2a0', 0.9]} />
      <directionalLight
        ref={sun}
        position={[2.6, 4.6, 2.2]}
        intensity={1.9}
        color="#ffedcf"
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
      <directionalLight ref={fill} position={[-4, 3.2, 2.5]} intensity={0.5} color="#e6ecf2" />
      <pointLight ref={spill} position={[1.6, 2.3, -2.8]} color="#ffe9c4" distance={6} decay={1.6} intensity={1.2} />
      {/* lamp's own room glow */}
      <pointLight ref={room} position={[0, 2.0, 0.4]} color="#ff9d4d" distance={9} decay={1.8} intensity={0} />
      <ambientLight ref={ambient} intensity={0.22} />
    </group>
  )
}
