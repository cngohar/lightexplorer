'use client'

/**
 * Effects for the 1913 lamp — the GAS MOTES (the era's signature
 * particle system: they APPEAR as the nitrogen fill rises, and drift
 * in a slow convection loop once the filament heats the gas), the
 * filament bloom, the burnout smoke and the room glow light.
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
const fraction = (n: number) => n - Math.floor(n)

import { LM_LAMP_BASE_Y, lmFilamentDeath } from './shared'
import { COIL_R } from './Filament'

/**
 * GasMotes — visible nitrogen. The 1904 lamp's motes VANISH as the pump
 * works; here they RETURN as the valve opens — the same glass, the
 * opposite story. When the filament is hot the swarm rises through the
 * coil's wake and rolls down the glass walls (a readable convection
 * loop: the heat the gas carries away).
 */
export function LmGasMotes() {
  const ref = useRef<THREE.Points>(null!)
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#b8c4c0',
        size: 0.0065,
        map: makeSoftDiscTexture(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  const mid = useQualityAtLeast(1)

  const { geo, seeds } = useMemo(() => {
    const n = 44
    const arr = new Float32Array(n * 3)
    const s = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) {
      const a = fraction((i + 1) * 0.618034) * Math.PI * 2
      const rr = Math.sqrt(fraction((i + 1) * 0.754878)) * 0.1
      arr[i * 3] = Math.cos(a) * rr
      arr[i * 3 + 1] = 0.14 + fraction((i + 1) * 0.438579) * 0.38
      arr[i * 3 + 2] = Math.sin(a) * rr * 0.92
      s[i * 2] = 0.4 + fraction((i + 1) * 0.569840) * 0.8 // speed
      s[i * 2 + 1] = fraction((i + 1) * 0.842817) * Math.PI * 2 // phase
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return { geo: g, seeds: s }
  }, [])

  const level = useRef(0)
  const posArr = useMemo(() => new Float32Array(44 * 3), [])
  const basePos = useMemo(() => {
    const a = (geo.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
    posArr.set(a)
    return posArr
  }, [geo, posArr])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const t = clock.elapsedTime
    const target = st.buildActive ? (st.buildStep >= 6 ? 1 : 0) : st.gasFill
    level.current = damp(level.current, target, 0.9, dt)
    mat.opacity = 0.5 * level.current
    if (ref.current) {
      ref.current.visible = mat.opacity > 0.01
      if (!ref.current.visible) return // invisible: skip the swarm math entirely
      // convection: hot gas rises through the coil wake, cools on the
      // glass and sinks — a slow toroidal loop, faster when hotter.
      const heat = st.broken ? lmFilamentDeath.ember : liveSim.heat
      const conv = st.broken ? 0 : heat
      const pos = geo.getAttribute('position') as THREE.BufferAttribute
      if (!motionPref.reduced && conv > 0.15 && mid) {
        const speed = 0.05 + conv * 0.16
        for (let i = 0; i < 44; i++) {
          const sp = seeds[i * 2]
          const ph = seeds[i * 2 + 1]
          const cyc = (t * sp * speed + ph) % (Math.PI * 2)
          const y = basePos[i * 3 + 1]
          const yy = 0.14 + (((y - 0.14 + t * sp * speed * 0.35) % 0.38) + 0.38) % 0.38
          const lift = Math.sin(cyc)
          const radial = 0.03 + (1 - Math.abs(lift)) * 0.075
          const a = ph + t * sp * 0.35
          pos.setXYZ(i, Math.cos(a) * radial, yy + lift * 0.02, Math.sin(a) * radial * 0.92)
        }
        pos.needsUpdate = true
      } else {
        ref.current.rotation.y = motionPref.reduced ? 0 : t * 0.08
      }
    }
  })

  return <points ref={ref} geometry={geo} material={mat} />
}

/** Additive bloom at the coil — temperature-driven, tiered by quality. */
export function LmFilamentBloom() {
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
    const b = st.broken ? lmFilamentDeath.glow : liveSim.brightness
    const t = clock.elapsedTime
    const fl = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 12.7) * 0.05 + Math.sin(t * 5.3) * 0.04
    const heat = st.broken ? lmFilamentDeath.ember : liveSim.heat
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
      // Tier gates must ride along here: the render-time visible={mid}
      // props are overwritten after frame one by the opacity check.
      outer.current.visible = mid && outerMat.opacity > 0.01
      outer.current.scale.setScalar(0.26 + b * 0.3)
    }
    if (halo.current) {
      halo.current.visible = high && haloMat.opacity > 0.01
      halo.current.scale.setScalar(0.9 + b * 0.45)
    }
  })

  const BLOOM_Y = 0.385

  return (
    <group>
      <sprite ref={core} position={[0, BLOOM_Y, 0]} material={coreMat} />
      <sprite ref={outer} position={[0, BLOOM_Y, 0]} material={outerMat} visible={mid} />
      <sprite ref={halo} position={[0, BLOOM_Y + 0.035, 0]} material={haloMat} visible={high} />
    </group>
  )
}

