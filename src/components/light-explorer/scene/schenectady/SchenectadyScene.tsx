'use client'

/**
 * SchenectadyScene — the 1913 GE Schenectady Works dressing for the
 * Langmuir campus (LANGMUIR-1913-RESEARCH.md §9 Phases B & C, Path 2).
 *
 *   SchenectadyFacade   multi-story red-brick facade: brick pilaster bays,
 *                       paired multi-pane windows per floor, stone belt
 *                       courses and cornice, flat parapet — the Building 5
 *                       archetype photo-proportioned from NRHP #75001227.
 *                       Upper floors are one textured plane (cheap); the
 *                       ground floor the visitor walks up to is 3D.
 *   SchenectadyYard     plant railway spur, the “High Fence”, the hipped-
 *                       roof brick gatehouse, brick courtyard paving and the
 *                       two 1913 Mazda C demonstration standards
 *                       (750 W / 1,000 W nitrogen, spherical long-neck).
 *   ArchiveBoard         the 1900–1950 Archive Corner exhibit wall — four
 *                       plaque cards; clicking opens the records.
 *
 * Every dimension is a scene proportion (see schenectady-layout.ts) —
 * nothing here is a surveyed measurement, and nothing dated after the
 * 1913–1914 snapshot is modeled outdoors.
 */

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { Block } from '../WorkshopAvatar'
import { FactorySign } from '../edison/FactoryProps'
import { useJarGlass, useMetal, useWood } from '../tungsten/workshop/shared'
import { makeRadialGlowTexture } from '@/lib/scene-textures'
import { motionPref } from '@/lib/motion-preference'
import { ARCHIVE_CORNER } from '@/data/schenectady-site'
import type { Building } from '../edison/campus-layout'
import { CopperScrubber, LiquidAirTrap, MazdaComparisonRack, McLeodGauge } from './Apparatus'
import {
  APPARATUS_BENCH,
  ARCHIVE_WALL,
  BASEMENT,
  COURTYARD,
  FACADES,
  GATEHOUSE,
  MAZDA_C_STANDARDS,
  MAZDA_RACK,
  PERIMETER_FENCE,
  RAIL_SPUR,
  STONE,
  facadeHeight,
  type FacadeArchetype,
} from './schenectady-layout'

const { damp } = MathUtils

// ── Canvas helpers ──────────────────────────────────────────

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Clean running-bond red brick (no furnace soot) — tiles with RepeatWrapping. */
function brickCanvas(seed: number, w = 512, h = 256) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  const rnd = mulberry(seed)
  x.fillStyle = '#b9a892'
  x.fillRect(0, 0, w, h)
  const rows = 8
  const bh = h / rows
  const bw = 62
  const gap = 3
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : -bw / 2
    for (let cx = offset; cx < w; cx += bw + gap) {
      const tone = 0.78 + rnd() * 0.42
      x.fillStyle = `rgb(${Math.floor(152 * tone)},${Math.floor(84 * tone)},${Math.floor(62 * tone)})`
      x.fillRect(cx + gap / 2, r * bh + gap / 2, bw, bh - gap)
      x.fillStyle = `rgba(50,26,14,${0.05 + rnd() * 0.1})`
      x.fillRect(cx + gap / 2 + rnd() * bw * 0.8, r * bh + gap / 2, 3, 2)
    }
  }
  return c
}

export function brickTexture(seed: number, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(brickCanvas(seed))
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  return t
}

/** Plaque card for the Archive Corner: era band, title, footer. */
export function plaqueTexture(era: string, title: string, foot: string) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 384
  const x = c.getContext('2d')!
  x.fillStyle = '#f1e6cc'
  x.fillRect(0, 0, 256, 384)
  x.strokeStyle = '#b08d57'
  x.lineWidth = 6
  x.strokeRect(8, 8, 240, 368)
  x.fillStyle = '#8a5a20'
  x.font = 'bold 19px Georgia, serif'
  x.textAlign = 'center'
  wrap(x, era.toUpperCase(), 128, 52, 222, 24)
  x.fillStyle = '#3b3226'
  x.font = 'bold 27px Georgia, serif'
  wrap(x, title, 128, 112, 214, 32)
  x.fillStyle = '#6a5a42'
  x.fillRect(40, 232, 176, 2)
  x.font = 'italic 18px Georgia, serif'
  x.fillStyle = '#7a5a20'
  wrap(x, foot, 128, 330, 214, 22)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function wrap(x: CanvasRenderingContext2D, text: string, cx: number, y: number, width: number, line: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? current + ' ' + word : word
    if (x.measureText(next).width > width && current) {
      lines.push(current)
      current = word
    } else current = next
  }
  if (current) lines.push(current)
  lines.forEach((l, i) => x.fillText(l, cx, y + i * line))
}

