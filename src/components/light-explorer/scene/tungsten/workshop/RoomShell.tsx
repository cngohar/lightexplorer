'use client'

/**
 * Room shell of the 1904 workshop: plank floor, plastered walls,
 * ceiling beam, the Budapest dusk window, a soft light shaft and the
 * two wall documents (reconstruction card + filament blueprint).
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { useWood, useTiledWood } from './shared'
import { plasterTexture, woodTexture } from '../period-textures'

// ── Room shell ───────────────────────────────────────────────

export function Floor() {
  // per-plank wood grain — instance colors tint each board differently
  const floorTex = useMemo(() => woodTexture('#9c7b52', '#6a4a2c', 7), [])
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.9,
        metalness: 0.02,
        map: floorTex,
      }),
    [floorTex],
  )
  const sub = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6a5238', roughness: 1 }), [])
  const ref = useRef<THREE.InstancedMesh>(null!)
  useEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    let i = 0
    for (let ix = 0; ix < 14; ix++) {
      for (let iz = 0; iz < 11; iz++) {
        dummy.position.set(-5.2 + ix * 0.8, 0.006 + (ix % 2) * 0.001, -3.2 + iz * 0.72)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        const base = ix % 5 === 3 ? 0.82 : 1
        color.set('#9c7b52').multiplyScalar(base * (0.9 + ((ix * 7 + iz * 13) % 9) / 30))
        mesh.setColorAt(i, color)
        i++
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={sub}>
        <planeGeometry args={[26, 26]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, 14 * 11]} material={mat} receiveShadow>
        <boxGeometry args={[0.77, 0.012, 0.68]} />
      </instancedMesh>
    </group>
  )
}

export function Walls() {
  // aged plaster with mottling + hairline cracks, tiled per wall
  const plasterTex = useMemo(() => {
    const t = plasterTexture(11)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(3, 2)
    return t
  }, [])
  const plaster = useWood('#e9dcc0', 0.95, plasterTex)
  const plasterDark = useWood('#dfcfae', 0.95, plasterTex)
  const baseboard = useWood('#8a6a45', 0.8, useTiledWood('#8a6a45', '#5f4426', 8, 2, 1))
  const beam = useWood('#7a5a38', 0.85, useTiledWood('#7a5a38', '#543a20', 9, 3, 1))
  return (
    <group>
      {/* back wall */}
      <mesh position={[0, 3, -3.4]} material={plaster} receiveShadow>
        <boxGeometry args={[12, 6, 0.18]} />
      </mesh>
      {/* left wall */}
      <mesh position={[-5, 3, 0]} material={plasterDark} receiveShadow>
        <boxGeometry args={[0.18, 6, 12]} />
      </mesh>
      {/* right wall */}
      <mesh position={[5, 3, 0]} material={plasterDark} receiveShadow>
        <boxGeometry args={[0.18, 6, 12]} />
      </mesh>
      {/* baseboards */}
      <mesh position={[0, 0.09, -3.29]} material={baseboard}>
        <boxGeometry args={[12, 0.18, 0.05]} />
      </mesh>
      <mesh position={[-4.89, 0.09, 0]} material={baseboard}>
        <boxGeometry args={[0.05, 0.18, 12]} />
      </mesh>
      {/* ceiling beam */}
      <mesh position={[0, 3.55, -0.6]} material={beam}>
        <boxGeometry args={[10, 0.22, 0.3]} />
      </mesh>
    </group>
  )
}

/** Budapest dusk seen through the workshop window — warm sky, roof
 *  silhouettes and chimney pots of the city the inventors worked in.
 *  Drawn locally so the view stays era-safe. */
function makeBudapestDuskTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  // dusk sky gradient (kept bright so it survives warm light + ACES)
  const sky = ctx.createLinearGradient(0, 0, 0, 512)
  sky.addColorStop(0, '#fff7e2')
  sky.addColorStop(0.45, '#ffe9bd')
  sky.addColorStop(1, '#f7d79b')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 512, 512)
  // sun haze low on the horizon
  const haze = ctx.createRadialGradient(340, 330, 12, 340, 330, 200)
  haze.addColorStop(0, 'rgba(255,250,228,0.98)')
  haze.addColorStop(1, 'rgba(255,242,206,0)')
  ctx.fillStyle = haze
  ctx.fillRect(0, 0, 512, 512)
  // distant roofline (lighter, hazier)
  ctx.fillStyle = '#cbaa7d'
  const far: [number, number, number][] = [
    [0, 320, 70], [60, 305, 46], [96, 330, 60], [150, 312, 44],
    [186, 326, 74], [258, 300, 40], [290, 322, 66], [352, 308, 50],
    [396, 328, 78], [470, 314, 42],
  ]
  for (const [x, y, w] of far) {
    ctx.fillRect(x, y, w, 512 - y)
    if (w > 48) ctx.fillRect(x + w * 0.35, y - 14, 8, 14) // chimney
  }
  // near roofline (darker, with gables)
  ctx.fillStyle = '#8a6c4e'
  const near: [number, number, number, boolean][] = [
    [0, 372, 90, false], [86, 348, 64, true], [146, 380, 84, false],
    [226, 356, 70, true], [292, 384, 96, false], [384, 352, 60, true],
    [440, 376, 72, false],
  ]
  for (const [x, y, w, gable] of near) {
    if (gable) {
      ctx.beginPath()
      ctx.moveTo(x, y + 26)
      ctx.lineTo(x + w / 2, y - 18)
      ctx.lineTo(x + w, y + 26)
      ctx.closePath()
      ctx.fill()
    }
    ctx.fillRect(x, y + (gable ? 24 : 0), w, 512 - y - (gable ? 24 : 0))
    // chimney pots
    if (!gable) {
      ctx.fillRect(x + 10, y - 16, 10, 18)
      ctx.fillRect(x + w - 26, y - 12, 12, 14)
    }
  }
  // a handful of already-lit windows
  ctx.fillStyle = 'rgba(255,183,94,0.9)'
  const lit: [number, number][] = [
    [28, 392], [58, 392], [116, 372], [238, 386], [262, 386],
    [310, 400], [342, 400], [452, 396], [478, 396], [170, 398],
  ]
  for (const [x, y] of lit) ctx.fillRect(x, y, 9, 12)
  // faint birds
  ctx.strokeStyle = 'rgba(90,68,48,0.55)'
  ctx.lineWidth = 2
  const birds: [number, number, number][] = [[120, 150, 9], [148, 138, 7], [176, 156, 8]]
  for (const [x, y, s] of birds) {
    ctx.beginPath()
    ctx.arc(x - s / 2, y, s / 2, Math.PI * 1.15, Math.PI * 1.85)
    ctx.arc(x + s / 2, y, s / 2, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()
  }
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Daylight window with the Budapest view and a warm glowing pane.
 *  At night the pane dims to a dark city with lit windows — the
 *  texture's evening sky sinks, the little lamp windows stay alive. */
export function WindowView() {
  const glass = useRef<THREE.MeshStandardMaterial>(null!)
  const frame = useWood('#8a6a45', 0.75, useTiledWood('#8a6a45', '#5f4426', 10, 2, 2))
  const sill = useWood('#9a7a52', 0.8, useTiledWood('#9a7a52', '#6a4c2c', 11, 2, 1))
  const dusk = useMemo(() => makeBudapestDuskTexture(), [])
  useFrame(({ clock }, rawDt) => {
    if (!glass.current) return
    const t = clock.elapsedTime
    const night = useExplorer.getState().nightMode
    const target = (night ? 0.3 : 0.95) + Math.sin(t * 0.6) * 0.04
    glass.current.emissiveIntensity = MathUtils.damp(
      glass.current.emissiveIntensity,
      target,
      2.2,
      Math.min(rawDt, 0.1),
    )
  })
  return (
    <group position={[1.6, 1.85, -3.28]}>
      {/* dusk view pane — in front of the frame face, behind the muntins */}
      <mesh position={[0, 0, 0.048]}>
        <planeGeometry args={[1.7, 1.9]} />
        <meshStandardMaterial
          ref={glass}
          map={dusk}
          emissiveMap={dusk}
          emissive="#ffffff"
          emissiveIntensity={0.95}
          color="#ffffff"
        />
      </mesh>
      {/* frame */}
      <mesh material={frame}>
        <boxGeometry args={[1.9, 2.1, 0.08]} />
      </mesh>
      {/* muntins */}
      <mesh position={[0, 0, 0.07]} material={frame}>
        <boxGeometry args={[0.06, 1.9, 0.04]} />
      </mesh>
      <mesh position={[0, 0, 0.07]} material={frame}>
        <boxGeometry args={[1.7, 0.06, 0.04]} />
      </mesh>
      <mesh position={[0, -1.1, 0.12]} material={sill}>
        <boxGeometry args={[2.1, 0.08, 0.24]} />
      </mesh>
    </group>
  )
}

/** A soft daylight shaft under the window (medium+ quality).
 *  Fades out at night — no sun, no shaft. */
export function LightShaft() {
  const mid = useQualityAtLeast(1)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffedc8',
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  )
  useFrame((_, rawDt) => {
    const night = useExplorer.getState().nightMode
    mat.opacity = MathUtils.damp(mat.opacity, night ? 0 : 0.05, 2.2, Math.min(rawDt, 0.1))
  })
  if (!mid) return null
  return (
    <mesh position={[1.55, 1.15, -2.35]} rotation={[0.42, 0, 0]}>
      <planeGeometry args={[1.75, 3.4]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}

/** Aged-paper canvas texture drawn locally — era-safe (no 1879 content). */
function makeReconstructionCard() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 160
  const ctx = canvas.getContext('2d')!
  // aged paper
  ctx.fillStyle = '#f1e7cd'
  ctx.fillRect(0, 0, 256, 160)
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(120,90,40,${0.02 + Math.random() * 0.03})`
    ctx.fillRect(Math.random() * 256, Math.random() * 160, 2, 2)
  }
  ctx.strokeStyle = 'rgba(122,90,42,0.85)'
  ctx.lineWidth = 3
  ctx.strokeRect(5, 5, 246, 150)
  ctx.fillStyle = '#3b3226'
  ctx.font = 'bold 17px Georgia, serif'
  ctx.fillText('HISTORICAL', 26, 42)
  ctx.fillText('RECONSTRUCTION', 26, 64)
  ctx.font = '12px Georgia, serif'
  ctx.fillStyle = '#6a5a42'
  ctx.fillText('Budapest · c. 1904', 26, 92)
  ctx.fillText('Tungsten-lamp development', 26, 110)
  ctx.fillText('of the Just & Hanaman type', 26, 128)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Ink sketch of the four-arch filament design — the kind of drawing
 *  that would hang above a workbench (era plan §23: paper/blueprint). */
function makeFilamentBlueprintTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#efe6cc'
  ctx.fillRect(0, 0, 512, 384)
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(120,90,40,${0.02 + Math.random() * 0.025})`
    ctx.fillRect(Math.random() * 512, Math.random() * 384, 2, 2)
  }
  const ink = '#4a3d2c'
  ctx.strokeStyle = ink
  ctx.lineWidth = 2
  ctx.strokeRect(10, 10, 492, 364)
  ctx.lineWidth = 1
  ctx.strokeRect(16, 16, 480, 352)
  // title block
  ctx.fillStyle = ink
  ctx.font = 'bold 20px Georgia, serif'
  ctx.fillText('FILAMENT — FOUR SECTIONS', 34, 52)
  ctx.font = '13px Georgia, serif'
  ctx.fillStyle = '#6a5a42'
  ctx.fillText('non-ductile · series · clamped', 34, 74)
  // envelope outline
  ctx.strokeStyle = ink
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.ellipse(190, 210, 105, 118, 0, 0, Math.PI * 2)
  ctx.stroke()
  // exhaust tip
  ctx.beginPath()
  ctx.moveTo(190, 92)
  ctx.lineTo(190, 78)
  ctx.stroke()
  // base
  ctx.strokeRect(168, 322, 44, 30)
  ctx.beginPath()
  ctx.moveTo(168, 334)
  ctx.lineTo(212, 334)
  ctx.stroke()
  // stem + anchor plate
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(186, 322)
  ctx.lineTo(184, 290)
  ctx.lineTo(196, 290)
  ctx.lineTo(194, 322)
  ctx.stroke()
  // the zig-zag filament chain
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.moveTo(120, 232)
  ctx.lineTo(158, 168)
  ctx.lineTo(224, 196)
  ctx.lineTo(262, 238)
  ctx.stroke()
  // clamp beads
  ctx.fillStyle = ink
  for (const [x, y] of [[158, 168], [224, 196]]) {
    ctx.beginPath()
    ctx.arc(x, y, 6, 0, Math.PI * 2)
    ctx.fill()
  }
  // support arms from the plate
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.moveTo(190, 290)
  ctx.lineTo(158, 168)
  ctx.moveTo(190, 290)
  ctx.lineTo(224, 196)
  ctx.stroke()
  // leader-line annotations
  ctx.lineWidth = 1.2
  ctx.font = '14px Georgia, serif'
  ctx.fillStyle = ink
  const note = (tx: number, ty: number, lx: number, ly: number, text: string) => {
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    ctx.lineTo(lx, ly)
    ctx.stroke()
    ctx.fillText(text, tx + 4, ty - 4)
  }
  note(318, 130, 224, 196, 'clamp bead')
  note(320, 180, 262, 238, 'section 3')
  note(320, 236, 190, 290, 'support arm')
  note(60, 130, 158, 168, 'NO CURVES —')
  ctx.fillText('the metal snaps,', 34, 146)
  ctx.fillText('it cannot bend', 34, 163)
  // dimension arrow
  ctx.beginPath()
  ctx.moveTo(120, 288)
  ctx.lineTo(262, 288)
  ctx.stroke()
  ctx.font = '12px Georgia, serif'
  ctx.fillStyle = '#6a5a42'
  ctx.fillText('short spans · reconstruction sketch', 128, 302)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Framed blueprint of the filament design, right of the window. */
export function FilamentBlueprint() {
  const tex = useMemo(() => makeFilamentBlueprintTexture(), [])
  const frame = useWood('#8a6a45', 0.8)
  return (
    <group position={[3.55, 2.2, -3.28]}>
      <mesh material={frame}>
        <boxGeometry args={[1.5, 1.18, 0.04]} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.4, 1.08]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
    </group>
  )
}

/** The reconstruction label card — §5 location strategy, made visible. */
export function SceneLabel() {
  const tex = useMemo(() => makeReconstructionCard(), [])
  const frame = useWood('#8a6a45', 0.8)
  return (
    <group position={[-2.1, 2.15, -3.28]}>
      <mesh material={frame}>
        <boxGeometry args={[1.72, 1.12, 0.04]} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.6, 1.0]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      {/* printed caption strip */}
      <mesh position={[0, -0.62, 0.03]}>
        <planeGeometry args={[1.6, 0.1]} />
        <meshStandardMaterial color="#3b3226" roughness={0.8} />
      </mesh>
    </group>
  )
}
