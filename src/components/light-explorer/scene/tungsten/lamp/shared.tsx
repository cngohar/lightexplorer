'use client'

/**
 * Lamp shared layer — component constants, the selectable-part
 * wrapper (TwPart) and the period material hooks.
 */

import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { brassTexture } from '../period-textures'
import { TUNGSTEN_COMPONENT_MAP, type TungstenComponentId } from '@/data/tungsten-era'

const { damp, lerp } = MathUtils

/** Exploded offsets (vertical) per component. */
export const TW_COMPONENT_OFFSETS: Record<TungstenComponentId, number> = Object.fromEntries(
  Object.entries(TUNGSTEN_COMPONENT_MAP).map(([id, def]) => [id, def.explodeOffset]),
) as Record<TungstenComponentId, number>

export const TW_LOCAL_CENTERS: Record<TungstenComponentId, [number, number, number]> =
  Object.fromEntries(
    Object.entries(TUNGSTEN_COMPONENT_MAP).map(([id, def]) => [id, def.localCenter]),
  ) as Record<TungstenComponentId, [number, number, number]>

/** Base height of the lamp origin above the floor (top of the holder). */
export const TW_LAMP_BASE_Y = 1.16
/** Exploded mode raises the whole lamp. */
export const TW_EXPLODED_LIFT = 0.8

export const TW_HIGHLIGHT_COLOR = new THREE.Color('#c98a2e')

/** Live lamp pose shared with the camera director. */
export const twLampPose = { y: TW_LAMP_BASE_Y, explode: 0 }

/**
 * Thermal afterglow of the filament after burnout. Incandescent
 * tungsten keeps radiating for a beat after the circuit dies — bloom,
 * the lamp's glow light and the room glow all read this so the light
 * FADES (orange → deep red → dark) instead of snapping off.
 */
export const filamentDeath = { glow: 0, ember: 0 }

/** World position of a component (approx, includes explode spread). */
export function getTungstenComponentWorldPos(
  id: TungstenComponentId,
  out = new THREE.Vector3(),
) {
  const c = TW_LOCAL_CENTERS[id]
  return out.set(
    c[0],
    twLampPose.y + c[1] + twLampPose.explode * TW_COMPONENT_OFFSETS[id],
    c[2],
  )
}

export interface MaterialTargets {
  dim: number
  opacity: number
  highlight: number
  xray: boolean
}

export function applyTargets(mesh: THREE.Mesh, t: MaterialTargets) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  for (const m of mats) {
    const mat = m as THREE.MeshStandardMaterial & {
      transmission?: number
      _baseOpacity?: number
      _baseTransmission?: number
      _baseEmissive?: THREE.Color
      _baseRoughness?: number
      _baseEnv?: number
      _baseClearcoat?: number
      _baseIrid?: number
      clearcoat?: number
      iridescence?: number
    }
    if (mat._baseOpacity === undefined) mat._baseOpacity = mat.opacity
    if (mat._baseTransmission === undefined && mat.transmission !== undefined)
      mat._baseTransmission = mat.transmission
    if (!mat._baseEmissive) mat._baseEmissive = mat.emissive.clone()
    if (mat._baseRoughness === undefined) mat._baseRoughness = mat.roughness
    if (mat._baseEnv === undefined) mat._baseEnv = mat.envMapIntensity
    if (mat._baseClearcoat === undefined && mat.clearcoat !== undefined) mat._baseClearcoat = mat.clearcoat
    if (mat._baseIrid === undefined && mat.iridescence !== undefined) mat._baseIrid = mat.iridescence

    const base = mat._baseOpacity ?? 1
    const isGlass = mat.transmission !== undefined
    const xrayMul = t.xray && isGlass ? 0.18 : 1
    const op = base * t.opacity * xrayMul * (1 - t.dim * 0.92)
    mat.opacity = op
    mat.transparent = op < 0.985 || base < 1
    mat.depthWrite = op > 0.5
    if (isGlass && mat._baseTransmission !== undefined) {
      mat.transmission = t.xray || t.dim > 0.4 ? 0 : mat._baseTransmission * Math.min(1, t.opacity * 1.2)
    }
    if (isGlass) {
      if (t.xray) {
        // X-ray ghost: a bright glass still speculatively mirrors the
        // room at glancing angles (Fresnel) and reads as solid milk —
        // crush the specular so the interior stays the star.
        mat.roughness = Math.max(mat._baseRoughness, 0.6)
        mat.envMapIntensity = Math.min(mat._baseEnv, 0.1)
        if (mat.clearcoat !== undefined) mat.clearcoat = 0
        if (mat.iridescence !== undefined) mat.iridescence = 0
      } else {
        mat.roughness = mat._baseRoughness
        mat.envMapIntensity = mat._baseEnv
        if (mat.clearcoat !== undefined && mat._baseClearcoat !== undefined)
          mat.clearcoat = mat._baseClearcoat
        if (mat.iridescence !== undefined && mat._baseIrid !== undefined)
          mat.iridescence = mat._baseIrid
      }
    }
    if (t.highlight > 0.01) {
      mat.emissive.copy(mat._baseEmissive!).lerp(TW_HIGHLIGHT_COLOR, Math.min(1, t.highlight))
      mat.emissiveIntensity = 0.22 * t.highlight
    } else {
      mat.emissive.copy(mat._baseEmissive!)
      mat.emissiveIntensity = 0
    }
  }
}

