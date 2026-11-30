'use client'

/**
 * Dressing — the 1913 laboratory's parity pass toward the 1904
 * workshop's density: a research board of pinned reprints, a chalk
 * slate carrying the heat-loss arithmetic, a glassware shelf behind the
 * gas station and a supply crate by the plotting desk. All static,
 * memoized, probe-cheap (one-time geometry in the 20-mesh range).
 */

import { useMemo } from 'react'
import * as THREE from 'three'
import {
  makeChalkboardTexture,
  makePinnedNoteTexture,
} from '@/lib/scene-textures'
import { useWood, useMetal, useJarGlass } from '../tungsten/workshop/shared'

// ── Research board — pinned reprints over the hero bench ───────────

function placardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 72
  const x = c.getContext('2d')!
  x.fillStyle = '#3b3226'
  x.fillRect(0, 0, 512, 72)
  x.strokeStyle = '#b08d57'
  x.lineWidth = 3
  x.strokeRect(5, 5, 502, 62)
  x.fillStyle = '#e8d9ae'
  x.font = 'bold 30px Georgia, serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText('RESEARCH LABORATORY · SCHENECTADY', 256, 38)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 4
  return t
}

function ResearchBoard() {
  const frame = useWood('#4a3520', 0.75)
  const cork = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#a8845a', roughness: 0.95 }),
    [],
  )
  const notes = useMemo(
    () =>
      [0, 1, 2].map((v) => {
        const tex = makePinnedNoteTexture(v)
        tex.anisotropy = 4
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
      }),
    [],
  )
  const placard = useMemo(() => {
    const tex = placardTexture()
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.3 })
  }, [])
  const pin = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8a2a1e', roughness: 0.5 }),
    [],
  )

  return (
    <group position={[0.9, 1.9, -3.52]}>
      {/* cork face + wood frame */}
      <mesh position={[0, 0, 0]} material={cork}>
        <planeGeometry args={[1.16, 0.78]} />
      </mesh>
      {[
        [0, 0.405, 1.2, 0.05],
        [0, -0.405, 1.2, 0.05],
      ].map(([px, py, w, h], i) => (
        <mesh key={`h${i}`} position={[px, py, 0.008]} material={frame}>
          <boxGeometry args={[w, h, 0.02]} />
        </mesh>
      ))}
      {[-0.585, 0.585].map((px, i) => (
        <mesh key={`v${i}`} position={[px, 0, 0.008]} material={frame}>
          <boxGeometry args={[0.05, 0.86, 0.02]} />
        </mesh>
      ))}
      {/* three pinned reprints, slightly askew */}
      {[-0.36, 0.0, 0.36].map((px, i) => (
        <group key={px} position={[px, -0.02 + (i === 1 ? 0.03 : 0), 0.012]} rotation={[0, 0, i === 0 ? 0.045 : i === 2 ? -0.05 : 0.01]}>
          <mesh material={notes[i]}>
            <planeGeometry args={[0.2, 0.26]} />
          </mesh>
          <mesh position={[0, 0.115, 0.006]} material={pin}>
            <sphereGeometry args={[0.009, 8, 6]} />
          </mesh>
        </group>
      ))}
      {/* lab placard below the board */}
      <mesh position={[0, -0.56, 0.01]} material={placard}>
        <planeGeometry args={[1.05, 0.15]} />
      </mesh>
    </group>
  )
}

// ── Chalk slate — the arithmetic of the gas hypothesis ──────────────

function ChalkSlate() {
  const frame = useWood('#4a3520', 0.75)
  const slate = useMemo(() => {
    const tex = makeChalkboardTexture()
    tex.anisotropy = 4
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 })
  }, [])
  return (
    <group position={[5.16, 1.8, -1.3]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh material={slate}>
        <planeGeometry args={[0.92, 0.66]} />
      </mesh>
      {[
        [0, 0.35],
        [0, -0.35],
      ].map(([px, py], i) => (
        <mesh key={i} position={[px, py, 0.008]} material={frame}>
          <boxGeometry args={[0.98, 0.05, 0.02]} />
        </mesh>
      ))}
      {[-0.475, 0.475].map((px, i) => (
        <mesh key={`v${i}`} position={[px, 0, 0.008]} material={frame}>
          <boxGeometry args={[0.05, 0.7, 0.02]} />
        </mesh>
      ))}
    </group>
  )
}

// ── Glassware shelf behind the gas station ──────────────────────────

