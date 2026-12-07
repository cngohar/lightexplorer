'use client'

/**
 * Station A+B — filament preparation & forming (§6A): tungsten powder
 * jar, binder bottle, mortar & pestle, assay balance, sample trays,
 * the die press and the working notebooks.
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import {
  getMoteGeometry,
  stepBallisticBody,
  stepDampedSpring,
  triggerAirStir,
  type BallisticBody,
} from '@/lib/particle-physics'
import { useWood, useMetal, useTiledWood, usePasteMaterial, useJarGlass, WireBetween } from './shared'
import { steelTexture } from '../period-textures'

const { damp } = MathUtils
const prepDummy = new THREE.Object3D()

function makeJarLabelTexture(line1: string, line2 = '') {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#efe4c8'
  ctx.fillRect(0, 0, 192, 128)
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(120,90,40,${0.02 + Math.random() * 0.03})`
    ctx.fillRect(Math.random() * 192, Math.random() * 128, 2, 2)
  }
  // double rule border like the engraved-label style of the era
  ctx.strokeStyle = '#4a3a24'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, 176, 112)
  ctx.lineWidth = 1.5
  ctx.strokeRect(16, 16, 160, 96)
  ctx.fillStyle = '#332a1c'
  ctx.textAlign = 'center'
  if (line2) {
    ctx.font = 'bold 30px Georgia, serif'
    ctx.fillText(line1, 96, 62)
    ctx.font = 'bold 24px Georgia, serif'
    ctx.fillText(line2, 96, 96)
  } else {
    ctx.font = 'bold 27px Georgia, serif'
    ctx.fillText(line1, 96, 74)
  }
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
// ── Station A — filament preparation (§6A) ───────────────────

/** Tungsten powder jar — modeled after period apothecary reagent jars
 *  (reference photo): straight glass body, flared neck, ground-glass
 *  stopper with knob, and a paper label facing the room. */
export function PowderJar() {
  const quality = useQualityRank()
  const seg = quality === 0 ? 12 : quality === 1 ? 18 : 28
  const glass = useJarGlass('#d4dee0')
  const powder = useMetal('#4a4a4e', 0.6, 0.6)
  const label = useMemo(() => makeJarLabelTexture('WOLFRAM', 'POR'), [])
  const labelMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: label, roughness: 0.85 }),
    [label],
  )
  return (
    <group position={[-3.13, 0, -0.99]} rotation={[0, 0.62, 0]}>
      {/* body */}
      <mesh position={[0, 1.09, 0]} material={glass} castShadow>
        <cylinderGeometry args={[0.071, 0.074, 0.17, seg]} />
      </mesh>
      {/* shoulder into the neck */}
      <mesh position={[0, 1.185, 0]} material={glass}>
        <cylinderGeometry args={[0.034, 0.071, 0.035, seg]} />
      </mesh>
      {/* neck + flared lip */}
      <mesh position={[0, 1.208, 0]} material={glass}>
        <cylinderGeometry args={[0.034, 0.034, 0.016, seg]} />
      </mesh>
      <mesh position={[0, 1.219, 0]} material={glass}>
        <cylinderGeometry args={[0.047, 0.036, 0.009, seg]} />
      </mesh>
      {/* ground-glass stopper with rounded knob */}
      <mesh position={[0, 1.229, 0]} material={glass}>
        <cylinderGeometry args={[0.028, 0.031, 0.026, Math.max(10, seg - 4)]} />
      </mesh>
      <mesh position={[0, 1.252, 0]} scale={[1, 0.8, 1]} material={glass}>
        <sphereGeometry args={[0.019, Math.max(10, seg - 4), 10]} />
      </mesh>
      {/* tungsten powder fill, mounded */}
      <mesh position={[0, 1.062, 0]} material={powder}>
        <cylinderGeometry args={[0.062, 0.064, 0.1, seg]} />
      </mesh>
      <mesh position={[0, 1.108, 0]} material={powder}>
        <sphereGeometry args={[0.062, seg, 8, 0, Math.PI * 2, 0, Math.PI * 0.38]} />
      </mesh>
      {/* paper label facing the room */}
      <mesh position={[0, 1.095, 0.0725]} material={labelMat}>
        <planeGeometry args={[0.088, 0.058]} />
      </mesh>
    </group>
  )
}