/** Darker/lighter shade of a hex color for pilasters and trims. */
function shade(hex: string, k: number) {
  return '#' + new THREE.Color(hex).multiplyScalar(k).getHexString()
}

// ── Facade texture: upper floors ──────────────────────────────

const WINDOW_PAIRS = [-5.3, -3.3, -1.3, 1.3, 3.3, 5.3]
const UPPER_PILASTERS = [-4.3, -2.3, 2.3, 4.3]
/** Ground floor: the entrance bay (door + nameplate, |x| < 2.1) flanked by two windows a side. */
const GROUND_WINDOWS = [
  { x: -5.3, w: 1.2 }, { x: -3.3, w: 1.2 }, { x: 3.3, w: 1.2 }, { x: 5.3, w: 1.2 },
]
const GROUND_PILASTERS = [-4.3, -2.3, 2.3, 4.3]

function facadeTextures(id: Building, arch: FacadeArchetype) {
  const widthM = 12.3
  const W = 1024
  const pxm = W / widthM
  const y0 = arch.storyHeight
  const heightM = facadeHeight(id) - y0
  const H = Math.max(64, Math.round(heightM * pxm))
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')!
  const e = document.createElement('canvas')
  e.width = W
  e.height = H
  const ex = e.getContext('2d')!
  ex.fillStyle = '#000'
  ex.fillRect(0, 0, W, H)

  // brick body — tile the clean brick canvas across the whole upper block
  const brick = brickCanvas(1913)
  for (let bx = 0; bx < W; bx += brick.width) {
    for (let by = 0; by < H; by += brick.height) x.drawImage(brick, bx, by)
  }
  /** World (meters) → canvas: a rect centered at xm whose TOP edge is yTop (world y), hm tall. */
  const rect = (xm: number, yTop: number, wm: number, hm: number, fill: string) => {
    x.fillStyle = fill
    x.fillRect((xm - wm / 2 + widthM / 2) * pxm, H - (yTop - y0) * pxm, wm * pxm, Math.max(1, hm * pxm))
  }
  const top = facadeHeight(id)

  // pilasters between the bays — slightly lighter brick with a shadow edge
  for (const px of UPPER_PILASTERS) {
    rect(px, top, 0.34, heightM, 'rgba(255,230,205,0.12)')
    rect(px - 0.19, top, 0.04, heightM, 'rgba(40,20,10,0.28)')
    rect(px + 0.19, top, 0.04, heightM, 'rgba(40,20,10,0.16)')
  }

  // per story: stone belt course at the floor line + paired windows per bay
  for (let s = 1; s < arch.stories; s++) {
    const base = s * arch.storyHeight
    rect(0, base + 0.11, widthM, 0.11, STONE.band)
    rect(0, base, widthM, 0.05, 'rgba(30,18,10,0.25)')
    const wcy = base + arch.storyHeight * 0.52
    const wh = 1.5
    const ww = 0.68
    for (const pair of WINDOW_PAIRS) {
      for (const dx of [-0.42, 0.42]) {
        const wx = pair + dx
        rect(wx, wcy + wh / 2 + 0.1, ww + 0.26, 0.1, STONE.band) // lintel
        rect(wx, wcy + wh / 2, ww + 0.1, wh, '#3f2f24') // frame
        rect(wx, wcy + wh / 2 - 0.05, ww, wh - 0.1, '#d9c08f') // pane
        rect(wx, wcy + wh / 2 - 0.05, 0.035, wh - 0.1, '#5a4732') // center mullion
        for (const t of [0.25, 0.5, 0.75]) rect(wx, wcy + wh / 2 - 0.05 - (wh - 0.1) * t + 0.015, ww, 0.03, '#5a4732') // muntins
        rect(wx, wcy - wh / 2, ww + 0.3, 0.08, STONE.sill) // sill
        ex.fillStyle = '#ffd9a0'
        ex.fillRect((wx - ww / 2 + widthM / 2) * pxm, H - (wcy + wh / 2 - 0.05 - y0) * pxm, ww * pxm, (wh - 0.1) * pxm)
      }
    }
  }

  // cornice: two stone bands under the parapet
  rect(0, top, widthM, 0.22, STONE.band)
  rect(0, top - 0.22, widthM, 0.08, 'rgba(30,18,10,0.35)')
  rect(0, top - 0.42, widthM, 0.12, STONE.trim)

  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const emissive = new THREE.CanvasTexture(e)
  emissive.colorSpace = THREE.SRGBColorSpace
  return { map, emissive, heightM, y0 }
}

