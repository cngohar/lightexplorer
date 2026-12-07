'use client'

/**
 * Edison1879Lamp — modular reconstruction of the Smithsonian's
 * documented 1879 "New Year's Eve" demonstration lamp.
 *
 * CRITICAL: no modern screw base. Two flat contact plates, horseshoe
 * carbon filament, platinum clamps/wires, glass stem, pump tip.
 *
 * Every part is its own selectable component with stable id, dim/hover
 * behavior, exploded offset and build-sequence presence.
 */

import { useMemo, useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { liveBuild } from '@/lib/store/live'
import { useQualityRank, useQualityAtLeast } from '@/lib/explorer-quality'
import { brightnessAt, glowColorAt } from '@/lib/explorer-physics'
import { filamentDef } from '@/data/filament-materials'
import { motionPref } from '@/lib/motion-preference'
import {
  getDiatomicGeometry,
  getMoteGeometry,
  getSparkShardGeometry,
  liveAirStir,
  stepBallisticBody,
  stepConvectionBody,
  triggerAirStir,
  type BallisticBody,
  type GasBody,
} from '@/lib/particle-physics'
import { makeRadialGlowTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import type { LampComponentId } from '@/data/types'
import { COMPONENT_MAP } from '@/data/lamp-components'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'
import { makeFilamentGeometry } from './filament-geometry'

const { damp, lerp } = MathUtils

/** Local centers of each component (lamp origin = bottom of the neck). */
export const LAMP_LOCAL_CENTERS: Record<LampComponentId, [number, number, number]> = {
  'glass-envelope': [0, 0.36, 0],
  'glass-tip': [0, 0.71, 0],
  'glass-stem': [0, 0.15, 0],
  'carbon-filament': [0, 0.37, 0],
  'platinum-clamps': [0, 0.335, 0],
  'platinum-wires': [0, 0.22, 0],
  'copper-wires': [0, -0.08, 0.03],
  'contact-plate-a': [-0.1, 0.06, 0],
  'contact-plate-b': [0.1, 0.1, 0],
  'holder-interface': [0, -0.08, 0],
}

/** Live lamp pose shared with the camera director. */
export const lampPose = { y: 1.14, explode: 0 }

/** Base height of the lamp origin above the floor (top of the holder). */
export const LAMP_BASE_Y = 1.14
/** Exploded mode raises the whole lamp. */
const EXPLODED_LIFT = 0.78

/** Build step a component appears at (How It Was Built). */
const PRESENCE_FROM_STEP: Record<LampComponentId, number> = {
  'copper-wires': 0,
  'platinum-wires': 1,
  'glass-stem': 2,
  'carbon-filament': 3,
  'platinum-clamps': 4,
  'glass-envelope': 5,
  'contact-plate-a': 0,
  'contact-plate-b': 0,
  'holder-interface': 0,
  'glass-tip': 7,
}

/** Exploded offsets (vertical). */
const LAMP_COMPONENT_OFFSETS: Record<LampComponentId, number> = {
  'glass-envelope': 0.62,
  'glass-tip': 0.86,
  'glass-stem': 0.22,
  'carbon-filament': 0.4,
  'platinum-clamps': 0.33,
  'platinum-wires': 0.28,
  'copper-wires': -0.3,
  'contact-plate-a': -0.55,
  'contact-plate-b': -0.55,
  'holder-interface': -0.9,
}

const HIGHLIGHT_COLOR = new THREE.Color('#c98a2e')

/** Shared per-frame scratch for LampPart (avoid per-frame allocation). */
const TARGETS: MaterialTargets = { dim: 0, opacity: 1, highlight: 0, xray: false }

/** World position of a component (approx, includes explode spread). */
export function getComponentWorldPos(id: LampComponentId, out = new THREE.Vector3()) {
  const c = LAMP_LOCAL_CENTERS[id]
  return out.set(c[0], lampPose.y + c[1] + lampPose.explode * LAMP_COMPONENT_OFFSETS[id], c[2])
}

interface MaterialTargets {
  dim: number
  opacity: number
  highlight: number
  xray: boolean
}

function applyTargets(mesh: THREE.Mesh, t: MaterialTargets) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  for (const m of mats) {
    const mat = m as THREE.MeshStandardMaterial & {
      transmission?: number
      _baseOpacity?: number
      _baseTransmission?: number
      _baseEmissive?: THREE.Color
    }
    if (mat._baseOpacity === undefined) mat._baseOpacity = mat.opacity
    if (mat._baseTransmission === undefined && mat.transmission !== undefined)
      mat._baseTransmission = mat.transmission
    if (!mat._baseEmissive) mat._baseEmissive = mat.emissive.clone()

    const base = mat._baseOpacity ?? 1
    const xrayMul = t.xray && mat.transmission !== undefined ? 0.14 : 1
    const op = base * t.opacity * xrayMul * (1 - t.dim * 0.92)
    mat.opacity = op
    mat.transparent = op < 0.985 || base < 1
    mat.depthWrite = op > 0.5
    if (mat.transmission !== undefined && mat._baseTransmission !== undefined) {
      mat.transmission = t.xray || t.dim > 0.4 ? 0 : mat._baseTransmission * Math.min(1, t.opacity * 1.2)
    }
    if (t.highlight > 0.01) {
      mat.emissive.copy(mat._baseEmissive!).lerp(HIGHLIGHT_COLOR, Math.min(1, t.highlight))
      mat.emissiveIntensity = 0.22 * t.highlight
    } else {
      mat.emissive.copy(mat._baseEmissive!)
      mat.emissiveIntensity = 0
    }
  }
}

interface PartProps {
  id: LampComponentId
  children: ReactNode
}

/**
 * LampPart — explode animation, dim/highlight, build-sequence presence,
 * pointer selection and per-frame material updates for one component.
 */
const PIN_OFFSET: Partial<Record<LampComponentId, [number, number, number]>> = {
  'glass-tip': [0.14, 0.04, 0],
  'carbon-filament': [-0.17, 0.12, 0],
  'platinum-clamps': [0.17, 0.025, 0],
  'contact-plate-b': [0.11, 0.02, 0],
  'holder-interface': [-0.15, 0, 0],
}

function LampPart({ id, children, pins = false }: PartProps & { pins?: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const meshes = useRef<THREE.Mesh[]>([])
  const explode = useRef(0)
  const presence = useRef(1)
  const dim = useRef(0)
  const highlight = useRef(0)

  // Primitive selectors only (zustand v5 snapshot safety).
  const mode = useExplorer((s) => s.tourStep >= 0 ? 'assembly' : s.mode)
  const selectedId = useExplorer((s) => s.selectedId)
  const isolatedId = useExplorer((s) => s.isolatedId)
  const hoverId = useExplorer((s) => s.hoverId)
  const buildActive = useExplorer((s) => s.buildActive)
  const buildStep = useExplorer((s) => s.buildStep)
  const tour = useExplorer((s) => s.tourStep)
  const showsTip = buildActive && (buildStep === 6 || buildStep === 7)
  const tourHighlight = showsTip ? 'glass-tip' : EDISON_TOUR_STOPS[tour]?.highlightPart
  const offset = PIN_OFFSET[id]
  const pin = (tour !== 2 && tourHighlight === id) || (pins && offset && (!isolatedId || isolatedId === id))
  const [x, y, z] = LAMP_LOCAL_CENTERS[id]
  const [dx, dy, dz] = offset ?? [0.15, 0.07, 0]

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

    // Explode
    const explodeTarget = mode === 'exploded' ? 1 : 0
    explode.current = damp(explode.current, explodeTarget, 4, dt)
    g.position.y = LAMP_COMPONENT_OFFSETS[id] * explode.current

    // Presence during build sequence
    const presenceTarget = buildActive ? (buildStep >= PRESENCE_FROM_STEP[id] || (showsTip && id === 'glass-tip') ? 1 : 0.001) : 1
    presence.current = damp(presence.current, presenceTarget, 5, dt)
    g.scale.setScalar(lerp(0.001, 1, presence.current))

    // Dim / highlight
    const dimTarget = tourHighlight && tourHighlight !== id ? 0.38 :
      (selectedId !== null && selectedId !== id) || (isolatedId !== null && isolatedId !== id)
        ? 1
        : 0
    dim.current = damp(dim.current, dimTarget, 8, dt)
    const hlTarget = (selectedId === id || tourHighlight === id ? 1 : 0) + (hoverId === id ? 0.45 : 0)
    highlight.current = damp(highlight.current, hlTarget, 10, dt)

    const hidden = presence.current < 0.02
    g.visible = !hidden && dim.current < 0.995

    // Shared scratch target — applyTargets consumes it synchronously, so
    // one module-level object avoids allocating 10 objects per frame.
    TARGETS.dim = dim.current
    TARGETS.opacity = presence.current
    TARGETS.highlight = highlight.current
    TARGETS.xray = mode === 'xray'
    for (const m of meshes.current) applyTargets(m, TARGETS)

    lampPose.explode = explode.current
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > 2) return
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    st.hideHint()
    st.setActiveTool('none')
    st.selectComponent(id)
  }

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.menloFocus !== 'test' || st.buildActive || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    st.setHoverId(id)
    setSceneCursor(e, 'pointer')
  }

  const onOut = (e: ThreeEvent<PointerEvent>) => {
    if (useExplorer.getState().hoverId === id) useExplorer.getState().setHoverId(null)
    setSceneCursor(e, 'grab')
  }

  // Double-click flies the camera in on the part (the Help dialog's
  // documented gesture — previously promised but never wired).
  const onDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.buildActive || st.menloFocus !== 'test' || st.panel || st.photoMode || st.achievementsOpen || st.tourStep >= 0) return
    st.hideHint()
    st.setActiveTool('none')
    st.selectComponent(id)
    st.setFocus(id)
  }

  return (
    <group ref={group} userData={{ componentId: id }} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut} onDoubleClick={onDoubleClick}>
      {children}
      {pin && <Html center position={[x + dx, y + dy, z + dz]} zIndexRange={[28, 8]} style={{ pointerEvents: tour >= 0 || showsTip ? 'none' : 'auto' }}>
        {tour >= 0 || showsTip
          ? <span className="whitespace-nowrap rounded border border-[#d8c9a8] bg-[#fffaf0] px-1.5 py-0.5 text-[10px] font-semibold text-[#503821]">{COMPONENT_MAP[id].name}</span>
          : <button type="button" className="grid size-7 place-items-center rounded-full border border-[#d8c9a8] bg-[#fffaf0] text-xs font-bold text-[#503821] shadow hover:bg-[#ffe1af] focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
            aria-label={`Inspect ${COMPONENT_MAP[id].name}`} title={COMPONENT_MAP[id].name} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => {
              event.stopPropagation()
              const state = useExplorer.getState()
              state.setActiveTool('none')
              state.selectComponent(id)
            }}>+</button>}
      </Html>}
    </group>
  )
}