interface TwPartProps {
  id: TungstenComponentId
  children: ReactNode
}

/**
 * TwPart — explode animation, dim/highlight, manufacturing-sequence
 * presence, pointer selection and per-frame material updates.
 */
export function TwPart({ id, children }: TwPartProps) {
  const group = useRef<THREE.Group>(null!)
  const meshes = useRef<THREE.Mesh[]>([])
  const explode = useRef(0)
  const presence = useRef(1)
  const dim = useRef(0)
  const highlight = useRef(0)
  /** True when every material target has settled — lets the frame loop
   *  skip the per-mesh material writes entirely (8 parts × ~10 meshes
   *  each, every frame, was the lab's biggest CPU line item). */
  const settled = useRef(false)

  // Primitive selectors only (zustand v5 snapshot safety).
  const mode = useExplorer((s) => s.mode)
  const selectedId = useExplorer((s) => s.selectedId)
  const isolatedId = useExplorer((s) => s.isolatedId)
  const hoverId = useExplorer((s) => s.hoverId)
  const buildActive = useExplorer((s) => s.buildActive)
  const buildStep = useExplorer((s) => s.buildStep)

  const collect = (g: THREE.Object3D | null) => {
    if (!g || meshes.current.length) return
    const found: THREE.Mesh[] = []
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) found.push(o as THREE.Mesh)
    })
    meshes.current = found
  }

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const g = group.current
    if (!g) return
    collect(g)

    // Explode (Disassemble)
    const explodeTarget = mode === 'exploded' ? 1 : 0
    explode.current = damp(explode.current, explodeTarget, 4, dt)

    // Presence during the manufacturing sequence
    const presenceTarget = buildActive
      ? buildStep >= TW_PRESENCE_FROM_STEP[id]
        ? 1
        : 0.001
      : 1
    presence.current = damp(presence.current, presenceTarget, 5, dt)
    g.scale.setScalar(lerp(0.001, 1, presence.current))
    // Mount choreography — a part that is arriving lowers the last few
    // centimetres onto its seat while it grows in, so the walk reads as
    // hands placing each fragile piece instead of a scale pop.
    const arrive = buildActive ? 1 - presence.current : 0
    g.position.y = TW_COMPONENT_OFFSETS[id] * explode.current + arrive * 0.14

    // Dim / highlight
    const dimTarget =
      (selectedId !== null && selectedId !== id) || (isolatedId !== null && isolatedId !== id)
        ? 1
        : 0
    dim.current = damp(dim.current, dimTarget, 8, dt)
    const hlTarget = (selectedId === id ? 1 : 0) + (hoverId === id ? 0.45 : 0)
    highlight.current = damp(highlight.current, hlTarget, 10, dt)

    const hidden = presence.current < 0.02
    g.visible = !hidden && dim.current < 0.995

    // Material writes are only needed while something is in motion.
    // Once dim/highlight/explode/presence have settled (and X-ray is
    // off) the values are static — skip the whole pass.
    const targets: MaterialTargets = {
      dim: dim.current,
      opacity: presence.current,
      highlight: highlight.current,
      xray: mode === 'xray',
    }
    const active =
      Math.abs(explode.current - explodeTarget) > 0.002 ||
      Math.abs(presence.current - presenceTarget) > 0.002 ||
      dim.current > 0.004 ||
      highlight.current > 0.004 ||
      targets.xray
    if (active || !settled.current) {
      for (const m of meshes.current) applyTargets(m, targets)
    }
    settled.current = !active

    twLampPose.explode = explode.current
  })

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.buildActive || !st.entered) return
    st.hideHint()
    st.selectComponent(id)
  }

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (useExplorer.getState().buildActive) return
    useExplorer.getState().setHoverId(id)
    setSceneCursor(e, 'pointer')
  }

  const onOut = (e: ThreeEvent<PointerEvent>) => {
    if (useExplorer.getState().hoverId === id) useExplorer.getState().setHoverId(null)
    setSceneCursor(e, 'grab')
  }

  // Double-click flies the camera in on the part — the same documented
  // gesture the 1879 lab has (Help dialog lists it).
  const onDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.buildActive || !st.entered) return
    st.hideHint()
    st.selectComponent(id)
    st.setFocus(id)
  }

  return (
    <group
      ref={group}
      userData={{ componentId: id }}
      onPointerDown={onDown}
      onPointerOver={onOver}
      onPointerOut={onOut}
      onDoubleClick={onDoubleClick}
    >
      {children}
    </group>
  )
}