/** Burnout aftermath: one hot flash, then lazy smoke wisps from the
 *  hot-spot where the coil let go. (No sparks — ductile wire bends.) */
export function LmBurnoutFX() {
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
  const smoke = useRef<THREE.Sprite>(null!)
  const smoke2 = useRef<THREE.Sprite>(null!)
  const sinceBreak = useRef(Infinity)
  const wasBroken = useRef(false)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    if (st.broken && !wasBroken.current) sinceBreak.current = 0
    wasBroken.current = st.broken
    sinceBreak.current += dt
    void dt

    const t = clock.elapsedTime
    const smoky = st.broken && sinceBreak.current < 5
    if (smoke.current) {
      smoke.current.visible = smoky
      if (smoky) {
        const k = Math.min(1, sinceBreak.current / 5)
        smokeMat.opacity = 0.28 * (1 - k)
        smoke.current.position.set(Math.sin(t * 1.7) * 0.015, 0.375 + k * 0.3, Math.cos(t * 1.3) * 0.012)
        smoke.current.scale.setScalar(0.1 + k * 0.16)
      }
    }
    const smoky2 = st.broken && sinceBreak.current > 0.7 && sinceBreak.current < 5.6
    if (smoke2.current) {
      smoke2.current.visible = smoky2
      if (smoky2) {
        const k = Math.min(1, (sinceBreak.current - 0.7) / 4.9)
        smokeMat2.opacity = 0.22 * (1 - k)
        smoke2.current.position.set(
          0.03 + Math.sin(t * 1.4 + 1.2) * 0.018,
          0.395 + k * 0.26,
          Math.cos(t * 1.1 + 0.6) * 0.014,
        )
        smoke2.current.scale.setScalar(0.07 + k * 0.13)
      }
    }
  })

  return (
    <group>
      <sprite ref={smoke} material={smokeMat} visible={false} />
      <sprite ref={smoke2} material={smokeMat2} visible={false} />
    </group>
  )
}

/** Glow light inside the envelope (world-space, follows the coil). */
export function LangmuirLampGlowLight() {
  const ref = useRef<THREE.PointLight>(null!)
  const color = useMemo(() => new THREE.Color('#ffb45e'), [])
  useFrame(({ clock }) => {
    const st = useExplorer.getState()
    const b = st.broken ? lmFilamentDeath.glow : liveSim.brightness
    const heat = st.broken ? lmFilamentDeath.ember : liveSim.heat
    const [r, g, br] = glowColorAt(heat)
    color.setRGB(r, g, br)
    ref.current.color.copy(color)
    const t = clock.elapsedTime
    const flutter = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 11.3) * 0.05 + Math.sin(t * 4.7) * 0.04
    const intensity = b * flutter * 2.6
    ref.current.intensity = intensity
    ref.current.visible = intensity > 0.01
  })
  return (
    <pointLight
      ref={ref}
      position={[0, LM_LAMP_BASE_Y + 0.385, 0]}
      distance={4.5}
      decay={2}
      intensity={0}
    />
  )
}

/**
 * LmTipWisp — the fill-cycle doorway made visible: a faint wisp of gas
 * breathes at the exhaust & fill tip while a valve is open (in on a
 * fill, out on an evacuation), then vanishes when the valve closes.
 * The historical bulb's story starts at this little glass tip.
 */
export function LmTipWisp() {
  const ref = useRef<THREE.Sprite>(null!)
  const mat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#d3e2da',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const t = clock.elapsedTime
    const flowing = !st.buildActive && st.gasValve !== 'closed'
    const flutter = motionPref.reduced
      ? 0.09
      : 0.085 + Math.sin(t * 2.4) * 0.025 + Math.sin(t * 6.1) * 0.015
    const target = flowing ? Math.max(0, flutter) : 0
    mat.opacity = damp(mat.opacity, target, 3.2, dt)
    if (ref.current) {
      ref.current.visible = mat.opacity > 0.01
      if (ref.current.visible && !motionPref.reduced) {
        // a lazy upward curl — the sprite drifts with the moving gas
        ref.current.position.y = 0.692 + Math.sin(t * 0.9) * 0.012
        mat.rotation = Math.sin(t * 0.5) * 0.2
      }
    }
  })
  return <sprite ref={ref} position={[0, 0.692, 0]} material={mat} scale={[0.05, 0.05, 1]} />
}

/** COIL_R re-exported for positioning users (support posts, motes). */
export { COIL_R }