// ── Materials ────────────────────────────────────────────────

function useGlassMaterial(tint = '#ffffff') {
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: tint,
        metalness: 0,
        roughness: 0.06,
        transmission: 0.96,
        thickness: 0.03,
        ior: 1.46,
        transparent: true,
        opacity: 1,
        clearcoat: 0.6,
        clearcoatRoughness: 0.1,
        envMapIntensity: 0.5,
      }),
    [tint],
  )
  // Quality tier: the transmission pass re-renders the whole scene
  // every frame — far too costly on low-end devices. There the glass
  // falls back to a plain alpha-blended shell (no transmission, no
  // extra scene pass). Cached _base* values (see applyTargets) stay
  // in sync so the X-ray / dim pipeline keeps working after a switch.
  const low = useQualityRank() === 0
  useEffect(() => {
    if (low) {
      mat.transmission = 0
      mat.thickness = 0
      mat.roughness = 0.18
      mat.opacity = 0.24
      mat.envMapIntensity = 0.9
    } else {
      mat.transmission = 0.96
      mat.thickness = 0.03
      mat.roughness = 0.06
      mat.opacity = 1
      mat.envMapIntensity = 0.5
    }
    const m = mat as THREE.MeshPhysicalMaterial & {
      _baseOpacity?: number
      _baseTransmission?: number
    }
    m._baseOpacity = mat.opacity
    m._baseTransmission = mat.transmission
    mat.needsUpdate = true
  }, [low, mat])
  return mat
}