/** Ground-floor window of the Schenectady facade — a tall multi-pane industrial sash. */
function GroundWindow({ x, w }: { x: number; w: number }) {
  const y = 1.78
  return (
    <group position={[x, y, 6.1]}>
      <Block at={[0, 0.95, 0]} size={[w + 0.2, 0.14, 0.16]} color={STONE.band} />
      <Block at={[0, 0, 0]} size={[w, 1.78, 0.12]} color="#4a382b" />
      <Block at={[0, 0, 0.075]} size={[w - 0.18, 1.6, 0.04]} color="#d9c08f" glow />
      <Block at={[0, 0, 0.105]} size={[0.06, 1.64, 0.04]} color="#5a4732" />
      {[-0.4, 0, 0.4].map((my) => <Block key={my} at={[0, my, 0.105]} size={[w - 0.16, 0.05, 0.04]} color="#5a4732" />)}
      <Block at={[0, -0.93, 0.08]} size={[w + 0.24, 0.09, 0.22]} color={STONE.sill} />
    </group>
  )
}

export function SchenectadyFacade({ id, wall }: { id: Building; wall: string }) {
  const arch = FACADES[id]
  const tex = useMemo(() => facadeTextures(id, arch), [id, arch])
  const strip = useMemo(() => brickTexture(1913, 1.6, 1), [])
  useEffect(
    () => () => {
      tex.map.dispose()
      tex.emissive.dispose()
      strip.dispose()
    },
    [tex, strip],
  )
  const pilaster = shade(wall, 0.82)
  const centerBottom = 2.42
  return (
    <group>
      {/* upper floors — one plane carrying brick, pilasters, paired windows, belt courses and cornice */}
      <mesh position={[0, tex.y0 + tex.heightM / 2, 6.125]}>
        <planeGeometry args={[12.3, tex.heightM]} />
        <meshStandardMaterial map={tex.map} emissiveMap={tex.emissive} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.92} />
      </mesh>
      {/* brick above the entrance, between the door head and the first belt course */}
      <mesh position={[0, (centerBottom + arch.storyHeight) / 2, 6.11]}>
        <planeGeometry args={[1.86, arch.storyHeight - centerBottom]} />
        <meshStandardMaterial map={strip} roughness={0.92} />
      </mesh>
      {/* raised basement band (Building 5 sits over a raised basement) — split around the door */}
      {[-3.6, 3.6].map((bx) => (
        <Block key={bx} at={[bx, BASEMENT.height / 2, 6.1]} size={[5.1, BASEMENT.height, 0.08]} color={BASEMENT.color} />
      ))}
      {/* ground-floor pilasters between the entrance bay and the window bays */}
      {GROUND_PILASTERS.map((px) => (
        <Block key={px} at={[px, arch.storyHeight / 2, 6.12]} size={[0.3, arch.storyHeight, 0.14]} color={pilaster} />
      ))}
      <Block at={[0, arch.storyHeight - 0.05, 6.1]} size={[12.3, 0.1, 0.1]} color={STONE.band} />
      {/* ground-floor windows the visitor walks up to */}
      {GROUND_WINDOWS.map((win) => <GroundWindow key={win.x} x={win.x} w={win.w} />)}
    </group>
  )
}

// ── Yard: railway, fence, gatehouse, courtyard, Mazda C standards ──