/** Binder bottle (reference: period reagent bottle with cork) — the wet
 *  half of the paste work. The dry mixing happens in the mortar (below). */
export function BinderStation() {
  const quality = useQualityRank()
  const seg = quality === 0 ? 10 : quality === 1 ? 16 : 24
  const glass = useJarGlass('#d8e2e2')
  const cork = useWood('#b09060', 0.8)
  // amber binder liquid sitting in the bottle
  const liquid = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#a06a24',
        roughness: 0.25,
        metalness: 0.05,
        transparent: true,
        opacity: 0.62,
      }),
    [],
  )
  return (
    <group position={[-2.68, 0, -0.66]} rotation={[0, 0.5, 0]}>
      {/* binder bottle */}
      <mesh position={[0, 1.09, 0]} material={glass} castShadow>
        <cylinderGeometry args={[0.05, 0.055, 0.16, seg]} />
      </mesh>
      <mesh position={[0, 1.062, 0]} material={liquid}>
        <cylinderGeometry args={[0.043, 0.048, 0.09, seg]} />
      </mesh>
      {quality >= 1 && (
        <mesh position={[0, 1.108, 0]} rotation={[Math.PI / 2, 0, 0]} material={liquid}>
          <torusGeometry args={[0.041, 0.0025, 6, seg]} />
        </mesh>
      )}
      <mesh position={[0, 1.185, 0]} material={cork}>
        <cylinderGeometry args={[0.028, 0.028, 0.035, Math.max(8, seg - 4)]} />
      </mesh>
      {/* a drop of binder ran down the side */}
      <mesh position={[0.041, 1.03, 0.012]} material={liquid}>
        <boxGeometry args={[0.006, 0.05, 0.006]} />
      </mesh>
    </group>
  )
}

/** Porcelain mortar + pestle (reference photo: glazed bowl with a
 *  pouring lip, round-ended pestle resting against the rim) — the tool
 *  the tungsten powder and binder were actually worked together in. */
