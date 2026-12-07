'use client'

/**
 * Glow and particle effects — filament bloom (quality-tiered),
 * one-shot burnout sparks + smoke, vacuum motes, and the room
 * glow light that lives inside the envelope.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { useQualityAtLeast, useQualityRank } from '@/lib/explorer-quality'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import {
  getDiatomicGeometry,
  getMoteGeometry,
  getSparkShardGeometry,
  liveAirStir,
  stepBallisticBody,
  stepConvectionBody,
  type BallisticBody,
  type GasBody,
} from '@/lib/particle-physics'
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

/** One-shot spark burst at burnout — 3D ember shards with gravity + slim-envelope wall bounce — then lazy smoke wisps. */
export function TwBurnoutFX() {
  const quality = useQualityRank()
  const count = quality === 2 ? 28 : quality === 1 ? 18 : 10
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
    const arr = new Float32Array(count * 3)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [count])
  const instMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  )
  const shardGeo = useMemo(() => getSparkShardGeometry(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const emberColor = useMemo(() => new THREE.Color(), [])
  const emberHot = useMemo(() => new THREE.Color('#fff5d6'), [])
  const emberCool = useMemo(() => new THREE.Color('#ff7224'), [])
  const bodies = useMemo<BallisticBody[]>(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i * 2.399963) % (Math.PI * 2)
        const spd = 0.16 + ((i * 11) % count) / count * 0.32
        return {
          x: 0,
          y: F_POINT[1],
          z: 0,
          vx: Math.cos(a) * spd,
          vy: 0.25 + ((i * 7) % count) / count * 0.5,
          vz: Math.sin(a) * spd,
          bounces: 0,
        }
      }),
    [count],
  )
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
  const instSparks = useRef<THREE.InstancedMesh>(null!)
  const smoke = useRef<THREE.Sprite>(null!)
  const smoke2 = useRef<THREE.Sprite>(null!)
  const sinceBreak = useRef(Infinity)
  const wasBroken = useRef(false)
  useEffect(() => () => {
    sparkGeo.dispose()
    sparkMat.dispose()
    instMat.dispose()
    smokeMat.dispose()
    smokeMat2.dispose()
  }, [sparkGeo, sparkMat, instMat, smokeMat, smokeMat2])

  const resetBodies = () => {
    for (let i = 0; i < count; i++) {
      const a = (i * 2.399963) % (Math.PI * 2)
      const spd = 0.16 + ((i * 11) % count) / count * 0.32
      const b = bodies[i]
      b.x = Math.cos(a) * 0.01
      b.y = F_POINT[1]
      b.z = Math.sin(a) * 0.01
      b.vx = Math.cos(a) * spd
      b.vy = 0.25 + ((i * 7) % count) / count * 0.5
      b.vz = Math.sin(a) * spd
      b.bounces = 0
    }
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.06)
    const st = useExplorer.getState()
    if (st.broken && !wasBroken.current) {
      sinceBreak.current = 0
      resetBodies()
    }
    wasBroken.current = st.broken
    sinceBreak.current += dt

    const maxBurst = quality === 2 ? 1.1 : 0.9
    const burst = !motionPref.reduced && sinceBreak.current < maxBurst
    if (quality === 0) {
      if (sparks.current) sparks.current.visible = burst
      if (instSparks.current) instSparks.current.visible = false
      if (burst) {
        const k = sinceBreak.current / maxBurst
        sparkMat.opacity = (1 - k) * 0.95
        const pos = sparkGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < count; i++) {
          const b = bodies[i]
          pos.setXYZ(i, b.vx * k * 0.75, b.vy * k * 0.75 - 1.8 * k * k * 0.3 + F_POINT[1], b.vz * k * 0.75)
        }
        pos.needsUpdate = true
      }
    } else {
      if (sparks.current) sparks.current.visible = false
      if (instSparks.current) instSparks.current.visible = burst
      if (burst && instSparks.current) {
        const k = sinceBreak.current / maxBurst
        instMat.opacity = (1 - k * k) * 0.95
        for (let i = 0; i < count; i++) {
          const b = bodies[i]
          stepBallisticBody(b, dt, {
            gravity: 2.5,
            drag: 1.6,
            floorY: 0.14,
            wallRadius: 0.115,
            wallCenterY: 0.36,
            restitution: 0.44,
            maxBounces: quality === 2 ? 3 : 1,
          })
          const s = (quality === 2 ? 0.0045 : 0.0038) * (1 - k * 0.65)
          dummy.position.set(b.x, b.y, b.z)
          dummy.rotation.set(b.vy * 8 + i, b.vx * 8, sinceBreak.current * 14 + i)
          dummy.scale.setScalar(s)
          dummy.updateMatrix()
          instSparks.current.setMatrixAt(i, dummy.matrix)
          emberColor.copy(emberHot).lerp(emberCool, Math.min(1, k * 1.25))
          instSparks.current.setColorAt(i, emberColor)
        }
        instSparks.current.instanceMatrix.needsUpdate = true
        if (instSparks.current.instanceColor) instSparks.current.instanceColor.needsUpdate = true
      }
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
    const smoky2 = quality >= 1 && st.broken && sinceBreak.current > 0.7 && sinceBreak.current < 5.6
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
      <instancedMesh ref={instSparks} args={[shardGeo, instMat, count]} visible={false} raycast={() => null} />
      <sprite ref={smoke} material={smokeMat} visible={false} />
      <sprite ref={smoke2} material={smokeMat2} visible={false} />
    </group>
  )
}