function RailSpur() {
  const steel = useMetal('#6b6560', 0.7, 0.45)
  const wood = useWood('#5a4a3a', 0.9)
  const len = RAIL_SPUR.to - RAIL_SPUR.from
  const mid = (RAIL_SPUR.from + RAIL_SPUR.to) / 2
  return (
    <group position={[0, 0, RAIL_SPUR.z]} name="Plant railway spur">
      <Block at={[mid, 0.0, 0]} size={[len, 0.06, 2.3]} color="#6f6a60" />
      {Array.from({ length: RAIL_SPUR.sleepers }, (_, i) => (
        <mesh key={i} position={[RAIL_SPUR.from + ((i + 0.5) * len) / RAIL_SPUR.sleepers, 0.05, 0]} material={wood}>
          <boxGeometry args={[0.24, 0.07, 1.75]} />
        </mesh>
      ))}
      {[-RAIL_SPUR.gauge / 2, RAIL_SPUR.gauge / 2].map((dz) => (
        <mesh key={dz} position={[mid, 0.1, dz]} material={steel}>
          <boxGeometry args={[len, 0.07, 0.08]} />
        </mesh>
      ))}
      {/* buffer stop at the west end */}
      <Block at={[RAIL_SPUR.from + 0.7, 0.45, 0]} size={[0.3, 0.9, 1.9]} color="#5a4a3a" />
      <Block at={[RAIL_SPUR.from + 1.3, 0.3, 0]} size={[0.22, 0.3, 1.5]} color="#4a3f33" />
    </group>
  )
}

function PerimeterFence() {
  const wood = useWood('#6a5a46', 0.9)
  const len = PERIMETER_FENCE.to - PERIMETER_FENCE.from
  const mid = (PERIMETER_FENCE.from + PERIMETER_FENCE.to) / 2
  return (
    <group position={[0, 0, PERIMETER_FENCE.z]} name="High fence (1900 Sanborn key map)">
      {Array.from({ length: PERIMETER_FENCE.posts }, (_, i) => (
        <mesh key={i} position={[PERIMETER_FENCE.from + (i * len) / (PERIMETER_FENCE.posts - 1), PERIMETER_FENCE.height / 2, 0]} material={wood}>
          <boxGeometry args={[0.14, PERIMETER_FENCE.height, 0.14]} />
        </mesh>
      ))}
      {[0.35, 1.25, 2.15].map((y) => (
        <mesh key={y} position={[mid, y, 0]} material={wood}>
          <boxGeometry args={[len, 0.16, 0.05]} />
        </mesh>
      ))}
    </group>
  )
}

function Gatehouse() {
  const { x, z, w, d, h, roof } = GATEHOUSE
  const map = useMemo(() => brickTexture(1914, 2.2, 1.6), [])
  useEffect(() => () => map.dispose(), [map])
  return (
    <group position={[x, 0, z]} name="Brick gatehouse (hipped roof)">
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={map} roughness={0.92} />
      </mesh>
      <mesh position={[0, h + roof / 2, 0]} rotation-y={Math.PI / 4} scale={[w / Math.SQRT2, 1, d / Math.SQRT2]} castShadow>
        <coneGeometry args={[1, roof, 4]} />
        <meshStandardMaterial color="#4e4a44" roughness={0.85} />
      </mesh>
      <Block at={[0, h + 0.03, 0]} size={[w + 0.24, 0.08, d + 0.24]} color={STONE.trim} />
      <Block at={[0, 1.02, d / 2 + 0.02]} size={[0.92, 2.04, 0.06]} color="#4a3a2c" />
      <Block at={[0, 2.12, d / 2 + 0.04]} size={[1.14, 0.12, 0.1]} color={STONE.band} />
      <Block at={[0, 1.02, d / 2 + 0.06]} size={[0.06, 2.04, 0.03]} color="#2e241b" />
    </group>
  )
}

function CourtyardPaving() {
  const map = useMemo(() => brickTexture(1900, 26, 2.4), [])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh position={[0, 0, COURTYARD.z]} rotation-x={-Math.PI / 2} name="Brick courtyard">
      <planeGeometry args={[COURTYARD.width, COURTYARD.depth]} />
      <meshStandardMaterial map={map} color="#bfa48f" roughness={0.95} />
    </mesh>
  )
}

