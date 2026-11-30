'use client'

/**
 * Lamp shared layer for the 1913 gas-filled lamp — component constants,
 * the selectable-part wrapper (LmPart) and the live pose shared with
 * the camera director. Material vocabulary is shared with the 1904 lamp
 * (same period, same fabrication methods).
 */

import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import {
  LANGMUIR_COMPONENT_MAP,
  type LangmuirComponentId,
} from '@/data/langmuir-era'

const { damp, lerp } = MathUtils

/** Exploded offsets (vertical) per component. */
export const LM_COMPONENT_OFFSETS: Record<LangmuirComponentId, number> = Object.fromEntries(
  Object.entries(LANGMUIR_COMPONENT_MAP).map(([id, def]) => [id, def.explodeOffset]),
) as Record<LangmuirComponentId, number>

export const LM_LOCAL_CENTERS: Record<LangmuirComponentId, [number, number, number]> =
  Object.fromEntries(
    Object.entries(LANGMUIR_COMPONENT_MAP).map(([id, def]) => [id, def.localCenter]),
  ) as Record<LangmuirComponentId, [number, number, number]>

/** Base height of the lamp origin above the floor (top of the holder). */
export const LM_LAMP_BASE_Y = 1.16
/** Exploded mode raises the whole lamp. */
export const LM_EXPLODED_LIFT = 0.8

export const LM_HIGHLIGHT_COLOR = new THREE.Color('#c98a2e')

/** Live lamp pose shared with the camera director. */
export const lmLampPose = { y: LM_LAMP_BASE_Y, explode: 0 }

/**
 * Thermal afterglow of the filament after burnout (same contract as the
 * 1904 lamp's filamentDeath): bloom, glow light and room glow read this
 * so the light FADES after failure instead of snapping off.
 */
export const lmFilamentDeath = { glow: 0, ember: 0 }

/** World position of a component (approx, includes explode spread). */
export function getLangmuirComponentWorldPos(
  id: LangmuirComponentId,
  out = new THREE.Vector3(),
) {
  const c = LM_LOCAL_CENTERS[id]
  return out.set(
    c[0],
    lmLampPose.y + c[1] + lmLampPose.explode * LM_COMPONENT_OFFSETS[id],
    c[2],
  )
}

export interface MaterialTargets {
  dim: number
  opacity: number
  highlight: number
  xray: boolean
}

/** Material math — same era vocabulary as the 1904 lamp. */
export function applyLmTargets(mesh: THREE.Mesh, t: MaterialTargets) {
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
      mat.emissive.copy(mat._baseEmissive!).lerp(LM_HIGHLIGHT_COLOR, Math.min(1, t.highlight))
      mat.emissiveIntensity = 0.22 * t.highlight
    } else {
      mat.emissive.copy(mat._baseEmissive!)
      mat.emissiveIntensity = 0
    }
  }
}

interface LmPartProps {
  id: LangmuirComponentId
  children: ReactNode
}

/**
 * LmPart — explode animation, dim/highlight, manufacturing-sequence
 * presence, pointer selection and per-frame material updates. Same
 * contract (and settled-pass optimization) as the 1904 TwPart.
 */
export function LmPart({ id, children }: LmPartProps) {
  const group = useRef<THREE.Group>(null!)
  const meshes = useRef<THREE.Mesh[]>([])
  const explode = useRef(0)
  const presence = useRef(1)
  const dim = useRef(0)
  const highlight = useRef(0)
  const settled = useRef(false)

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
    g.position.y = LM_COMPONENT_OFFSETS[id] * explode.current

    // Presence during the manufacturing sequence
    const presenceTarget = buildActive
      ? buildStep >= LM_PRESENCE_FROM_STEP[id]
        ? 1
        : 0.001
      : 1
    presence.current = damp(presence.current, presenceTarget, 5, dt)
    g.scale.setScalar(lerp(0.001, 1, presence.current))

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
      for (const m of meshes.current) applyLmTargets(m, targets)
    }
    settled.current = !active

    lmLampPose.explode = explode.current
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
export const LM_PRESENCE_FROM_STEP: Record<LangmuirComponentId, number> = Object.fromEntries(
  Object.entries(LANGMUIR_COMPONENT_MAP).map(([id, def]) => [id, def.presenceFromStep]),
) as Record<LangmuirComponentId, number>
