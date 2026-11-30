'use client'

/**
 * Glow and particle effects — filament bloom (quality-tiered),
 * one-shot burnout sparks + smoke, vacuum motes, and the room
 * glow light that lives inside the envelope.
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { makeRadialGlowTexture, makeSoftDiscTexture } from '@/lib/scene-textures'

const { damp } = MathUtils

import { TW_LAMP_BASE_Y, filamentDeath } from './shared'
import { F_POINT, Y_BOTTOM, Y_APEX } from './Filament'

// ── Glow / effects ───────────────────────────────────────────

/** Additive bloom at the filament — temperature-driven, tiered by quality. */
export function TwFilamentBloom() {
  const mid = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const coreTex = useMemo(
    () => makeRadialGlowTexture('rgba(255,240,205,1)', 'rgba(255,185,95,0.4)', 'rgba(255,140,50,0)'),
    [],
  )
  const haloTex = useMemo(
    () => makeRadialGlowTexture('rgba(255,215,150,0.55)', 'rgba(255,175,85,0.18)', 'rgba(255,150,55,0)'),
    [],
  )
  const core = useRef<THREE.Sprite>(null!)
  const outer = useRef<THREE.Sprite>(null!)
  const halo = useRef<THREE.Sprite>(null!)

  const coreMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: coreTex,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [coreTex],
  )
  const outerMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: haloTex,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [haloTex],
  )
  const haloMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: haloTex,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [haloTex],
  )

  useFrame(({ clock }) => {
    const st = useExplorer.getState()
    const b = st.broken ? filamentDeath.glow : liveSim.brightness
    const t = clock.elapsedTime
    const fl = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 12.7) * 0.05 + Math.sin(t * 5.3) * 0.04
    const heat = st.broken ? filamentDeath.ember : liveSim.heat
    const [r, g, bch] = glowColorAt(heat)
    coreMat.color.setRGB(r, g, bch)
    outerMat.color.setRGB(r, g, bch)
    haloMat.color.setRGB(r, g, bch)
    coreMat.opacity = b * 0.85 * fl
    outerMat.opacity = b * 0.4 * fl
    haloMat.opacity = b * 0.16 * fl
    if (core.current) {
      core.current.visible = coreMat.opacity > 0.01
      core.current.scale.setScalar(0.09 + b * 0.15)
    }
    if (outer.current) {
      // Tier gates ride along here: the render-time visible={mid} prop is
      // overwritten after frame one by the opacity check below.
      outer.current.visible = mid && outerMat.opacity > 0.01
      outer.current.scale.setScalar(0.26 + b * 0.3)
    }
    if (halo.current) {
      halo.current.visible = high && haloMat.opacity > 0.01
      halo.current.scale.setScalar(0.9 + b * 0.45)
    }
  })

  const BLOOM_Y = (Y_BOTTOM + Y_APEX) / 2 + 0.005

  return (
    <group>
      <sprite ref={core} position={[0, BLOOM_Y, 0]} material={coreMat} />
      <sprite ref={outer} position={[0, BLOOM_Y, 0]} material={outerMat} visible={mid} />
      <sprite ref={halo} position={[0, BLOOM_Y + 0.035, 0]} material={haloMat} visible={high} />
    </group>
  )
}

/** One-shot spark burst at burnout — hot fragments arcing away under
 *  gravity — then two lazy smoke wisps that climb and thin out. */
