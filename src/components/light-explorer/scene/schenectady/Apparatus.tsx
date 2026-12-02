'use client'

/**
 * Apparatus — the 1913 vacuum/gas bench props that distinguish the GE
 * Research Laboratory's gas-filled-lamp work from a lamp factory
 * (LANGMUIR-1913-RESEARCH.md §9 Phase C):
 *
 *   McLeodGauge          mercury compression gauge reading the high vacuum
 *                        a lamp is pumped to before the nitrogen goes in.
 *   LiquidAirTrap        Dewar of liquid air under a glass cold trap that
 *                        freezes out mercury vapor and water vapor.
 *   CopperScrubber       heated copper-turnings tube removing the last
 *                        traces of oxygen from the nitrogen stream.
 *   MazdaComparisonRack  Mazda B (vacuum, blackened) vs Mazda C
 *                        (nitrogen, clear) side by side — the 1913
 *                        commercial contrast.
 *
 * All gauges are educational models: scales are painted, mercury is a
 * static column, nothing is a surveyed reconstruction of a specific bench.
 */

import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { makeRadialGlowTexture } from '@/lib/scene-textures'
import { motionPref } from '@/lib/motion-preference'
import { Block } from '../WorkshopAvatar'
import { brassLabelTexture } from '../tungsten/period-textures'
import { useJarGlass, useMetal, useWood } from '../tungsten/workshop/shared'

const { damp } = MathUtils

const LABELS = {
  mcleod: ['McLEOD GAUGE', 'MICRONS · 1913'],
  trap: ['LIQUID AIR', 'COLD TRAP'],
  scrubber: ['COPPER TURNINGS', 'O₂ SCRUBBER · HEATED'],
  mazdaB: ['MAZDA “B”', 'VACUUM · BLACKENED'],
  mazdaC: ['MAZDA “C”', 'NITROGEN · CLEAR'],
} as const