function useMetalMaterial(color: string, metalness = 0.85, roughness = 0.35) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness],
  )
}

// ── Geometry helpers ─────────────────────────────────────────

/** Cylinder between two points (for wires). */
function WireBetween({
  a,
  b,
  radius,
  material,
}: {
  a: [number, number, number]
  b: [number, number, number]
  radius: number
  material: THREE.Material
}) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    const length = dir.length()
    const mid = va.clone().add(vb).multiplyScalar(0.5)
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    )
    return { pos: mid, quat: q, len: length }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} material={material}>
      <cylinderGeometry args={[radius, radius, len, 8]} />
    </mesh>
  )
}

// ── The lamp parts ───────────────────────────────────────────

/** Pear-shaped hand-blown envelope with narrow neck (lathe profile). */
function GlassEnvelope({ benchZ }: { benchZ: number }) {
  const quality = useQualityRank()
  const clipPlanes = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 0, -1), benchZ + 0.012)], [benchZ])
  const mat = useGlassMaterial()
  const mode = useExplorer((s) => s.tourStep >= 0 ? 'assembly' : s.mode)
  const cracked = useExplorer((s) => s.octoberRun === 'cracked' && !s.buildActive && s.tourStep < 0)
  const soot = useRef(0)
  const baseRoughness = quality === 0 ? 0.18 : 0.06
  const baseColor = useMemo(() => new THREE.Color('#ffffff'), [])
  const smokeColor = useMemo(() => new THREE.Color('#8a8478'), [])
  const airHaze = useMemo(() => new THREE.Color('#d1d8bd'), [])

  const latheSegs = quality === 0 ? 24 : quality === 1 ? 40 : 64
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.05, 0.0),
      new THREE.Vector2(0.082, 0.025),
      new THREE.Vector2(0.094, 0.06),
      new THREE.Vector2(0.09, 0.11),
      new THREE.Vector2(0.108, 0.155),
      new THREE.Vector2(0.16, 0.215),
      new THREE.Vector2(0.235, 0.3),
      new THREE.Vector2(0.282, 0.4),
      new THREE.Vector2(0.288, 0.47),
      new THREE.Vector2(0.262, 0.545),
      new THREE.Vector2(0.2, 0.615),
      new THREE.Vector2(0.115, 0.665),
      new THREE.Vector2(0.042, 0.694),
      new THREE.Vector2(0.0, 0.7),
    ]
    return new THREE.LatheGeometry(pts, latheSegs)
  }, [latheSegs])
  useEffect(() => () => geo.dispose(), [geo])
  const crack = useMemo(() => {
    const points = [[0.08, 0.62, 0.193], [0.025, 0.55, 0.26], [0.06, 0.482, 0.284], [-0.015, 0.434, 0.292], [-0.039, 0.375, 0.272], [-0.091, 0.31, 0.228]]
      .map(([x, y, z]) => new THREE.Vector3(x, y, z))
    const path = new THREE.CurvePath<THREE.Vector3>()
    for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(points[i - 1], points[i]))
    return new THREE.TubeGeometry(path, 24, 0.0025, 5, false)
  }, [])

  useFrame((_, rawDt) => {
    const cutaway = mode === 'cutaway'
    mat.clippingPlanes = cutaway ? clipPlanes : null
    mat.clipShadows = cutaway
    mat.side = cutaway ? THREE.DoubleSide : THREE.FrontSide
    // burnout leaves a faint soot haze on the glass
    const st = useExplorer.getState()
    soot.current = damp(soot.current, st.broken && !st.buildActive && st.tourStep < 0 ? 1 : 0, 0.9, Math.min(rawDt, 0.1))
    mat.color.lerpColors(baseColor, liveSim.oxidized ? airHaze : smokeColor, soot.current * 0.6)
    mat.roughness = baseRoughness + (liveSim.oxidized ? soot.current * 0.37 : 0)
  })

  return <>
    <mesh geometry={geo} material={mat} />
    {quality >= 1 && (
      <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <torusGeometry args={[0.088, 0.005, quality === 2 ? 10 : 6, quality === 2 ? 32 : 20]} />
      </mesh>
    )}
    {cracked && <mesh geometry={crack}><meshStandardMaterial color="#f4e3cd" emissive="#8c7356" emissiveIntensity={0.25} /></mesh>}
  </>
}

/** Small pump tip fused at the top. */
function GlassTip() {
  const mat = useGlassMaterial()
  const exhausting = useExplorer((s) => s.buildActive
    ? s.buildStep === 6
    : s.view === 'lab' && !s.sealed)
  return (
    <group>
      <mesh position={[0, exhausting ? 0.739 : 0.708, 0]} material={mat}>
        <cylinderGeometry args={[0.011, 0.016, exhausting ? 0.071 : 0.02, 12, 1, exhausting]} />
      </mesh>
      {!exhausting && <mesh position={[0, 0.722, 0]} material={mat}>
        <sphereGeometry args={[0.011, 12, 10]} />
      </mesh>}
    </group>
  )
}