export function TwBurnoutFX() {
  const sparkMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#ffd98e',
        size: 0.02,
        map: makeSoftDiscTexture(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )
  const sparkGeo = useMemo(() => {
    const n = 18
    const arr = new Float32Array(n * 3)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])
  const velocities = useMemo(() => {
    const n = 18
    const v: THREE.Vector3[] = []
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      v.push(
        new THREE.Vector3(
          Math.cos(a) * (0.15 + Math.random() * 0.35),
          0.3 + Math.random() * 0.55,
          Math.sin(a) * (0.15 + Math.random() * 0.35),
        ),
      )
    }
    return v
  }, [])
  const smokeMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#6a655c',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  const smokeMat2 = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#77716a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  const sparks = useRef<THREE.Points>(null!)
  const smoke = useRef<THREE.Sprite>(null!)
  const smoke2 = useRef<THREE.Sprite>(null!)
  const sinceBreak = useRef(Infinity)
  const wasBroken = useRef(false)
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    if (st.broken && !wasBroken.current) sinceBreak.current = 0
    wasBroken.current = st.broken
    sinceBreak.current += dt

    const burst = sinceBreak.current < 0.9
    if (sparks.current) sparks.current.visible = burst
    if (burst) {
      const k = sinceBreak.current / 0.9
      sparkMat.opacity = (1 - k) * 0.95
      const pos = sparkGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < velocities.length; i++) {
        const v = velocities[i]
        tmp.set(v.x * k * 1.4, v.y * k - 2.2 * k * k * 0.4 + F_POINT[1], v.z * k * 1.4)
        pos.setXYZ(i, tmp.x, tmp.y, tmp.z)
      }
      pos.needsUpdate = true
    }

    const t = clock.elapsedTime
    const smoky = st.broken && sinceBreak.current < 5
    if (smoke.current) {
      smoke.current.visible = smoky
      if (smoky) {
        const k = Math.min(1, sinceBreak.current / 5)
        smokeMat.opacity = 0.28 * (1 - k)
        smoke.current.position.set(Math.sin(t * 1.7) * 0.015, F_POINT[1] + 0.005 + k * 0.3, Math.cos(t * 1.3) * 0.012)
        smoke.current.scale.setScalar(0.1 + k * 0.16)
      }
    }
    // second wisp — delayed, drifting the other way, a touch smaller
    const smoky2 = st.broken && sinceBreak.current > 0.7 && sinceBreak.current < 5.6
    if (smoke2.current) {
      smoke2.current.visible = smoky2
      if (smoky2) {
        const k = Math.min(1, (sinceBreak.current - 0.7) / 4.9)
        smokeMat2.opacity = 0.22 * (1 - k)
        smoke2.current.position.set(
          0.03 + Math.sin(t * 1.4 + 1.2) * 0.018,
          F_POINT[1] + 0.025 + k * 0.26,
          Math.cos(t * 1.1 + 0.6) * 0.014,
        )
        smoke2.current.scale.setScalar(0.07 + k * 0.13)
      }
    }
  })

  return (
    <group>
      <points ref={sparks} geometry={sparkGeo} material={sparkMat} visible={false} />
      <sprite ref={smoke} material={smokeMat} visible={false} />
      <sprite ref={smoke2} material={smokeMat2} visible={false} />
    </group>
  )
}

/** Dust motes inside the envelope — fade out as the vacuum forms.
 *  Sized to the slim straight-sided envelope. */
export function TwVacuumMotes() {
  const ref = useRef<THREE.Points>(null!)
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#8a8378',
        size: 0.006,
        map: makeSoftDiscTexture(),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    [],
  )
  const geo = useMemo(() => {
    const n = 42
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const rr = Math.sqrt(Math.random()) * 0.095
      arr[i * 3] = Math.cos(a) * rr
      arr[i * 3 + 1] = 0.15 + Math.random() * 0.36
      arr[i * 3 + 2] = Math.sin(a) * rr * 0.9
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])

  const level = useRef(0)
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const target = st.buildActive ? (st.buildStep >= 7 ? 1 : 0) : st.vacuumLevel
    level.current = damp(level.current, target, 0.8, dt)
    mat.opacity = 0.5 * (1 - level.current)
    if (ref.current) {
      ref.current.visible = mat.opacity > 0.01
      ref.current.rotation.y = state.clock.elapsedTime * 0.08
    }
  })

  return <points ref={ref} geometry={geo} material={mat} />
}

/** Glow light that lives inside the envelope (world-space). */
export function TungstenLampGlowLight() {
  const ref = useRef<THREE.PointLight>(null!)
  const color = useMemo(() => new THREE.Color('#ffb45e'), [])
  useFrame(({ clock }) => {
    // after burnout the incandescent metal keeps radiating briefly —
    // follow the shared afterglow instead of snapping to zero
    const st = useExplorer.getState()
    const b = st.broken ? filamentDeath.glow : liveSim.brightness
    const heat = st.broken ? filamentDeath.ember : liveSim.heat
    const [r, g, br] = glowColorAt(heat)
    color.setRGB(r, g, br)
    ref.current.color.copy(color)
    const t = clock.elapsedTime
    const flutter = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 11.3) * 0.05 + Math.sin(t * 4.7) * 0.04
    const intensity = b * flutter * 2.6
    ref.current.intensity = intensity
    // zero-intensity lights still cost per-fragment — park it when dark
    ref.current.visible = intensity > 0.01
  })
  return (
    <pointLight
      ref={ref}
      position={[0, TW_LAMP_BASE_Y + 0.37, 0]}
      distance={4.5}
      decay={2}
      intensity={0}
    />
  )
}
