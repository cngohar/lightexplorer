'use client'

/**
 * Room shell of the 1913 GE Research Laboratory (Schenectady) — an
 * institutional research room, visibly different from the Budapest
 * workshop: painted green wainscot over warm plaster, darker stained
 * plank floor, factory windows on the left wall, a plotting desk under
 * the measured heat-loss curves. Nothing claims to be the surviving
 * room — the wall card labels the scene "Historical reconstruction".
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { makePlankGrainTexture } from '@/lib/scene-textures'
import {
  plasterTexture,
  brassLabelTexture,
} from '../tungsten/period-textures'
import { useWood, useMetal } from '../tungsten/workshop/shared'

const { damp } = MathUtils

// ── Floor — long stained plank boards ───────────────────────

export function Floor() {
  const mat = useMemo(
    () => {
      // the plank-grain texture is a shared grayscale cache — clone it so
      // this room's repeat + stain are its own (the 1904 lab keeps its own)
      const tex = makePlankGrainTexture().clone()
      tex.needsUpdate = true
      tex.wrapS = THREE.RepeatWrapping
      tex.wrapT = THREE.RepeatWrapping
      tex.repeat.set(4, 3)
      return new THREE.MeshStandardMaterial({
        map: tex,
        color: '#7a5a38',
        roughness: 0.88,
        metalness: 0.05,
      })
    },
    [],
  )
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mat} receiveShadow>
      <planeGeometry args={[13, 11]} />
    </mesh>
  )
}

// ── Walls — green painted wainscot + warm plaster above ─────

function WallPlaster({
  w,
  h,
  pos,
  rotY,
}: {
  w: number
  h: number
  pos: [number, number, number]
  rotY: number
}) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: plasterTexture(23),
        color: '#efe7d2',
        roughness: 0.95,
      }),
    [],
  )
  return (
    <mesh position={pos} rotation={[0, rotY, 0]} material={mat} receiveShadow>
      <planeGeometry args={[w, h]} />
    </mesh>
  )
}

function Wainscot({
  w,
  pos,
  rotY,
}: {
  w: number
  pos: [number, number, number]
  rotY: number
}) {
  const paint = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4c5c4a',
        roughness: 0.7,
        metalness: 0.05,
      }),
    [],
  )
  const rail = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5e6e58',
        roughness: 0.55,
        metalness: 0.12,
      }),
    [],
  )
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.5, 0.02]} material={paint}>
        <planeGeometry args={[w, 1.0]} />
      </mesh>
      {/* picture rail */}
      <mesh position={[0, 1.02, 0.035]} material={rail}>
        <boxGeometry args={[w, 0.05, 0.04]} />
      </mesh>
      {/* panel grooves — a calm institutional rhythm */}
      {Array.from({ length: Math.floor(w / 0.65) }, (_, i) => {
        const x = -w / 2 + 0.325 + i * 0.65
        return (
          <mesh key={i} position={[x, 0.5, 0.028]} material={rail}>
            <boxGeometry args={[0.014, 0.86, 0.008]} />
          </mesh>
        )
      })}
    </group>
  )
}

export function Walls({ incandescent = false }: { incandescent?: boolean }) {
  const plasterHeight = incandescent ? 3.48 : 2.9
  const plasterCenter = 4.45 - plasterHeight / 2
  return (
    <group>
      {/* back wall (z = -3.55) */}
      <WallPlaster w={13} h={plasterHeight} pos={[0, plasterCenter, -3.55]} rotY={0} />
      <Wainscot w={13} pos={[0, 0, -3.56]} rotY={0} />
      {/* right wall (x = +5.2) */}
      <WallPlaster w={11} h={plasterHeight} pos={[5.2, plasterCenter, 0]} rotY={-Math.PI / 2} />
      <Wainscot w={11} pos={[5.2, 0, 0]} rotY={-Math.PI / 2} />
      {/* left wall segments around the windows (x = -5.2) */}
      <WallPlaster w={11} h={plasterHeight} pos={[-5.2, plasterCenter, 0]} rotY={Math.PI / 2} />
      <Wainscot w={11} pos={[-5.2, 0, 0]} rotY={Math.PI / 2} />
      {/* front wall behind the default camera (keeps reflections honest) */}
      <WallPlaster w={13} h={plasterHeight} pos={[0, plasterCenter, 3.4]} rotY={Math.PI} />
      <Wainscot w={13} pos={[0, 0, 3.41]} rotY={Math.PI} />
      {/* ceiling */}
      <mesh position={[0, 4.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13, 11]} />
      </mesh>
    </group>
  )
}