/** Glass stem blown around the lead wires, with flare foot. */
function GlassStem() {
  const mat = useGlassMaterial('#f0f5f2')
  return (
    <group>
      <mesh position={[0, 0.03, 0]} material={mat}>
        <cylinderGeometry args={[0.028, 0.052, 0.06, 16]} />
      </mesh>
      <mesh position={[0, 0.155, 0]} material={mat}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 12]} />
      </mesh>
      <mesh position={[0, 0.268, 0]} material={mat}>
        <sphereGeometry args={[0.024, 12, 10]} />
      </mesh>
    </group>
  )
}

function BenchFilament() {
  const materialId = useExplorer((s) => s.filamentMaterial)
  const tour = useExplorer((s) => s.tourStep)
  const buildActive = useExplorer((s) => s.buildActive)
  const def = filamentDef(buildActive || tour === 3 ? 'bristol-board' : tour === 1 ? 'carbon-thread' : materialId)
  const shape = ({ 'bristol-board': 'ribbon', 'carbon-thread': 'thread', 'carbon-bamboo': 'bamboo', platinum: 'platinum', tungsten: 'tungsten' } as const)[def.id]
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#241c16',
        roughness: 0.7,
        metalness: 0.1,
        emissive: new THREE.Color('#000000'),
        toneMapped: false,
      }),
    [],
  )

  // Swap the look when a different filament is fitted (also on mount).
  useEffect(() => {
    mat.color.set(def.body.color)
    mat.metalness = def.body.metalness
    mat.roughness = def.body.roughness
  }, [mat, def])

  const pieces = useMemo(() => [makeFilamentGeometry(shape), makeFilamentGeometry(shape, 0.07, 0, 0.43), makeFilamentGeometry(shape, 0.07, 0.56, 1)], [shape])
  const [intact, brokenR, brokenL] = pieces
  useEffect(() => () => pieces.forEach((piece) => piece.dispose()), [pieces])

  const groupRef = useRef<THREE.Group>(null!)
  const intactRef = useRef<THREE.Mesh>(null!)
  const rRef = useRef<THREE.Mesh>(null!)
  const lRef = useRef<THREE.Mesh>(null!)
  const isBroken = useRef(false)
  const wasBroken = useRef(useExplorer.getState().broken)
  const breakAt = useRef(0)
  const white = useMemo(() => new THREE.Color(1, 1, 1), [])

  useFrame(({ clock }) => {
    const st = useExplorer.getState()
    const broken = st.broken && !st.buildActive && st.tourStep < 0
    if (broken && !wasBroken.current) breakAt.current = clock.elapsedTime
    wasBroken.current = broken
    isBroken.current = broken
    const heat = st.tourStep >= 0 ? (st.tourStep === 3 ? 1 : 0) : isBroken.current ? 0 : st.buildActive ? liveBuild.heat : liveSim.heat
    const [r, g, b] = glowColorAt(heat)
    mat.emissive.setRGB(r, g, b)

    // Overload distress: as thermal stress climbs toward failure the hot
    // carbon softens — it droops, wavers and flickers harder. A physical
    // warning the visitor can read seconds before the burnout.
    const stress = isBroken.current || st.tourStep >= 0 ? 0 : liveSim.stress
    const distress = MathUtils.clamp(
      Math.max((stress - 0.18) / 0.82, (heat - 1.0) / 0.4),
      0,
      1,
    )

    // White-hot gasp at the snap instant: for ~0.35 s after the break the
    // two stub ends flare bright before cooling to dead carbon.
    const sinceBreak = isBroken.current ? clock.elapsedTime - breakAt.current : Infinity
    const flashK = isBroken.current && !liveSim.oxidized && !motionPref.reduced && sinceBreak < 0.35 ? 1 - sinceBreak / 0.35 : 0
    if (flashK > 0) {
      mat.emissive.lerp(white, flashK * 0.85)
      mat.emissiveIntensity = flashK * 5.5
    } else {
      // candle-like flicker only once the filament is genuinely hot —
      // and increasingly frantic as the filament approaches failure
      // (reduced-motion visitors get a steady, calm light)
      const flicker =
        heat > 0.5 && !motionPref.reduced
          ? 1 +
            Math.sin(clock.elapsedTime * (13 + distress * 9)) * (0.05 + distress * 0.09) +
            Math.sin(clock.elapsedTime * 7.3) * (0.04 + distress * 0.05)
          : 1
      const glowB = st.buildActive || st.tourStep >= 0 ? brightnessAt(heat) : liveSim.brightness
      mat.emissiveIntensity = heat <= 0.03 ? 0 : (0.25 + glowB * 3.4) * flicker
    }

    if (intactRef.current) {
      intactRef.current.visible = !isBroken.current
      // Distress deformation of the still-intact filament (direct from
      // live sim values — stress/heat decay smoothly on their own)
      const t = clock.elapsedTime
      intactRef.current.position.y = -0.007 * distress
      intactRef.current.rotation.z = distress * (motionPref.reduced ? 0.05 : 0.05 + Math.sin(t * 9.7) * 0.05)
      intactRef.current.scale.y = 1 - distress * 0.12
    }
    if (rRef.current) {
      rRef.current.visible = isBroken.current
    }
    if (lRef.current) {
      lRef.current.visible = isBroken.current
    }

    // Snap physics: the severed halves sag outward-down with an elastic
    // settle (ease-out-back), like a snapped carbon thread losing tension.
    if (isBroken.current && sinceBreak < 2.5) {
      const s = motionPref.reduced ? 1 : Math.min(1, sinceBreak / 0.9)
      const back = 1.35
      const sag = 1 + (back + 1) * Math.pow(s - 1, 3) + back * Math.pow(s - 1, 2) // easeOutBack
      const wobble = motionPref.reduced ? 0 : Math.sin(sinceBreak * 17) * Math.exp(-sinceBreak * 3.2) * 0.05
      if (rRef.current) rRef.current.rotation.z = -0.46 * sag + wobble
      if (lRef.current) lRef.current.rotation.z = 0.46 * sag - wobble
    }
    if (groupRef.current) {
      const fl = heat > 0.85 && !motionPref.reduced ? 1 + Math.sin(performance.now() * 0.02) * 0.24 * (heat - 0.85) : 1
      groupRef.current.scale.setScalar(fl)
    }
  })

  return (
    <group ref={groupRef} position={[0, 0.335, 0]}>
      <mesh
        ref={intactRef}
        geometry={intact}
        material={mat}
      />
      <mesh
        ref={rRef}
        geometry={brokenR}
        material={mat}
        visible={false}
      />
      <mesh
        ref={lRef}
        geometry={brokenL}
        material={mat}
        visible={false}
      />
    </group>
  )
}