/** Small brass label card. `lines` must be a stable (module-level) array. */
function BenchLabel({ lines, w, h, at, tilt = -0.5 }: {
  lines: readonly string[]; w: number; h: number; at: [number, number, number]; tilt?: number
}) {
  const tex = useMemo(() => brassLabelTexture([...lines]), [lines])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh position={at} rotation={[tilt, 0, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped />
    </mesh>
  )
}

// ── McLeod gauge ─────────────────────────────────────────────

export function McLeodGauge({ position }: { position: [number, number, number] }) {
  const glass = useJarGlass('#e4ece8')
  const mercury = useMetal('#aab4b8', 0.92, 0.2)
  const wood = useWood('#6e5238', 0.8)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  return (
    <group position={position} name="McLeod gauge (educational model)">
      <Block at={[0, 0.02, 0]} size={[0.22, 0.04, 0.12]} color="#5a4a38" />
      {/* backing board */}
      <mesh position={[0, 0.34, -0.04]} material={wood} castShadow>
        <boxGeometry args={[0.26, 0.6, 0.02]} />
      </mesh>
      {/* side-arm from the vacuum line */}
      <mesh position={[0, 0.6, 0]} material={glass}>
        <cylinderGeometry args={[0.009, 0.009, 0.22, 10]} />
      </mesh>
      <mesh position={[0, 0.6, -0.11]} material={brass}>
        <cylinderGeometry args={[0.013, 0.013, 0.04, 10]} />
      </mesh>
      {/* reservoir bulb */}
      <mesh position={[0, 0.38, 0]} material={glass} castShadow>
        <sphereGeometry args={[0.052, 20, 14]} />
      </mesh>
      {/* closed measuring capillary + open comparison capillary */}
      <mesh position={[-0.034, 0.5, 0]} material={glass}>
        <cylinderGeometry args={[0.0045, 0.0045, 0.2, 8]} />
      </mesh>
      <mesh position={[0.034, 0.5, 0]} material={glass}>
        <cylinderGeometry args={[0.0045, 0.0045, 0.2, 8]} />
      </mesh>
      {/* mercury: reservoir column + the raised thread in the closed capillary */}
      <mesh position={[0, 0.3, 0]} material={mercury}>
        <cylinderGeometry args={[0.008, 0.008, 0.12, 8]} />
      </mesh>
      <mesh position={[-0.034, 0.47, 0]} material={mercury}>
        <cylinderGeometry args={[0.0032, 0.0032, 0.1, 8]} />
      </mesh>
      <mesh position={[0.034, 0.44, 0]} material={mercury}>
        <cylinderGeometry args={[0.0032, 0.0032, 0.04, 8]} />
      </mesh>
      {/* painted scale card behind the capillaries */}
      <BenchLabel lines={LABELS.mcleod} w={0.14} h={0.045} at={[0, 0.11, 0.012]} tilt={0} />
    </group>
  )
}

// ── Liquid-air cold trap ─────────────────────────────────────

export function LiquidAirTrap({ position }: { position: [number, number, number] }) {
  const glass = useJarGlass('#e4ece8')
  const silvered = useMetal('#c8c4b8', 0.9, 0.3)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const frost = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e9f0f2', roughness: 0.55, transparent: true, opacity: 0.72 }),
    [],
  )
  const mistTex = useMemo(
    () => makeRadialGlowTexture('rgba(230,240,250,0.55)', 'rgba(200,220,240,0.22)', 'rgba(180,200,220,0)'),
    [],
  )
  const mistMat = useMemo(
    () => new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0, depthWrite: false }),
    [mistTex],
  )
  const mist = useRef<THREE.Group>(null)
  const k = useRef(0)
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    k.current = damp(k.current, motionPref.reduced ? 0 : 1, 1.5, dt)
    mistMat.opacity = 0.5 * k.current * (0.8 + 0.2 * Math.sin(clock.elapsedTime * 0.9))
    if (mist.current) mist.current.position.y = 0.62 + Math.sin(clock.elapsedTime * 0.6) * 0.03
  })
  // the glow sprite textures come from the shared scene-texture cache and are never disposed here
  useEffect(
    () => () => {
      frost.dispose()
      mistMat.dispose()
    },
    [frost, mistMat],
  )
  return (
    <group position={position} name="Liquid-air cold trap (educational model)">
      <Block at={[0, 0.02, 0]} size={[0.2, 0.04, 0.16]} color="#5a4a38" />
      {/* silvered Dewar vessel */}
      <mesh position={[0, 0.19, 0]} material={silvered} castShadow>
        <cylinderGeometry args={[0.075, 0.065, 0.3, 18]} />
      </mesh>
      {/* frost band at the liquid-air level */}
      <mesh position={[0, 0.14, 0]} material={frost}>
        <cylinderGeometry args={[0.077, 0.071, 0.12, 18, 1, true]} />
      </mesh>
      {/* Dewar rim */}
      <mesh position={[0, 0.345, 0]} material={brass}>
        <cylinderGeometry args={[0.08, 0.08, 0.014, 18]} />
      </mesh>
      {/* glass cold trap sitting in the Dewar mouth: U-bend + two legs */}
      <mesh position={[-0.03, 0.46, 0]} material={glass}>
        <cylinderGeometry args={[0.009, 0.009, 0.22, 10]} />
      </mesh>
      <mesh position={[0.03, 0.46, 0]} material={glass}>
        <cylinderGeometry args={[0.009, 0.009, 0.22, 10]} />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[0, 0, Math.PI]} material={glass}>
        <torusGeometry args={[0.03, 0.009, 8, 14, Math.PI]} />
      </mesh>
      {/* line out to the pump */}
      <mesh position={[0.03, 0.57, 0]} material={brass}>
        <cylinderGeometry args={[0.013, 0.013, 0.04, 10]} />
      </mesh>
      <group ref={mist} position={[0, 0.62, 0]}>
        <sprite material={mistMat} scale={[0.5, 0.3, 1]} />
      </group>
      <BenchLabel lines={LABELS.trap} w={0.14} h={0.045} at={[0, 0.09, 0.085]} tilt={0} />
    </group>
  )
}

// ── Copper-turnings O₂ scrubber ──────────────────────────────