function GlasswareShelf() {
  const plank = useWood('#6a4c30', 0.8)
  const bracket = useMetal('#3a3d42', 0.6, 0.5)
  const glass = useJarGlass('#dfe8ea')
  const stopper = useWood('#8a6a44', 0.7)
  const coilMetal = useMetal('#8a8d92', 0.7, 0.4)

  const vessels: { pos: [number, number, number]; kind: 'flask' | 'bell' | 'bottle' }[] = [
    { pos: [-0.4, 0.09, 0], kind: 'flask' },
    { pos: [-0.05, 0.1, 0.02], kind: 'bell' },
    { pos: [0.32, 0.075, -0.01], kind: 'bottle' },
  ]

  return (
    <group position={[-3.5, 1.95, -3.48]}>
      {/* two planks with iron brackets */}
      {[0, -0.42].map((dy) => (
        <group key={dy} position={[0, dy, 0]}>
          <mesh material={plank} castShadow>
            <boxGeometry args={[1.15, 0.03, 0.24]} />
          </mesh>
          {[-0.48, 0.48].map((bx) => (
            <mesh key={bx} position={[bx, -0.075, 0.09]} material={bracket}>
              <boxGeometry args={[0.03, 0.12, 0.2]} />
            </mesh>
          ))}
          {/* vessels only on the top plank */}
          {dy === 0 &&
            vessels.map((v, i) => (
              <group key={i} position={v.pos}>
                {v.kind === 'flask' && (
                  <>
                    <mesh material={glass} castShadow>
                      <sphereGeometry args={[0.055, 16, 12]} />
                    </mesh>
                    <mesh position={[0, 0.075, 0]} material={glass}>
                      <cylinderGeometry args={[0.014, 0.02, 0.06, 10]} />
                    </mesh>
                  </>
                )}
                {v.kind === 'bell' && (
                  <>
                    <mesh position={[0, 0.06, 0]} material={glass} castShadow>
                      <cylinderGeometry args={[0.045, 0.05, 0.12, 14]} />
                    </mesh>
                    <mesh position={[0, 0.13, 0]} material={glass}>
                      <sphereGeometry args={[0.045, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    </mesh>
                  </>
                )}
                {v.kind === 'bottle' && (
                  <>
                    <mesh material={glass} castShadow>
                      <cylinderGeometry args={[0.03, 0.034, 0.11, 12]} />
                    </mesh>
                    <mesh position={[0, 0.07, 0]} material={stopper}>
                      <cylinderGeometry args={[0.012, 0.016, 0.035, 8]} />
                    </mesh>
                  </>
                )}
              </group>
            ))}
        </group>
      ))}
      {/* a spare coil sample lying on the lower plank */}
      <mesh position={[0.3, -0.415, 0.02]} rotation={[Math.PI / 2, 0, 0.5]} material={coilMetal}>
        <torusGeometry args={[0.028, 0.004, 6, 20]} />
      </mesh>
    </group>
  )
}

// ── Supply crate by the plotting desk ───────────────────────────────

function SupplyCrate() {
  // plain tinted pine — the shared grain painter is reserved for floors
  const wood = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8a6a42', roughness: 0.9 }),
    [],
  )
  const roll = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e6d9b4', roughness: 0.85 }),
    [],
  )

  return (
    <group position={[-2.45, 0, -2.85]} rotation={[0, 0.3, 0]}>
      <mesh position={[0, 0.21, 0]} material={wood} castShadow>
        <boxGeometry args={[0.52, 0.42, 0.36]} />
      </mesh>
      {/* corner trusses */}
      {[
        [-0.24, -0.16],
        [0.24, -0.16],
        [-0.24, 0.16],
        [0.24, 0.16],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.21, pz]} material={wood}>
          <boxGeometry args={[0.05, 0.43, 0.05]} />
        </mesh>
      ))}
      {/* lid slat */}
      <mesh position={[0, 0.425, 0]} material={wood} castShadow>
        <boxGeometry args={[0.56, 0.02, 0.4]} />
      </mesh>
      {/* rolled blueprint leaning against the crate */}
      <group position={[0.38, 0.19, 0.1]} rotation={[0.12, 0, -0.22]}>
        <mesh material={roll} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.62, 10]} />
        </mesh>
      </group>
    </group>
  )
}

/** One mount for the whole dressing pass. */
export default function LangmuirDressing() {
  return (
    <group>
      <ResearchBoard />
      <ChalkSlate />
      <GlasswareShelf />
      <SupplyCrate />
    </group>
  )
}