/** Additive bloom at the filament + soft halo hugging the envelope.
 *  Sprite colors follow the same temperature ramp as the filament so a
 *  warming lamp glows dull red first and only reaches warm white when hot. */
function FilamentBloom() {
  // Layered by tier: core on all devices, outer halo on medium+, the
  // wide room halo on high only (each visible=false sprite costs no
  // draw call, so this adapts live without mount churn).
  const mid = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const coreTex = useMemo(() => makeRadialGlowTexture('rgba(255,235,190,1)', 'rgba(255,170,80,0.4)', 'rgba(255,120,40,0)'), [])
  const haloTex = useMemo(() => makeRadialGlowTexture('rgba(255,200,130,0.55)', 'rgba(255,160,70,0.18)', 'rgba(255,140,50,0)'), [])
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
    const b = st.buildActive ? brightnessAt(liveBuild.heat) : st.broken ? 0 : liveSim.brightness
    const t = clock.elapsedTime
    const fl = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 12.7) * 0.06 + Math.sin(t * 5.3) * 0.05
    // Temperature-driven tint — matches the filament's own emissive color.
    const heat = st.buildActive ? liveBuild.heat : st.broken ? 0 : liveSim.heat
    const [r, g, bch] = glowColorAt(heat)
    coreMat.color.setRGB(r, g, bch)
    outerMat.color.setRGB(r, g, bch)
    haloMat.color.setRGB(r, g, bch)
    coreMat.opacity = b * 0.85 * fl
    outerMat.opacity = b * 0.4 * fl
    haloMat.opacity = b * 0.16 * fl
    if (core.current) core.current.scale.setScalar(0.1 + b * 0.16)
    if (outer.current) outer.current.scale.setScalar(0.3 + b * 0.34)
    if (halo.current) halo.current.scale.setScalar(1.1 + b * 0.5)
  })

  return (
    <group>
      <sprite ref={core} position={[0, 0.37, 0]} material={coreMat} />
      {/* Tiered halo stack (visibility only — no mount churn, stable
          refs, zero per-frame cost when hidden). */}
      <sprite ref={outer} position={[0, 0.37, 0]} material={outerMat} visible={mid} />
      <sprite ref={halo} position={[0, 0.42, 0]} material={haloMat} visible={high} />
    </group>
  )
}

/** One-shot spark burst when the filament burns through — 3D ember shards
 *  with gravity & envelope wall bounce on Medium/High — then rising smoke. */