export function MortarPestle() {
  const quality = useQualityRank()
  const seg = quality === 0 ? 14 : quality === 1 ? 22 : 32
  const dustCount = quality === 0 ? 0 : quality === 1 ? 5 : 12
  const buildActive = useExplorer((s) => s.buildActive)
  const buildStep = useExplorer((s) => s.buildStep)
  const porcelain = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efece2',
        roughness: 0.32,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const paste = usePasteMaterial()
  const dustGeo = useMemo(() => (quality >= 1 ? getMoteGeometry(quality) : null), [quality])
  const dustMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6b6d72',
        roughness: 0.85,
        metalness: 0.25,
        transparent: true,
        opacity: 0.82,
      }),
    [],
  )
  const dustRef = useRef<THREE.InstancedMesh>(null!)
  const pestleRef = useRef<THREE.Group>(null!)
  const grindEnergy = useRef(0)
  const pool = useMemo(
    () => ({
      bodies: Array.from({ length: 12 }, (): BallisticBody => ({
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        bounces: 0,
      })),
      life: new Float32Array(12),
      maxLife: new Float32Array(12),
      seed: 17,
    }),
    [],
  )

  const spawnPowderBurst = (power: number) => {
    for (let i = 0; i < dustCount; i++) {
      pool.seed = (Math.imul(pool.seed, 1664525) + 1013904223) >>> 0
      const a = (pool.seed / 4294967296) * Math.PI * 2
      pool.seed = (Math.imul(pool.seed, 1664525) + 1013904223) >>> 0
      const r = 0.008 + (pool.seed / 4294967296) * 0.032
      pool.bodies[i] = {
        x: Math.cos(a) * r * 0.4,
        y: 1.074,
        z: Math.sin(a) * r * 0.4,
        vx: Math.cos(a) * (0.06 + (i % 4) * 0.025) * power,
        vy: (0.18 + (i % 5) * 0.045) * power,
        vz: Math.sin(a) * (0.06 + (i % 3) * 0.025) * power,
        bounces: 0,
      }
      pool.maxLife[i] = 0.65 + (i % 4) * 0.14
      pool.life[i] = pool.maxLife[i]
    }
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const grinding = (buildActive && buildStep === 0) || grindEnergy.current > 0.03
    grindEnergy.current = Math.max(0, grindEnergy.current - dt * 0.55)
    if (pestleRef.current) {
      if (grinding && !motionPref.reduced) {
        const amp = Math.max(grindEnergy.current, buildActive && buildStep === 0 ? 0.55 : 0)
        const ang = clock.elapsedTime * 5.2
        pestleRef.current.position.x = -0.028 + Math.cos(ang) * 0.018 * amp
        pestleRef.current.position.z = 0.014 + Math.sin(ang) * 0.018 * amp
        pestleRef.current.rotation.z = 0.62 - Math.cos(ang) * 0.16 * amp
        pestleRef.current.rotation.x = Math.sin(ang) * 0.14 * amp
      } else {
        pestleRef.current.position.x = damp(pestleRef.current.position.x, -0.028, 7, dt)
        pestleRef.current.position.z = damp(pestleRef.current.position.z, 0.014, 7, dt)
        pestleRef.current.rotation.z = damp(pestleRef.current.rotation.z, 0.62, 7, dt)
        pestleRef.current.rotation.x = damp(pestleRef.current.rotation.x, 0, 7, dt)
      }
    }
    if (dustRef.current && dustCount > 0) {
      let maxOpacity = 0
      for (let i = 0; i < dustCount; i++) {
        if (pool.life[i] > 0) {
          pool.life[i] -= dt
          stepBallisticBody(pool.bodies[i], dt, {
            gravity: 0.72,
            drag: 2.2,
            floorY: 1.072,
            wallRadius: 0.075,
            wallCenterY: 1.08,
            restitution: 0.25,
            maxBounces: 1,
          })
          const k = Math.max(0, pool.life[i] / pool.maxLife[i])
          maxOpacity = Math.max(maxOpacity, k)
          const b = pool.bodies[i]
          prepDummy.position.set(b.x, b.y, b.z)
          prepDummy.rotation.set(i + clock.elapsedTime * 3, i * 0.7, 0)
          prepDummy.scale.setScalar((0.0022 + (i % 3) * 0.0007) * (0.4 + k * 0.6))
        } else {
          prepDummy.position.set(0, -10, 0)
          prepDummy.scale.setScalar(0.0001)
        }
        prepDummy.updateMatrix()
        dustRef.current.setMatrixAt(i, prepDummy.matrix)
      }
      dustMat.opacity = maxOpacity * 0.85
      dustRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group
      position={[-3.0, 0, -0.52]}
      rotation={[0, 0.5, 0]}
      onPointerDown={(e) => {
        e.stopPropagation()
        grindEnergy.current = 1
        triggerAirStir(-3.0, 1.12, -0.52, 0.85)
        if (dustCount > 0 && !motionPref.reduced) spawnPowderBurst(1)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setSceneCursor(e, 'pointer')
      }}
      onPointerOut={(e) => setSceneCursor(e, 'grab')}
    >
      {/* bowl — squat hemisphere with a thick rim */}
      <mesh position={[0, 1.045, 0]} material={porcelain} castShadow>
        <sphereGeometry args={[0.095, seg, 14, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.56]} />
      </mesh>
      <mesh position={[0, 1.078, 0]} rotation={[Math.PI / 2, 0, 0]} material={porcelain}>
        <torusGeometry args={[0.082, 0.011, 10, seg]} />
      </mesh>
      {/* foot ring */}
      <mesh position={[0, 1.006, 0]} material={porcelain}>
        <torusGeometry args={[0.03, 0.008, 8, Math.max(12, seg - 4)]} />
      </mesh>
      {/* pouring lip on the rim */}
      <mesh position={[0.088, 1.076, 0]} rotation={[0, 0, -0.5]} material={porcelain}>
        <cylinderGeometry args={[0.002, 0.016, 0.045, 10]} />
      </mesh>
      {/* pestle leaning in the bowl, head up against the rim */}
      <group ref={pestleRef} position={[-0.028, 1.1, 0.014]} rotation={[0, 0, 0.62]}>
        <mesh position={[0, 0.045, 0]} material={porcelain} castShadow>
          <cylinderGeometry args={[0.011, 0.014, 0.13, 12]} />
        </mesh>
        <mesh position={[0, 0.115, 0]} material={porcelain}>
          <sphereGeometry args={[0.016, 12, 10]} />
        </mesh>
        <mesh position={[0, -0.014, 0]} material={porcelain}>
          <sphereGeometry args={[0.013, 10, 8]} />
        </mesh>
      </group>
      {/* grey paste smear inside */}
      <mesh position={[0, 1.072, 0.03]} rotation={[-0.5, 0, 0]} material={paste}>
        <circleGeometry args={[0.03, 14]} />
      </mesh>
      {dustGeo && dustCount > 0 && (
        <instancedMesh ref={dustRef} args={[dustGeo, dustMat, dustCount]} frustumCulled={false} />
      )}
    </group>
  )
}