/** Dust/gas motes inside the envelope — fade out as the vacuum forms.
 *  Low: 10 points | Medium: 24 3D octahedra | High: 42 3D diatomic molecules with convection. */
export function TwVacuumMotes() {
  const quality = useQualityRank()
  const count = quality === 0 ? 10 : quality === 1 ? 24 : 42
  const ref = useRef<THREE.Points>(null!)
  const instRef = useRef<THREE.InstancedMesh>(null!)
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
  const instMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#b5aea0',
        roughness: 0.45,
        metalness: 0.12,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      }),
    [],
  )
  const particleGeo = useMemo(
    () => (quality === 2 ? getDiatomicGeometry(2) : getMoteGeometry(1)),
    [quality],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const bodies = useMemo<GasBody[]>(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = i * 2.399963
        const rr = Math.sqrt(((i * 17) % count + 0.5) / count) * 0.092
        return {
          x: Math.cos(a) * rr,
          y: 0.15 + (((i * 11) % count) / Math.max(1, count - 1)) * 0.36,
          z: Math.sin(a) * rr * 0.9,
          vx: 0,
          vy: 0,
          vz: 0,
        }
      }),
    [count],
  )
  const geo = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = bodies[i].x
      arr[i * 3 + 1] = bodies[i].y
      arr[i * 3 + 2] = bodies[i].z
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [bodies, count])

  useEffect(() => () => {
    geo.dispose()
    mat.dispose()
    instMat.dispose()
  }, [geo, mat, instMat])

  const level = useRef(0)
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.06)
    const st = useExplorer.getState()
    const target = st.buildActive ? (st.buildStep >= 7 ? 1 : 0) : st.vacuumLevel
    level.current = damp(level.current, target, 0.8, dt)
    const op = 0.5 * (1 - level.current)
    mat.opacity = op
    instMat.opacity = op * 1.05

    if (quality === 0) {
      if (ref.current) {
        ref.current.visible = op > 0.01
        ref.current.rotation.y = motionPref.reduced ? 0 : clock.elapsedTime * 0.08
      }
      if (instRef.current) instRef.current.visible = false
      return
    }
    if (ref.current) ref.current.visible = false
    if (!instRef.current) return
    instRef.current.visible = op > 0.01
    if (!instRef.current.visible) return

    const t = clock.elapsedTime
    const sinceStir = performance.now() * 0.001 - liveAirStir.at
    const stir = sinceStir >= 0 && sinceStir < 1.2 ? (1 - sinceStir / 1.2) * liveAirStir.strength : 0
    const moteScale = quality === 2 ? 0.0029 : 0.0033

    for (let i = 0; i < count; i++) {
      const b = bodies[i]
      if (!motionPref.reduced && quality === 2) {
        stepConvectionBody(b, dt, t, i / count, {
          heat: 0.2 + liveSim.heat * 0.8,
          minY: 0.15,
          maxY: 0.51,
          maxRadius: 0.095,
          buoyancy: 0.26,
          drag: 3.4,
          swirl: 0.25,
          pointerStrength: stir * 2.5,
        })
      }
      dummy.position.set(b.x, b.y, b.z)
      dummy.rotation.set(t * 0.7 + i, t * 1.1 + i * 0.6, i * 0.4)
      dummy.scale.setScalar(moteScale)
      dummy.updateMatrix()
      instRef.current.setMatrixAt(i, dummy.matrix)
    }
    if (quality === 1 && !motionPref.reduced) {
      instRef.current.rotation.y = t * 0.12
    } else {
      instRef.current.rotation.y = 0
    }
    instRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <points ref={ref} geometry={geo} material={mat} />
      <instancedMesh ref={instRef} args={[particleGeo, instMat, count]} visible={false} raycast={() => null} />
    </>
  )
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