/** Presence gate needs the step map — declared before use. */
export const TW_PRESENCE_FROM_STEP: Record<TungstenComponentId, number> = Object.fromEntries(
  Object.entries(TUNGSTEN_COMPONENT_MAP).map(([id, def]) => [id, def.presenceFromStep]),
) as Record<TungstenComponentId, number>
// ── Materials ────────────────────────────────────────────────

export function useGlassMaterial(tint = '#ffffff') {
  const low = useQualityRank() === 0
  const mat = useMemo(
    () => {
      const m = new THREE.MeshPhysicalMaterial({
        color: tint,
        metalness: 0,
        // Low tier has no transmission. CRITICAL: clearcoat/iridescence
        // must go too — that lacquer layer mirrors the bright room
        // through any alpha (HDR specular survives tonemapping × alpha)
        // and turns the envelope into an opaque milk bulb.
        transmission: low ? 0 : 0.96,
        thickness: low ? 0 : 0.02,
        roughness: low ? 0.5 : 0.05,
        ior: 1.46,
        transparent: true,
        opacity: low ? 0.12 : 1,
        clearcoat: low ? 0 : 0.45,
        clearcoatRoughness: 0.1,
        iridescence: low ? 0 : 0.14,
        iridescenceIOR: 1.32,
        envMapIntensity: low ? 0.12 : 0.5,
      })
      // Pin the applyTargets bases at CREATION. The first TwPart frame
      // can fire before any tier effect would run — a base read from
      // the constructor opacity (1) forces op = 1 → transparent=false,
      // and then opacity is ignored forever (the "milk bulb" bug).
      const typed = m as THREE.MeshPhysicalMaterial & {
        _baseOpacity?: number
        _baseTransmission?: number
      }
      typed._baseOpacity = m.opacity
      typed._baseTransmission = m.transmission
      return m
    },
    [tint, low],
  )
  return mat
}

export function useMetalMaterial(color: string, metalness = 0.85, roughness = 0.35) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness],
  )
}

/** Aged brass with brushed streaks + tarnish — for base shell & thread.
 *  Metalness stays moderate: with no envmap, full-metal brass would
 *  render near-black; 0.6-ish reads as warm, tarnished period brass. */
export function useBrassMaterial(color = '#b08d57', metalness = 0.62, roughness = 0.36) {
  return useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      map: brassTexture(),
    })
    return mat
  }, [color, metalness, roughness])
}