export function CopperScrubber({ position }: { position: [number, number, number] }) {
  const glass = useJarGlass('#e8efe8')
  const copper = useMetal('#a2603a', 0.75, 0.45)
  const steel = useMetal('#4a4a46', 0.6, 0.5)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const burner = useRef<THREE.PointLight>(null)
  const flame = useRef<THREE.Mesh>(null)
  const rnd = useMemo(() => {
    let a = 1913
    return () => {
      a = (a * 9301 + 49297) % 233280
      return a / 233280
    }
  }, [])
  const turnings = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        pos: [(-0.08 + (i / 17) * 0.16) as number, 0.31 + (rnd() - 0.5) * 0.03, (rnd() - 0.5) * 0.03] as [number, number, number],
        rot: [rnd() * Math.PI, rnd() * Math.PI, 0] as [number, number, number],
        r: 0.008 + rnd() * 0.006,
      })),
    [rnd],
  )
  useFrame(({ clock }) => {
    if (flame.current && !motionPref.reduced) {
      const f = 1 + Math.sin(clock.elapsedTime * 11) * 0.08
      flame.current.scale.set(f, 1 + Math.sin(clock.elapsedTime * 9) * 0.12, f)
    }
    if (burner.current) burner.current.intensity = 0.35 + Math.sin(clock.elapsedTime * 7) * 0.05
  })
  return (
    <group position={position} name="Copper-turnings O₂ scrubber (educational model)">
      <Block at={[0, 0.02, 0]} size={[0.36, 0.04, 0.14]} color="#5a4a38" />
      {/* iron stand with a clamp holding the tube */}
      <Block at={[-0.15, 0.17, -0.04]} size={[0.02, 0.3, 0.02]} color="#3f3d3a" />
      <Block at={[-0.15, 0.31, 0.0]} size={[0.06, 0.016, 0.016]} color="#3f3d3a" />
      {/* horizontal glass tube */}
      <mesh position={[0, 0.31, 0]} rotation={[0, 0, Math.PI / 2]} material={glass} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.3, 14, 1, true]} />
      </mesh>
      {/* copper turnings inside */}
      {turnings.map((t, i) => (
        <mesh key={i} position={t.pos} rotation={t.rot} material={copper}>
          <torusGeometry args={[t.r, 0.0025, 6, 10]} />
        </mesh>
      ))}
      {/* brass end caps + gas in/out nipples */}
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 0.31, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}>
          <cylinderGeometry args={[0.026, 0.026, 0.03, 14]} />
        </mesh>
      ))}
      <mesh position={[-0.2, 0.31, 0]} rotation={[0, 0, Math.PI / 2]} material={steel}>
        <cylinderGeometry args={[0.007, 0.007, 0.06, 8]} />
      </mesh>
      <mesh position={[0.2, 0.31, 0]} rotation={[0, 0, Math.PI / 2]} material={steel}>
        <cylinderGeometry args={[0.007, 0.007, 0.06, 8]} />
      </mesh>
      {/* fish-tail burner under the tube */}
      <Block at={[0, 0.1, 0]} size={[0.03, 0.12, 0.03]} color="#3f3d3a" />
      <Block at={[0.0, 0.04, 0]} size={[0.08, 0.012, 0.08]} color="#3f3d3a" />
      <mesh ref={flame} position={[0, 0.19, 0]}>
        <coneGeometry args={[0.012, 0.07, 8]} />
        <meshBasicMaterial color="#8fc5ff" transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <pointLight ref={burner} position={[0, 0.2, 0]} color="#86b8ff" intensity={0.35} distance={0.6} />
      <BenchLabel lines={LABELS.scrubber} w={0.18} h={0.045} at={[0.03, 0.075, 0.08]} tilt={0} />
    </group>
  )
}

// ── Mazda B vs Mazda C comparison rack ───────────────────────