/**
 * MazdaCStandard — a 1913 outdoor demonstration pole: the documented
 * late-1913 Mazda “C” type (large spherical globe on a long tubular neck,
 * concentrated filament held low, mica baffle above the stem) in 750 W or
 * 1,000 W nitrogen-filled size, lighting the yard at dusk and night.
 */
function MazdaCStandard({ x, z, watts, night, reducedMotion }: { x: number; z: number; watts: number; night: boolean; reducedMotion: boolean }) {
  const iron = useMetal('#3f3d3a', 0.6, 0.55)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const glass = useJarGlass('#eef3ee')
  const mica = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a6a3e', roughness: 0.6, side: THREE.DoubleSide }), [])
  useEffect(() => () => mica.dispose(), [mica])
  const filament = useRef<THREE.MeshStandardMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const k = useRef(0)
  const glowTex = useMemo(
    () => makeRadialGlowTexture('rgba(255,240,210,1)', 'rgba(255,190,110,0.45)', 'rgba(255,150,60,0)'),
    [],
  )
  const glowMat = useMemo(
    () => new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false }),
    [glowTex],
  )
  // the glow sprite texture comes from the shared scene-texture cache and is never disposed here
  useEffect(() => () => glowMat.dispose(), [glowMat])
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const flicker = night && !reducedMotion && !motionPref.reduced ? 1 + Math.sin(clock.elapsedTime * 7.3 + x) * 0.025 : 1
    k.current = damp(k.current, night ? 1 : 0, 2.2, dt)
    glowMat.opacity = 0.9 * k.current * flicker
    if (light.current) {
      light.current.intensity = 26 * k.current * flicker
      light.current.visible = light.current.intensity > 0.01
    }
    if (filament.current) filament.current.emissiveIntensity = 3.4 * k.current * flicker
  })
  const globeY = 4.95
  return (
    <group position={[x, 0, z]} name={`${watts} W Mazda C demonstration standard`}>
      <mesh position={[0, 0.12, 0]} material={iron}>
        <cylinderGeometry args={[0.17, 0.21, 0.24, 12]} />
      </mesh>
      <mesh position={[0, 2.25, 0]} material={iron} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 4.3, 10]} />
      </mesh>
      <mesh position={[0, 4.42, 0]} material={brass}>
        <cylinderGeometry args={[0.11, 0.08, 0.14, 12]} />
      </mesh>
      <mesh position={[0, 4.54, 0]} material={brass}>
        <cylinderGeometry args={[0.09, 0.09, 0.1, 12]} />
      </mesh>
      {/* long tubular neck */}
      <mesh position={[0, globeY + 0.03, 0]} material={glass}>
        <cylinderGeometry args={[0.1, 0.075, 0.42, 14, 1, true]} />
      </mesh>
      {/* spherical globe */}
      <mesh position={[0, globeY + 0.36, 0]} material={glass} castShadow>
        <sphereGeometry args={[0.42, 24, 18]} />
      </mesh>
      {/* mica baffle + concentrated filament held LOW in the globe */}
      <mesh position={[0, globeY + 0.1, 0]} rotation-x={-Math.PI / 2} material={mica}>
        <ringGeometry args={[0.045, 0.17, 20]} />
      </mesh>
      <mesh position={[0, globeY + 0.2, 0]}>
        <torusGeometry args={[0.1, 0.013, 8, 26]} />
        <meshStandardMaterial ref={filament} color="#8a8d92" emissive="#ffcf8a" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <sprite position={[0, globeY + 0.26, 0]} material={glowMat} scale={[2.4, 2.4, 1]} />
      <pointLight ref={light} position={[0, globeY + 0.32, 0]} color="#ffd9a8" intensity={0} distance={17} decay={1.7} />
      <FactorySign name={`MAZDA “C” · ${watts} W`} color="#e2ba83" at={[0, 2.55, 0.1]} size={[1.1, 0.28]} />
    </group>
  )
}

export function SchenectadyYard({ night, reducedMotion }: { night: boolean; reducedMotion: boolean }) {
  return (
    <group name="Schenectady Works yard, 1913">
      <CourtyardPaving />
      <RailSpur />
      <PerimeterFence />
      <Gatehouse />
      {MAZDA_C_STANDARDS.map((s) => (
        <MazdaCStandard key={s.x} x={s.x} z={s.z} watts={s.watts} night={night} reducedMotion={reducedMotion} />
      ))}
    </group>
  )
}