function BurnoutFX() {
  const quality = useQualityRank()
  const count = quality === 2 ? 32 : quality === 1 ? 18 : 12
  const sparkMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#ffca6e',
        size: 0.02,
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
  const emberHot = useMemo(() => new THREE.Color('#fff4d2'), [])
  const emberCool = useMemo(() => new THREE.Color('#ff6a1f'), [])
  const bodies = useMemo<BallisticBody[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const a = (i * 2.399963) % (Math.PI * 2)
      const spd = 0.22 + ((i * 17) % count) / count * 0.45
      return {
        x: 0,
        y: 0.36,
        z: 0,
        vx: Math.cos(a) * spd,
        vy: 0.28 + ((i * 13) % count) / count * 0.62,
        vz: Math.sin(a) * spd,
        bounces: 0,
      }
    })
  }, [count])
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
        color: '#787168',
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
  const wasBroken = useRef(useExplorer.getState().broken)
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
      const spd = 0.22 + ((i * 17) % count) / count * 0.45
      const b = bodies[i]
      b.x = (Math.cos(a) * 0.015)
      b.y = 0.365
      b.z = (Math.sin(a) * 0.015)
      b.vx = Math.cos(a) * spd
      b.vy = 0.28 + ((i * 13) % count) / count * 0.62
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

    const maxBurst = quality === 2 ? 1.15 : 0.9
    const burst = !liveSim.oxidized && !motionPref.reduced && sinceBreak.current < maxBurst
    if (quality === 0) {
      if (sparks.current) sparks.current.visible = burst
      if (instSparks.current) instSparks.current.visible = false
      if (burst) {
        const k = sinceBreak.current / maxBurst
        sparkMat.opacity = (1 - k) * 0.95
        const pos = sparkGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < count; i++) {
          const b = bodies[i]
          pos.setXYZ(i, b.vx * k * 0.9, b.vy * k * 0.9 - 1.8 * k * k * 0.3 + 0.35, b.vz * k * 0.9)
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
            gravity: 2.6,
            drag: 1.5,
            floorY: 0.14,
            wallRadius: 0.22,
            wallCenterY: 0.4,
            restitution: 0.42,
            maxBounces: quality === 2 ? 3 : 1,
          })
          const s = (quality === 2 ? 0.0052 : 0.0044) * (1 - k * 0.65)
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

    // smoke: rises for ~5 s, then the soot has settled
    const smoky = st.broken && !st.buildActive && sinceBreak.current < 5
    smoke.current.visible = smoky
    if (smoky) {
      smokeMat.color.set(liveSim.oxidized ? '#d9ddc9' : '#6a655c')
      const t = clock.elapsedTime
      const k = Math.min(1, sinceBreak.current / 5)
      smokeMat.opacity = 0.28 * (1 - k)
      smoke.current.position.set(Math.sin(t * 1.7) * 0.015, 0.34 + k * 0.3, Math.cos(t * 1.3) * 0.012)
      smoke.current.scale.setScalar(0.1 + k * 0.16)
    }
    const smoky2 = quality === 2 && st.broken && !st.buildActive && sinceBreak.current > 0.45 && sinceBreak.current < 5.4
    if (smoke2.current) {
      smoke2.current.visible = smoky2
      if (smoky2) {
        smokeMat2.color.set(liveSim.oxidized ? '#e2e5d4' : '#787168')
        const t = clock.elapsedTime
        const k = Math.min(1, (sinceBreak.current - 0.45) / 4.95)
        smokeMat2.opacity = 0.22 * (1 - k)
        smoke2.current.position.set(-0.02 + Math.cos(t * 1.4) * 0.016, 0.37 + k * 0.28, Math.sin(t * 1.2) * 0.014)
        smoke2.current.scale.setScalar(0.08 + k * 0.14)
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

/** Platinum clamps gripping the filament ends. */
function PlatinumClamps() {
  const quality = useQualityRank()
  const mat = useMetalMaterial('#d9dade', 0.9, 0.28)
  const collar = useMetalMaterial('#b8bac0', 0.92, 0.22)
  return (
    <group>
      {[-0.066, 0.066].map((x) => (
        <group key={x} position={[x, 0.335, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mat}>
            <cylinderGeometry args={[0.0095, 0.0095, 0.03, quality === 2 ? 16 : 10]} />
          </mesh>
          {quality >= 1 && (
            <mesh position={[Math.sign(x) * 0.011, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={collar}>
              <cylinderGeometry args={[0.0112, 0.0112, 0.007, quality === 2 ? 16 : 10]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

/** Platinum lead wires: up through the stem, out to the clamps. */
function PlatinumWires() {
  const mat = useMetalMaterial('#cfd2d8', 0.9, 0.3)
  return (
    <group>
      <mesh position={[-0.008, 0.145, 0]} material={mat}>
        <cylinderGeometry args={[0.0038, 0.0038, 0.28, 8]} />
      </mesh>
      <mesh position={[0.008, 0.145, 0]} material={mat}>
        <cylinderGeometry args={[0.0038, 0.0038, 0.28, 8]} />
      </mesh>
      <WireBetween a={[-0.008, 0.27, 0]} b={[-0.062, 0.335, 0]} radius={0.0038} material={mat} />
      <WireBetween a={[0.008, 0.27, 0]} b={[0.062, 0.335, 0]} radius={0.0038} material={mat} />
    </group>
  )
}

/** Copper leads leaving the neck into the holder terminals. */
function CopperWires() {
  const mat = useMetalMaterial('#b87333', 0.85, 0.35)
  return (
    <group>
      <WireBetween a={[-0.018, 0, 0]} b={[-0.075, -0.125, 0.02]} radius={0.006} material={mat} />
      <WireBetween a={[0.018, 0, 0]} b={[0.075, -0.125, 0.02]} radius={0.006} material={mat} />
    </group>
  )
}

/** One flat contact plate wrapped around the neck. */
function ContactPlate({ side, wire }: { side: 'a' | 'b'; wire: boolean }) {
  const mat = useMetalMaterial('#b08d57', 0.8, 0.42)
  const screw = useMetalMaterial('#8a6a3a', 0.85, 0.3)
  const thetaStart = side === 'a' ? Math.PI * 0.35 : Math.PI * 1.35
  const y = side === 'a' ? 0.042 : 0.086
  const tabX = side === 'a' ? -0.075 : 0.075
  const tabZ = side === 'a' ? 0.072 : -0.072
  if (wire) return <WireBetween a={[tabX * 0.27, 0.08, 0]} b={[tabX, -0.072, tabZ]} radius={0.006} material={mat} />
  return (
    <group>
      <mesh position={[0, y, 0]} rotation={[0, thetaStart, 0]} material={mat}>
        <cylinderGeometry args={[0.106, 0.106, 0.034, 24, 1, true, 0, Math.PI * 0.62]} />
      </mesh>
      <mesh position={[tabX, y - 0.012, tabZ]} material={mat}>
        <boxGeometry args={[0.03, 0.012, 0.02]} />
      </mesh>
      {/* rivets on the band seam */}
      {[0.55, 1.05].map((k, i) => {
        const a = thetaStart + Math.PI * 0.62 * k
        return (
          <mesh key={i} position={[Math.sin(a) * 0.108, y, Math.cos(a) * 0.108]} material={screw}>
            <sphereGeometry args={[0.0045, 8, 6]} />
          </mesh>
        )
      })}
    </group>
  )
}

/** Wooden base + brass collar the neck rests in. */
function HolderInterface() {
  const wood = useMetalMaterial('#6f4a2a', 0.05, 0.85)
  const woodDark = useMetalMaterial('#5a3a20', 0.05, 0.9)
  const brass = useMetalMaterial('#b08d57', 0.85, 0.35)
  return (
    <group>
      <mesh position={[0, -0.115, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.2, 0.215, 0.05, 28]} />
      </mesh>
      <mesh position={[0, -0.062, 0]} material={woodDark} castShadow>
        <cylinderGeometry args={[0.15, 0.19, 0.055, 28]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.115, 0.115, 0.05, 28]} />
      </mesh>
      <mesh position={[0.122, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}>
        <cylinderGeometry args={[0.013, 0.013, 0.026, 10]} />
      </mesh>
      <mesh position={[-0.122, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}>
        <cylinderGeometry args={[0.013, 0.013, 0.026, 10]} />
      </mesh>
      <mesh position={[-0.075, -0.13, 0.02]} material={brass}>
        <cylinderGeometry args={[0.012, 0.012, 0.03, 10]} />
      </mesh>
      <mesh position={[0.075, -0.13, 0.02]} material={brass}>
        <cylinderGeometry args={[0.012, 0.012, 0.03, 10]} />
      </mesh>
    </group>
  )
}

export function ScrewBaseGhost() {
  const screw = useMemo(() => new THREE.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => {
    const t = i / 80
    const angle = t * Math.PI * 10
    return new THREE.Vector3(Math.cos(angle) * 0.1, t * 0.21, Math.sin(angle) * 0.1)
  })), [])
  return <group name="c. 1881 screw base comparison" position={[0.53, 1.03, 0.05]}>
    <mesh position-y={0.105}><cylinderGeometry args={[0.096, 0.091, 0.22, 22]} />
      <meshStandardMaterial color="#c49e69" transparent opacity={0.45} depthWrite={false} />
    </mesh>
    <mesh><tubeGeometry args={[screw, 80, 0.008, 6]} />
      <meshStandardMaterial color="#e2be7d" emissive="#a47b4a" emissiveIntensity={0.35} transparent opacity={0.76} depthWrite={false} />
    </mesh>
    <mesh position-y={-0.016}><cylinderGeometry args={[0.048, 0.058, 0.026, 16]} /><meshStandardMaterial color="#3f3529" /></mesh>
    <mesh position-y={-0.035}><cylinderGeometry args={[0.027, 0.034, 0.018, 12]} /><meshStandardMaterial color="#ba924d" /></mesh>
    <Html center position={[0, 0.29, 0]} zIndexRange={[29, 8]} style={{ pointerEvents: 'none' }}>
      <span className="whitespace-nowrap rounded bg-[#fffaf0]/90 px-1.5 py-0.5 text-[10px] font-semibold text-[#503821]">c. 1881 · Screw base</span>
    </Html>
  </group>
}

/** Illustrative air tracers move through the glass tip and fade as the vacuum forms.
 *  Low: 10 static points | Medium: 24 3D octahedra | High: 42 3D diatomic molecules with convection + stir physics. */
function VacuumMotes() {
  const quality = useQualityRank()
  const count = quality === 0 ? 10 : quality === 1 ? 24 : 42
  const ref = useRef<THREE.Points>(null!)
  const instRef = useRef<THREE.InstancedMesh>(null!)
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#8a8378',
        size: 0.009,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    [],
  )
  const instMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#b9b2a4',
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
  const base = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const angle = i * 2.399963
      const radius = Math.sqrt(((i * 17) % count + 0.5) / count) * 0.19
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = 0.16 + (((i * 11) % count) / Math.max(1, count - 1)) * 0.4
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.9
    }
    return positions
  }, [count])
  const bodies = useMemo<GasBody[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: base[i * 3],
        y: base[i * 3 + 1],
        z: base[i * 3 + 2],
        vx: 0,
        vy: 0,
        vz: 0,
      })),
    [base, count],
  )
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3))
    return g
  }, [base])

  const level = useRef(0)
  const flowTime = useRef(useExplorer.getState().vacuumLevel * 9)
  useEffect(() => () => {
    geo.dispose()
    mat.dispose()
    instMat.dispose()
  }, [geo, mat, instMat])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.06)
    const st = useExplorer.getState()
    const pumping = st.view === 'lab' && !st.sealed && (st.buildActive ? st.buildStep === 6 : st.vacuumRunning)
    if (quality === 0) flowTime.current = st.vacuumLevel * 9
    else if (pumping && !motionPref.reduced) flowTime.current += dt
    if (!st.buildActive && !st.vacuumRunning && st.vacuumLevel < 0.01) flowTime.current = 0
    const target = st.buildActive ? (st.buildStep >= 6 ? 1 : 0) : st.vacuumLevel
    level.current = motionPref.reduced ? target : damp(level.current, target, 0.8, dt)
    const opacity = 0.5 * (1 - level.current)
    mat.opacity = opacity
    instMat.opacity = opacity * 1.08

    if (quality === 0) {
      if (ref.current) ref.current.visible = opacity > 0.01
      if (instRef.current) instRef.current.visible = false
      return
    }
    if (ref.current) ref.current.visible = false
    if (!instRef.current) return
    instRef.current.visible = opacity > 0.01
    if (!instRef.current.visible) return

    const t = clock.elapsedTime
    const heat = st.buildActive ? liveBuild.heat : st.broken ? 0 : liveSim.heat
    const sinceStir = performance.now() * 0.001 - liveAirStir.at
    const stir = sinceStir >= 0 && sinceStir < 1.3 ? (1 - sinceStir / 1.3) * liveAirStir.strength : 0
    const moteScale = quality === 2 ? 0.0038 : 0.0044

    for (let i = 0; i < count; i++) {
      const b = bodies[i]
      if (!motionPref.reduced) {
        if (pumping || level.current > 0.05) {
          // Evacuation suction toward exhaust tip
          const progress = MathUtils.clamp((flowTime.current - i * 0.18) / 1.3, 0, 1)
          const eased = progress * progress * (3 - 2 * progress)
          const offset = i * 3
          const phase = progress * Math.PI * 2 + i * 2.4
          const orbit = quality === 2 ? 0.006 * eased : 0
          b.x = base[offset] * (1 - eased) + Math.sin(phase) * orbit
          b.y = base[offset + 1] + (0.76 - base[offset + 1]) * eased
          b.z = base[offset + 2] * (1 - eased) + Math.cos(phase) * orbit
        } else if (quality === 2) {
          // Convection + interactive stir inside unsealed bulb
          stepConvectionBody(b, dt, t, i / count, {
            heat: 0.15 + heat * 0.85,
            minY: 0.16,
            maxY: 0.58,
            maxRadius: 0.21,
            buoyancy: 0.35,
            drag: 3.4,
            swirl: 0.28,
            pointerX: liveAirStir.x,
            pointerY: liveAirStir.y,
            pointerZ: liveAirStir.z,
            pointerStrength: stir * 3.5,
          })
        }
      }
      dummy.position.set(b.x, b.y, b.z)
      dummy.rotation.set(t * 0.8 + i, t * 1.1 + i * 0.7, i * 0.5)
      dummy.scale.setScalar(moteScale)
      dummy.updateMatrix()
      instRef.current.setMatrixAt(i, dummy.matrix)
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

/** Glow light that lives inside the envelope (world-space). Tracks the
 *  lamp root, so the glow still lights the filament in exploded mode. */
export function LampGlowLight() {
  const ref = useRef<THREE.PointLight>(null!)
  const color = useMemo(() => new THREE.Color('#ffb45e'), [])
  // Damped night gain — at night (toggle or the 31 Dec demonstration)
  // the lamp IS the room's light source, so its glow doubles.
  const nightGain = useRef(2.6)
  useFrame(({ clock }, rawDt) => {
    const st = useExplorer.getState()
    const heat = st.buildActive ? liveBuild.heat : liveSim.heat
    const [r, g, b] = glowColorAt(heat)
    color.setRGB(r, g, b)
    ref.current.color.copy(color)
    const t = clock.elapsedTime
    // candle-like flutter keeps the room feeling gaslit and alive
    const flutter = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 11.3) * 0.05 + Math.sin(t * 4.7) * 0.04
    nightGain.current = damp(
      nightGain.current,
      st.demonstration || st.nightMode ? 5.2 : 2.6,
      2.2,
      Math.min(rawDt, 0.1),
    )
    ref.current.intensity =
      (st.buildActive ? brightnessAt(heat) : liveSim.brightness) * flutter * nightGain.current
    // ride the lamp root — exploded mode lifts the lamp 0.78 and the
    // glow used to stay behind at the bench
    ref.current.position.y = lampPose.y + 0.38
  })
  return <pointLight ref={ref} position={[0, LAMP_BASE_Y + 0.38, 0]} distance={4.5} decay={2} intensity={0} />
}

// ── Root ─────────────────────────────────────────────────────

export default function EdisonLamp({ benchZ = 0, pins = false }: { benchZ?: number; pins?: boolean }) {
  const october = useExplorer((s) => s.tourStep === 1 || (!s.buildActive && s.tourStep !== 3 && s.menloSpecimen === 'october'))
  const quality = useQualityRank()
  const root = useRef<THREE.Group>(null!)
  const mode = useExplorer((s) => s.tourStep >= 0 ? 'assembly' : s.mode)
  const tapSpring = useRef({ angle: 0, vel: 0 })

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const lift = mode === 'exploded' ? EXPLODED_LIFT : 0
    lampPose.y = damp(lampPose.y, LAMP_BASE_Y + lift, 4, dt)
    root.current.position.y = lampPose.y
    if (!motionPref.reduced && quality > 0 && (Math.abs(tapSpring.current.angle) > 1e-4 || Math.abs(tapSpring.current.vel) > 1e-4)) {
      const sp = tapSpring.current
      sp.vel += (-95 * sp.angle - 11 * sp.vel) * dt
      sp.angle += sp.vel * dt
      root.current.rotation.z = sp.angle
    } else {
      root.current.rotation.z = 0
    }
  })

  return (
    <group
      ref={root}
      position={[0, LAMP_BASE_Y, 0]}
      onPointerDown={() => {
        if (quality > 0 && !motionPref.reduced) {
          tapSpring.current.vel = 0.24
          triggerAirStir(0, 0.38, 0, 1.15)
        }
      }}
    >
      <LampPart id="holder-interface" pins={pins}>
        <HolderInterface />
      </LampPart>
      <LampPart id="copper-wires">
        <CopperWires />
      </LampPart>
      <LampPart id="contact-plate-a">
        <ContactPlate side="a" wire={october} />
      </LampPart>
      <LampPart id="contact-plate-b" pins={pins}>
        <ContactPlate side="b" wire={october} />
      </LampPart>
      <LampPart id="platinum-wires">
        <PlatinumWires />
      </LampPart>
      <LampPart id="glass-stem">
        <GlassStem />
      </LampPart>
      <LampPart id="carbon-filament" pins={pins}>
        <BenchFilament />
      </LampPart>
      <LampPart id="platinum-clamps" pins={pins}>
        <PlatinumClamps />
      </LampPart>
      <LampPart id="glass-envelope">
        <GlassEnvelope benchZ={benchZ} />
      </LampPart>
      <LampPart id="glass-tip" pins={pins}>
        <GlassTip />
      </LampPart>
      <FilamentBloom />
      <BurnoutFX />
      <VacuumMotes />
    </group>
  )
}