/** Two-pan counter balance (§6A) — modeled after the antique reference
 *  photo: dark plinth base with feet, ornate center frame with finial,
 *  beam across the top, and TWO WIDE SHALLOW PANS RESTING ON TOP of the
 *  beam ends, held square by tie-rods down to guide pins (the classic
 *  workbench scale — the old floating-pans version is gone). */
export function Balance() {
  const quality = useQualityRank()
  const seg = quality === 0 ? 14 : quality === 1 ? 22 : 30
  const brass = useMetal('#b08d57', 0.85, 0.34)
  const brassDark = useMetal('#8a6a3a', 0.8, 0.42)
  const iron = useMetal('#26221d', 0.55, 0.55)
  const pasteMat = usePasteMaterial()
  const PAN_X = 0.135
  const beamRef = useRef<THREE.Group>(null!)
  const panLRef = useRef<THREE.Group>(null!)
  const panRRef = useRef<THREE.Group>(null!)
  const spring = useRef({ value: -0.015, velocity: 0 })
  const dir = useRef(1)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const tilt = motionPref.reduced ? 0 : stepDampedSpring(spring.current, -0.012, 36, 2.2, dt)
    if (beamRef.current) beamRef.current.rotation.z = tilt
    const dx = PAN_X * Math.cos(tilt)
    const dy = PAN_X * Math.sin(tilt)
    if (panLRef.current) panLRef.current.position.set(-dx, 1.15 - dy, 0)
    if (panRRef.current) panRRef.current.position.set(dx, 1.15 + dy, 0)
  })

  return (
    <group
      position={[-3.38, 0, -0.32]}
      rotation={[0, 0.5, 0]}
      onPointerDown={(e) => {
        e.stopPropagation()
        dir.current *= -1
        spring.current.velocity += 1.35 * dir.current
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setSceneCursor(e, 'pointer')
      }}
      onPointerOut={(e) => setSceneCursor(e, 'grab')}
    >
      {/* plinth base + top plate + four feet */}
      <mesh position={[0, 1.023, 0]} material={iron} castShadow>
        <boxGeometry args={[0.36, 0.03, 0.19]} />
      </mesh>
      <mesh position={[0, 1.045, 0]} material={iron}>
        <boxGeometry args={[0.32, 0.016, 0.16]} />
      </mesh>
      {[
        [-0.15, -0.075],
        [0.15, -0.075],
        [-0.15, 0.075],
        [0.15, 0.075],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.004, z]} material={iron}>
          <cylinderGeometry args={[0.013, 0.016, 0.012, 10]} />
        </mesh>
      ))}
      {/* center frame: two splayed cheeks + column + finial pivot */}
      {[-0.03, 0.03].map((x, i) => (
        <mesh key={i} position={[x, 1.09, 0]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]} material={iron}>
          <boxGeometry args={[0.012, 0.095, 0.034]} />
        </mesh>
      ))}
      <mesh position={[0, 1.126, 0]} material={iron}>
        <boxGeometry args={[0.052, 0.012, 0.03]} />
      </mesh>
      <mesh position={[0, 1.148, 0]} material={brassDark}>
        <sphereGeometry args={[0.01, 10, 8]} />
      </mesh>
      {/* pivoted brass beam */}
      <group ref={beamRef} position={[0, 1.136, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={brass} castShadow>
          <cylinderGeometry args={[0.006, 0.006, 0.31, 10]} />
        </mesh>
        {[-PAN_X, PAN_X].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} material={brassDark}>
            <sphereGeometry args={[0.0085, 10, 8]} />
          </mesh>
        ))}
        {[-PAN_X, PAN_X].map((x, i) => (
          <mesh key={`n${i}`} position={[x, 0.014, 0]} material={brassDark}>
            <cylinderGeometry args={[0.0012, 0.0012, 0.022, 6]} />
          </mesh>
        ))}
      </group>
      {/* tie rods: beam ends down to the guide pins (keeps pans square) */}
      {[-PAN_X, PAN_X].map((x, i) => (
        <WireBetween
          key={`t${i}`}
          a={[x, 1.128, 0.024]}
          b={[x * 0.72, 1.052, 0.024]}
          radius={0.0026}
          material={brassDark}
        />
      ))}
      {[-PAN_X, PAN_X].map((x, i) => (
        <WireBetween
          key={`u${i}`}
          a={[x, 1.128, -0.024]}
          b={[x * 0.72, 1.052, -0.024]}
          radius={0.0026}
          material={brassDark}
        />
      ))}
      {[-PAN_X * 0.72, PAN_X * 0.72].map((x, i) => (
        <mesh key={`p${i}`} position={[x, 1.056, 0]} material={brassDark}>
          <cylinderGeometry args={[0.008, 0.008, 0.014, 8]} />
        </mesh>
      ))}
      {/* left pan + brass weights (stays level while riding the beam) */}
      <group ref={panLRef} position={[-PAN_X, 1.15, 0]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.056, 0.05, 0.008, seg]} />
        </mesh>
        <mesh position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassDark}>
          <torusGeometry args={[0.055, 0.0028, 6, seg]} />
        </mesh>
        <mesh position={[-0.008, 0.012, 0.004]} material={brassDark} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.012, 12]} />
        </mesh>
        <mesh position={[0.012, 0.01, -0.006]} material={brassDark} castShadow>
          <cylinderGeometry args={[0.007, 0.007, 0.009, 12]} />
        </mesh>
      </group>
      {/* right pan + weighed tungsten powder heap */}
      <group ref={panRRef} position={[PAN_X, 1.15, 0]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.056, 0.05, 0.008, seg]} />
        </mesh>
        <mesh position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassDark}>
          <torusGeometry args={[0.055, 0.0028, 6, seg]} />
        </mesh>
        <mesh position={[0, 0.007, 0]} scale={[1, 0.5, 1]} material={pasteMat}>
          <sphereGeometry args={[0.02, 10, 8]} />
        </mesh>
      </group>
    </group>
  )
}