// ── Archive Corner exhibit board (campus lab + Free Lab) ───────

/**
 * ArchiveBoard — the walk-up 1900–1950 exhibit: a wood-framed cork board
 * with four plaque cards (origin, enabling wire, commercial follow-on,
 * later Schenectady era) and a brass header. Clicking opens the records.
 */
export function ArchiveBoard({ position, rotation = [0, 0, 0], onClick, scale = 1 }: {
  position: [number, number, number]
  rotation?: [number, number, number]
  onClick?: () => void
  scale?: number
}) {
  const wood = useWood('#4a3520', 0.75)
  const cards = useMemo(
    () => ARCHIVE_CORNER.map((c) => plaqueTexture(c.era, c.title, 'Read the archive →')),
    [],
  )
  useEffect(() => () => cards.forEach((t) => t.dispose()), [cards])
  const w = ARCHIVE_WALL.w
  const h = ARCHIVE_WALL.h
  return (
    <group position={position} rotation={rotation} scale={scale} name="Archive Corner · 1900–1950"
      onClick={(event) => { event.stopPropagation(); onClick?.() }}>
      <mesh material={wood} castShadow>
        <boxGeometry args={[w + 0.14, h + 0.14, 0.05]} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#a8845a" roughness={0.95} />
      </mesh>
      {ARCHIVE_CORNER.map((c, i) => (
        <mesh key={c.id} position={[-w / 2 + 0.5 + i * ((w - 1.0) / (ARCHIVE_CORNER.length - 1)), 0.02, 0.045]} rotation-z={i % 2 ? -0.012 : 0.01}>
          <planeGeometry args={[0.74, 1.1]} />
          <meshBasicMaterial map={cards[i]} toneMapped />
        </mesh>
      ))}
      <FactorySign name="ARCHIVE CORNER · 1900–1950" color="#e2ba83" at={[0, h / 2 + 0.27, 0.02]} size={[2.3, 0.34]} />
    </group>
  )
}

/** Campus placement — lab-local coordinates on the back wall (see schenectady-layout). */
export function ArchiveCorner({ onOpen }: { onOpen: () => void }) {
  return <ArchiveBoard position={[ARCHIVE_WALL.x, ARCHIVE_WALL.y, ARCHIVE_WALL.z]} onClick={onOpen} />
}

// ── Campus lab wing: the 1913 vacuum & gas apparatus (Phase C §2) ──

function LabTable({ w, d, top }: { w: number; d: number; top: number }) {
  const wood = useWood('#7a5a3a', 0.85)
  return (
    <group>
      <mesh position={[0, top - 0.025, 0]} material={wood} castShadow receiveShadow>
        <boxGeometry args={[w, 0.05, d]} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
        <mesh key={`${sx}${sz}`} position={[sx * (w / 2 - 0.08), (top - 0.05) / 2, sz * (d / 2 - 0.08)]} material={wood}>
          <boxGeometry args={[0.07, top - 0.05, 0.07]} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * The west side of the 1913 Research Laboratory: the vacuum & gas bench
 * (McLeod gauge, liquid-air cold trap, heated copper-turnings scrubber)
 * and the Mazda B vs Mazda C comparison table. Rendered inside the campus
 * `Interior` (lab-local coordinates) for the langmuir era only.
 */
export function SchenectadyLabApparatus({ night }: { night: boolean }) {
  const { x, z, w, d, top } = APPARATUS_BENCH
  return (
    <group name="1913 vacuum & gas apparatus (educational models)">
      <group position={[x, 0, z]} rotation={[0, Math.PI / 2, 0]}>
        <LabTable w={w} d={d} top={top} />
        <McLeodGauge position={[-0.6, top, -0.04]} />
        <LiquidAirTrap position={[-0.05, top, 0]} />
        <CopperScrubber position={[0.56, top, 0.02]} />
      </group>
      <group position={[MAZDA_RACK.x, 0, MAZDA_RACK.z]} rotation={[0, Math.PI / 2, 0]}>
        <LabTable w={0.9} d={0.5} top={MAZDA_RACK.top} />
        <MazdaComparisonRack position={[0, MAZDA_RACK.top, 0]} night={night} />
      </group>
    </group>
  )
}