// ── Factory windows + dusk sky (left wall) ──────────────────

function makeDuskTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 0, 384)
  g.addColorStop(0, '#c7b595')
  g.addColorStop(0.45, '#d9b98a')
  g.addColorStop(0.72, '#c98d62')
  g.addColorStop(1, '#8a6a52')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 384)
  // distant Mohawk Valley rooftops + smokestack silhouettes
  x.fillStyle = 'rgba(90,74,62,0.55)'
  const roofs: [number, number, number, number][] = [
    [0, 268, 120, 116],
    [96, 240, 90, 144],
    [210, 262, 140, 122],
    [330, 232, 110, 152],
    [420, 268, 92, 116],
  ]
  for (const [rx, ry, rw, rh] of roofs) x.fillRect(rx, ry, rw, rh)
  x.fillStyle = 'rgba(90,74,62,0.5)'
  // smokestacks with a whiff of smoke
  x.fillRect(150, 190, 16, 190)
  x.fillRect(384, 176, 14, 204)
  x.fillStyle = 'rgba(220,205,180,0.4)'
  x.beginPath(); x.ellipse(160, 178, 34, 12, 0, 0, Math.PI * 2); x.fill()
  x.beginPath(); x.ellipse(394, 162, 28, 10, 0, 0, Math.PI * 2); x.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function FactoryWindow({
  pos,
  rotY,
}: {
  pos: [number, number, number]
  rotY: number
}) {
  const frame = useWood('#5a4630', 0.7)
  const mullion = useMetal('#4a3a28', 0.4, 0.6)
  const sky = useMemo(() => makeDuskTexture(), [])
  const glass = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: sky,
        toneMapped: true,
      }),
    [sky],
  )
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* sky plane */}
      <mesh position={[0, 0, -0.06]} material={glass}>
        <planeGeometry args={[1.7, 2.1]} />
      </mesh>
      {/* frame */}
      <mesh position={[0, 1.08, 0]} material={frame}>
        <boxGeometry args={[1.94, 0.12, 0.1]} />
      </mesh>
      <mesh position={[0, -1.08, 0]} material={frame}>
        <boxGeometry args={[1.94, 0.14, 0.12]} />
      </mesh>
      {[-0.97, 0.97].map((x) => (
        <mesh key={x} position={[x, 0, 0]} material={frame}>
          <boxGeometry args={[0.1, 2.3, 0.1]} />
        </mesh>
      ))}
      {/* mullions: 2 vertical, 4 horizontal */}
      {[-0.32, 0.32].map((x) => (
        <mesh key={`v${x}`} position={[x, 0, -0.02]} material={mullion}>
          <boxGeometry args={[0.045, 2.0, 0.06]} />
        </mesh>
      ))}
      {[-0.78, -0.26, 0.26, 0.78].map((y) => (
        <mesh key={`h${y}`} position={[0, y, -0.02]} material={mullion}>
          <boxGeometry args={[1.84, 0.045, 0.06]} />
        </mesh>
      ))}
    </group>
  )
}

export function WindowWall() {
  return (
    <group>
      <FactoryWindow pos={[-5.16, 2.15, -0.9]} rotY={Math.PI / 2} />
      <FactoryWindow pos={[-5.16, 2.15, 1.5]} rotY={Math.PI / 2} />
    </group>
  )
}

/** Warm shaft of low evening light across the floor. */
export function LightShaft() {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffd9a0',
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  )
  return (
    <mesh position={[-3.9, 1.1, 0.4]} rotation={[0, Math.PI / 2, 0.42]} material={mat}>
      <planeGeometry args={[4.6, 3.6]} />
    </mesh>
  )
}

// ── Wall dressing ────────────────────────────────────────────