/** Sample trays with tiny brittle rod samples (§6A). */
export function SampleTrays() {
  const tray = useWood('#c9b28a', 0.85)
  const rod = useMetal('#6a6d72', 0.9, 0.32)
  return (
    <group position={[-2.38, 0, -1.0]} rotation={[0, 0.5, 0]}>
      {[0, 1].map((i) => (
        <group key={i} position={[i * 0.26 - 0.13, 1.02, i * 0.1]}>
          <mesh position={[0, 0.012, 0]} material={tray} castShadow>
            <boxGeometry args={[0.22, 0.02, 0.12]} />
          </mesh>
          {[-0.06, -0.015, 0.03].map((x, j) => (
            <mesh
              key={j}
              position={[x, 0.028, 0]}
              rotation={[0, 0, (j - 1) * 0.06]}
              material={rod}
            >
              <cylinderGeometry args={[0.0035, 0.0035, 0.09, 6]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** Forming station — the die press (§6B, §14 stage 3). The lever pumps
 *  and a thin paste thread slowly extrudes from the die while the FORM
 *  stage plays: "shaped into a fine filament form" made visible. */
export function DiePress() {
  const quality = useQualityRank()
  const fleckCount = quality === 0 ? 0 : quality === 1 ? 4 : 8
  const steelTex = useMemo(() => steelTexture(9), [])
  const body = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c8ccd2',
        metalness: 0.75,
        roughness: 0.48,
        map: steelTex,
      }),
    [steelTex],
  )
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const lever = useMetal('#3a3f45', 0.6, 0.5)
  const ceramic = useWood('#e8e2d2', 0.6)
  const pasteMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3f3a34', roughness: 0.75, metalness: 0.05 }),
    [],
  )
  const fleckGeo = useMemo(() => (quality >= 1 ? getMoteGeometry(quality) : null), [quality])
  const buildStep = useExplorer((s) => s.buildStep)
  const buildActive = useExplorer((s) => s.buildActive)
  const arm = useRef<THREE.Group>(null!)
  const thread = useRef<THREE.Mesh>(null!)
  const fleckRef = useRef<THREE.InstancedMesh>(null!)
  const pumpBoost = useRef(0)
  const flecks = useMemo(
    () =>
      Array.from({ length: 8 }, (): BallisticBody => ({
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        bounces: 0,
      })),
    [],
  )
  const fleckLife = useMemo(() => new Float32Array(8), [])
  const nextDrop = useRef(0)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    // The lever pumps while the FORM stage plays or when manually pressed.
    pumpBoost.current = Math.max(0, pumpBoost.current - dt * 0.9)
    const active = (buildActive && buildStep === 2) || pumpBoost.current > 0.04
    const t = clock.elapsedTime
    const target = active ? Math.sin(t * 5) * 0.22 - 0.08 - pumpBoost.current * 0.24 : 0
    if (arm.current) arm.current.rotation.z = damp(arm.current.rotation.z, target, 6, dt)
    // paste thread extrudes horizontally toward the catch dish
    const len = active ? 0.02 + (Math.sin(t * 1.5) * 0.5 + 0.5) * 0.07 : 0
    if (thread.current) {
      thread.current.scale.y = Math.max(0.001, len)
      thread.current.position.z = 0.1325 + len / 2
      thread.current.visible = len > 0.002
    }
    if (fleckRef.current && fleckCount > 0) {
      if (active && !motionPref.reduced) {
        nextDrop.current -= dt
        if (nextDrop.current <= 0) {
          nextDrop.current = 0.22
          const slot = Math.floor((t * 10) % fleckCount)
          flecks[slot] = {
            x: (Math.sin(t * 13 + slot) * 0.5) * 0.008,
            y: 1.05,
            z: 0.135 + len,
            vx: Math.sin(t * 7 + slot) * 0.04,
            vy: 0.04,
            vz: 0.07 + (slot % 3) * 0.02,
            bounces: 0,
          }
          fleckLife[slot] = 0.85
        }
      }
      for (let i = 0; i < fleckCount; i++) {
        if (fleckLife[i] > 0) {
          fleckLife[i] -= dt
          stepBallisticBody(flecks[i], dt, {
            gravity: 2.2,
            drag: 1.2,
            floorY: 1.028,
            restitution: 0.22,
            maxBounces: 1,
          })
          const f = flecks[i]
          prepDummy.position.set(f.x, f.y, f.z)
          prepDummy.rotation.set(i + t * 2, i, 0)
          prepDummy.scale.setScalar(0.0028 * Math.min(1, fleckLife[i] * 2.2))
        } else {
          prepDummy.position.set(0, -10, 0)
          prepDummy.scale.setScalar(0.0001)
        }
        prepDummy.updateMatrix()
        fleckRef.current.setMatrixAt(i, prepDummy.matrix)
      }
      fleckRef.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <group
      position={[-2.21, 0, -0.91]}
      rotation={[0, 0.5, 0]}
      onPointerDown={(e) => {
        e.stopPropagation()
        pumpBoost.current = 1
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setSceneCursor(e, 'pointer')
      }}
      onPointerOut={(e) => setSceneCursor(e, 'grab')}
    >
      <mesh position={[0, 1.06, 0]} material={body} castShadow>
        <boxGeometry args={[0.26, 0.16, 0.2]} />
      </mesh>
      <mesh position={[0, 1.16, 0]} material={brass}>
        <cylinderGeometry args={[0.03, 0.04, 0.08, 14]} />
      </mesh>
      <group ref={arm} position={[0.12, 1.2, 0]}>
        <mesh position={[0.14, 0, 0]} material={lever} castShadow>
          <boxGeometry args={[0.3, 0.025, 0.03]} />
        </mesh>
        <mesh position={[-0.01, 0.0, 0]} material={brass}>
          <sphereGeometry args={[0.02, 10, 8]} />
        </mesh>
      </group>
      {/* die nozzle — mid-face, extruding horizontally toward the dish */}
      <mesh position={[0, 1.05, 0.115]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
        <cylinderGeometry args={[0.012, 0.02, 0.035, 12]} />
      </mesh>
      {/* extruding paste thread (scale-animated during FORM) */}
      <mesh
        ref={thread}
        position={[0, 1.05, 0.14]}
        rotation={[Math.PI / 2, 0, 0]}
        material={pasteMat}
        visible={false}
      >
        <cylinderGeometry args={[0.0038, 0.0038, 1, 8]} />
      </mesh>
      {fleckGeo && fleckCount > 0 && (
        <instancedMesh ref={fleckRef} args={[fleckGeo, pasteMat, fleckCount]} frustumCulled={false} />
      )}
      {/* catch dish with a coiled paste strand, ready for the furnace */}
      <group position={[0.02, 0, 0.25]} rotation={[0, -0.3, 0]}>
        <mesh position={[0, 1.015, 0]} material={ceramic} castShadow>
          <cylinderGeometry args={[0.058, 0.048, 0.02, 18]} />
        </mesh>
        <mesh position={[0, 1.031, 0]} rotation={[Math.PI / 2, 0, 0]} material={pasteMat}>
          <torusGeometry args={[0.032, 0.005, 8, 24]} />
        </mesh>
        <mesh position={[0, 1.033, 0]} rotation={[Math.PI / 2, 0, 0.6]} material={pasteMat}>
          <torusGeometry args={[0.02, 0.0045, 8, 20]} />
        </mesh>
      </group>
    </group>
  )
}

/** Labels + workshop notebook (§6A). */
export function PrepNotebooks() {
  const paper = useWood('#efe6ce', 0.85)
  const cover = useWood('#6a4a2a', 0.8, useTiledWood('#6a4a2a', '#46301a', 23, 1, 1))
  return (
    <group position={[-2.44, 0, -1.12]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 1.015, 0]} rotation={[0, 0.3, 0]} material={cover} castShadow>
        <boxGeometry args={[0.24, 0.035, 0.17]} />
      </mesh>
      <mesh position={[0, 1.035, 0]} rotation={[0, 0.3, 0]} material={paper}>
        <boxGeometry args={[0.22, 0.008, 0.15]} />
      </mesh>
      {/* small label cards */}
      {[-0.35, 0.42].map((dx, i) => (
        <mesh key={i} position={[dx, 1.008, 0.25]} rotation={[0, dx > 0 ? -0.4 : 0.3, 0]} material={paper}>
          <planeGeometry args={[0.12, 0.08]} />
        </mesh>
      ))}
    </group>
  )
}