/** A pear-shaped Mazda envelope: blackened vacuum (B) or clear nitrogen (C). */
function MazdaLamp({ blackened, lit, k, watts }: { blackened: boolean; lit: boolean; k: RefObject<number>; watts: number }) {
  const glass = useJarGlass(blackened ? '#b8ac96' : '#eef3ee')
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const soot = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#3a3028', transparent: true, opacity: 0.5, depthWrite: false }),
    [],
  )
  const filament = useRef<THREE.MeshStandardMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const glowTex = useMemo(
    () => makeRadialGlowTexture('rgba(255,240,210,1)', 'rgba(255,190,110,0.4)', 'rgba(255,150,60,0)'),
    [],
  )
  const glowMat = useMemo(
    () => new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false }),
    [glowTex],
  )
  useEffect(
    () => () => {
      soot.dispose()
      glowMat.dispose()
    },
    [soot, glowMat],
  )
  useFrame(({ clock }) => {
    const on = lit ? (k.current ?? 0) : 0
    const flicker = motionPref.reduced ? 1 : 1 + Math.sin(clock.elapsedTime * 6.1 + watts) * 0.02
    glowMat.opacity = 0.85 * on * flicker
    if (light.current) {
      light.current.intensity = 2.4 * on * flicker
      light.current.visible = light.current.intensity > 0.01
    }
    if (filament.current) filament.current.emissiveIntensity = 3 * on * flicker
  })
  return (
    <group>
      {/* brass socket on the board */}
      <mesh position={[0, 0.06, 0]} material={brass}>
        <cylinderGeometry args={[0.03, 0.03, 0.07, 12]} />
      </mesh>
      {/* pear envelope */}
      <mesh position={[0, 0.2, 0]} material={glass} castShadow>
        <sphereGeometry args={[0.075, 22, 16]} />
      </mesh>
      <mesh position={[0, 0.12, 0]} material={glass}>
        <cylinderGeometry args={[0.03, 0.045, 0.06, 14]} />
      </mesh>
      {/* blackening veil (Mazda B, vacuum) */}
      {blackened && (
        <mesh position={[0, 0.2, 0]} material={soot}>
          <sphereGeometry args={[0.072, 18, 14]} />
        </mesh>
      )}
      {/* filament: straight (B) or single-helix coil held low (C) */}
      <mesh position={[0, blackened ? 0.2 : 0.18, 0]}>
        {blackened ? (
          <torusGeometry args={[0.028, 0.003, 6, 20, Math.PI]} />
        ) : (
          <torusGeometry args={[0.02, 0.003, 8, 26]} />
        )}
        <meshStandardMaterial ref={filament} color="#8a8d92" emissive="#ffcf8a" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <sprite position={[0, 0.2, 0]} material={glowMat} scale={[0.6, 0.6, 1]} />
      <pointLight ref={light} position={[0, 0.2, 0]} color="#ffd9a8" intensity={0} distance={2.2} decay={1.8} />
    </group>
  )
}

/** Wooden rack: Mazda B (vacuum, aged) on the left, Mazda C (nitrogen, clear) on the right. */
export function MazdaComparisonRack({ position, rotation = 0, night }: { position: [number, number, number]; rotation?: number; night: boolean }) {
  const wood = useWood('#6e5238', 0.8)
  const k = useRef(0)
  useFrame((_, rawDt) => {
    // the Mazda C burns while the visitor has the lamps on (night) — the B never does
    k.current = damp(k.current, night ? 1 : 0, 2.2, Math.min(rawDt, 0.1))
  })
  return (
    <group position={position} rotation={[0, rotation, 0]} name="Mazda B vs Mazda C comparison rack">
      {/* board */}
      <mesh position={[0, 0.0, 0]} material={wood} castShadow>
        <boxGeometry args={[0.62, 0.04, 0.26]} />
      </mesh>
      <mesh position={[0, 0.16, -0.1]} material={wood}>
        <boxGeometry args={[0.62, 0.32, 0.02]} />
      </mesh>
      <MazdaLamp blackened lit={false} k={k} watts={60} />
      <group position={[0.34, 0, 0]}>
        <MazdaLamp blackened={false} lit k={k} watts={100} />
      </group>
      <BenchLabel lines={LABELS.mazdaB} w={0.2} h={0.055} at={[-0.02, 0.1, 0.14]} tilt={-0.35} />
      <BenchLabel lines={LABELS.mazdaC} w={0.2} h={0.055} at={[0.32, 0.1, 0.14]} tilt={-0.35} />
    </group>
  )
}