/** The measured curves — Langmuir's heat-loss plots, reconstructed. */
export function CurvesChart() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 384
    const x = c.getContext('2d')!
    x.fillStyle = '#f5efdd'
    x.fillRect(0, 0, 512, 384)
    x.strokeStyle = '#c9b88e'
    x.lineWidth = 8
    x.strokeRect(6, 6, 500, 372)
    // axes
    x.strokeStyle = '#4a4033'
    x.lineWidth = 3
    x.beginPath()
    x.moveTo(70, 320); x.lineTo(470, 320) // x axis
    x.moveTo(70, 320); x.lineTo(70, 60) // y axis
    x.stroke()
    // gridlines
    x.strokeStyle = 'rgba(74,64,51,0.14)'
    x.lineWidth = 1.4
    for (let i = 1; i < 6; i++) {
      const y = 320 - i * 42
      x.beginPath(); x.moveTo(70, y); x.lineTo(470, y); x.stroke()
    }
    // curve 1 — vacuum: heat loss rises steeply (radiation + evaporation)
    x.strokeStyle = '#8a4a2a'
    x.lineWidth = 4
    x.beginPath()
    x.moveTo(70, 320)
    x.bezierCurveTo(180, 300, 300, 200, 460, 92)
    x.stroke()
    // curve 2 — nitrogen in gas: higher, flatter start (conduction penalty)
    x.strokeStyle = '#415f73'
    x.lineWidth = 4
    x.beginPath()
    x.moveTo(70, 262)
    x.bezierCurveTo(190, 236, 320, 190, 460, 128)
    x.stroke()
    // legend
    x.font = 'bold 20px Georgia, serif'
    x.fillStyle = '#8a4a2a'
    x.fillText('— hot wire, evacuated', 92, 74)
    x.fillStyle = '#415f73'
    x.fillText('— hot wire, in gas', 92, 102)
    x.fillStyle = '#4a4033'
    x.font = 'italic 17px Georgia, serif'
    x.fillText('HEAT LOSS FROM HOT WIRES', 92, 348)
    x.font = '13px Georgia, serif'
    x.fillStyle = '#8a7a62'
    x.fillText('Illustrative curves · Schenectady research', 92, 368)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  const frame = useWood('#5a4630', 0.7)
  const paper = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex, toneMapped: true }),
    [tex],
  )
  return (
    <group position={[-1.35, 2.15, -3.5]}>
      <mesh material={frame}>
        <boxGeometry args={[1.72, 1.32, 0.05]} />
      </mesh>
      <mesh position={[0, 0, 0.032]} material={paper}>
        <planeGeometry args={[1.6, 1.2]} />
      </mesh>
    </group>
  )
}

/** The reconstruction wall card. */
export function SceneLabel({ incandescent = false }: { incandescent?: boolean }) {
  const tex = useMemo(
    () =>
      brassLabelTexture(incandescent ? ['LAMP ENGINEERING WORKS', 'PHOTOMETRY · 1936', 'Coiled-coil lamp study'] : [
        'GENERAL ELECTRIC RESEARCH LABORATORY',
        'SCHENECTADY · 1913',
        'The gas-filled lamp — historical reconstruction',
      ]),
    [incandescent],
  )
  const cardMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e9dfc6', roughness: 0.85 }),
    [],
  )
  const labelMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex, toneMapped: true }),
    [tex],
  )
  return (
    <group position={[2.6, 2.1, -3.5]}>
      <mesh material={cardMat}>
        <boxGeometry args={[1.06, 0.34, 0.035]} />
      </mesh>
      <mesh position={[0, 0, 0.021]} material={labelMat}>
        <planeGeometry args={[1.0, 0.28]} />
      </mesh>
    </group>
  )
}

/** Night-mode breathing for the rack lamps' wall wash (Stations reads
 *  the same channel) — a tiny shared hook so the room feels alive. */
export function useNightK() {
  const k = useRef(0)
  useFrame((_, rawDt) => {
    k.current = damp(k.current, useExplorer.getState().nightMode ? 1 : 0, 2.2, Math.min(rawDt, 0.1))
  })
  return k
}
