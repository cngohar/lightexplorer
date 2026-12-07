'use client'

/**
 * Station C — heating / sintering furnace (§6C): muffle furnace with
 * gas line, its GÁZ dial, the scrap heap beside it and the floor gas
 * main feeding the whole room.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, MathUtils, Matrix4 } from 'three'
import { useExplorer, liveSinter } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import {
  getMoteGeometry,
  getSparkShardGeometry,
  stepBallisticBody,
  type BallisticBody,
} from '@/lib/particle-physics'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'
import { useWood, useMetal, WireBetween, CurvedWire } from './shared'
import { brickTexture, dialTexture } from '../period-textures'

const { damp } = MathUtils
const FURNACE_PUFF_CAP = 6
const FURNACE_SPARK_CAP = 12
const furnaceDummy = new Matrix4()
const furnaceSparks: BallisticBody[] = Array.from({ length: FURNACE_SPARK_CAP }, () => ({
  x: 0,
  y: 1.16,
  z: 0.25,
  vx: 0,
  vy: 0,
  vz: 0,
  bounces: 0,
}))

// scratch colors for the pastille-rod heat tint (no per-frame allocation)
const ROD_BASE = new THREE.Color('#8f8a80')
const ROD_DARK = new THREE.Color('#3a3632')
const tmpRod = new THREE.Color()

// ── Station C — heating / sintering furnace (§6C) ────────────

export function Furnace() {
  // fire-brick masonry with mortar joints + soot bloom near the door
  const brickTex = useMemo(() => brickTexture(5), [])
  const brick = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d8b094',
        roughness: 0.92,
        map: brickTex,
      }),
    [brickTex],
  )
  const brickDark = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#9a7a62',
        roughness: 0.95,
        map: brickTex,
      }),
    [brickTex],
  )
  const quality = useQualityRank()
  const brushed = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const puffGeo = useMemo(() => getMoteGeometry(quality), [quality])
  const sparkGeo = useMemo(() => getSparkShardGeometry(), [])
  const puffCount = quality === 2 ? FURNACE_PUFF_CAP : quality === 1 ? 3 : 0
  const sparkCount = quality === 2 ? FURNACE_SPARK_CAP : quality === 1 ? 5 : 0
  const iron = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4a453e',
        metalness: 0.7,
        roughness: 0.5,
        bumpMap: brushed,
        bumpScale: brushed ? 0.0025 : 0,
      }),
    [brushed],
  )
  const copper = useMetal('#b87333', 0.9, 0.35)
  const steel = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6a6a70',
        metalness: 0.8,
        roughness: 0.4,
        bumpMap: brushed,
        bumpScale: brushed ? 0.002 : 0,
      }),
    [brushed],
  )
  useEffect(() => () => {
    iron.dispose()
    steel.dispose()
  }, [iron, steel])
  const ashMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#6e685e', roughness: 1, metalness: 0 }),
    [],
  )
  const glowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2a1a10',
        emissive: new THREE.Color('#ff7a28'),
        emissiveIntensity: 0,
        roughness: 0.8,
      }),
    [],
  )
  const HEAT_COLOR = useMemo(() => new THREE.Color('#ff7a28'), [])
  const SINTER_COLOR = useMemo(() => new THREE.Color('#ffc356'), [])
  const glowLight = useRef<THREE.PointLight>(null!)
  const puffsMesh = useRef<InstancedMesh>(null)
  const sparksMesh = useRef<InstancedMesh>(null)
  const pokeBurst = useRef(0)
  const sparkAge = useRef(0)
  const buildStep = useExplorer((s) => s.buildStep)
  const buildActive = useExplorer((s) => s.buildActive)
  const flicker = useRef(0)
  // ── the sinter game's visible pastille ──
  // a rod on tongs poking from the door slot while the challenge runs,
  // heating black → cherry → orange → white with the player's charge
  const rodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8f8a80',
        roughness: 0.85,
        metalness: 0.1,
        emissive: new THREE.Color('#000000'),
        emissiveIntensity: 0,
        toneMapped: false,
      }),
    [],
  )
  const rodRef = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    pokeBurst.current = Math.max(0, pokeBurst.current - dt * 0.9)
    // Furnace burns during HEAT (3) and SINTER (4) stages; sinter runs hotter.
    // The optional sintering challenge drives it too: the fire answers the
    // player's held current, running hotter as the charge heats up.
    const sinter = buildActive && buildStep === 4
    const burning = buildActive && (buildStep === 3 || sinter)
    const game = liveSinter.active && !liveSinter.won ? liveSinter.temp : 0
    const gameOn = game > 0.02
    flicker.current = damp(flicker.current, burning || gameOn ? 1 : 0, 2.2, dt)
    const gameHeat = Math.max(0, (game - 0.25) / 0.75)
    const t = clock.elapsedTime
    const fl = motionPref.reduced ? 1 : 1 + Math.sin(t * 9.2) * 0.12 + Math.sin(t * 4.1) * 0.08
    // HEAT = deep bake-out orange, SINTER / late game = yellow-white fusion heat
    const yellow = sinter ? 1 : gameHeat * 0.8
    glowMat.emissive.lerpColors(HEAT_COLOR, SINTER_COLOR, Math.min(1, yellow))
    glowMat.emissiveIntensity = flicker.current * (sinter ? 3.1 : 2.4 + gameHeat * 0.9) * fl
    if (glowLight.current) {
      glowLight.current.color.copy(glowMat.emissive)
      glowLight.current.intensity = flicker.current * (sinter ? 2.0 : (1.6 + gameHeat * 0.5)) * fl
      // zero-intensity lights still cost per-fragment — park them when out
      glowLight.current.visible = flicker.current > 0.02
    }
    // 3D volumetric chimney puffs while burning (scaled by quality tier)
    const smokeOn = puffCount > 0 && (burning || gameOn || pokeBurst.current > 0.1) && !motionPref.reduced
    if (puffsMesh.current) {
      puffsMesh.current.count = smokeOn ? puffCount : 0
      if (smokeOn) {
        for (let i = 0; i < puffCount; i++) {
          const p = (t * (0.28 + (i % 3) * 0.05) + i / puffCount) % 1
          const sc = (0.026 + p * 0.058) * Math.sin(p * Math.PI)
          furnaceDummy.makeScale(sc, sc * 0.85, sc)
          furnaceDummy.setPosition(
            -0.16 + Math.sin(t * 1.1 + i * 2.1) * 0.045 * p,
            1.66 + p * 0.54,
            Math.cos(t * 0.9 + i * 1.7) * 0.035 * p,
          )
          puffsMesh.current.setMatrixAt(i, furnaceDummy)
        }
        puffsMesh.current.instanceMatrix.needsUpdate = true
      }
    }
    // the pastille rod — heat color follows the charge; ballistic 3D ember shards once glowing
    const rodOn = liveSinter.active && !liveSinter.won
    if (rodRef.current) {
      rodRef.current.visible = rodOn
      if (rodOn) {
        const [r, g2, b2] = glowColorAt(Math.max(0.06, game * 1.08))
        rodMat.emissive.setRGB(r, g2, b2)
        rodMat.emissiveIntensity = game * 2.1 * fl
        tmpRod.copy(ROD_BASE).lerp(ROD_DARK, Math.min(1, game * 1.4))
        rodMat.color.lerp(tmpRod, 0.5)
      }
    }
    const sparkOn = sparkCount > 0 && ((rodOn && gameHeat > 0.45) || pokeBurst.current > 0.08) && !motionPref.reduced
    if (sparksMesh.current) {
      if (!sparkOn) {
        sparksMesh.current.count = 0
      } else {
        sparkAge.current += dt
        sparksMesh.current.count = sparkCount
        for (let i = 0; i < sparkCount; i++) {
          const b = furnaceSparks[i]
          const cycle = (sparkAge.current * (1.25 + (i % 4) * 0.18) + i / sparkCount) % 1
          if (cycle < dt * 2.6 || b.y < 1.02) {
            b.x = Math.sin(i * 5.7) * 0.06
            b.y = 1.16
            b.z = 0.23
            b.vx = Math.sin(i * 4.1 + sparkAge.current * 3) * 0.24
            b.vy = 0.35 + ((i * 5) % 4) * 0.14 + pokeBurst.current * 0.28
            b.vz = 0.22 + ((i * 3) % 4) * 0.11
            b.bounces = 0
          } else {
            stepBallisticBody(b, dt, { gravity: 2.6, drag: 1.5, floorY: 1.032, restitution: 0.36, maxBounces: 2 })
          }
          const sc = 0.0045 + 0.0045 * (1 - cycle)
          furnaceDummy.makeScale(sc, sc * 1.5, sc)
          furnaceDummy.setPosition(b.x, b.y, b.z)
          sparksMesh.current.setMatrixAt(i, furnaceDummy)
        }
        sparksMesh.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <group position={[2.85, 0, -0.45]} rotation={[0, -0.35, 0]}>
      {/* BENCH-LOCAL placement (same pattern as VacuumStation): the
          furnace sits on the bench's left half instead of straddling
          the back edge. y values stay world-height bench-top anchored. */}
      <group position={[-0.53, 0, -0.25]}>
      <mesh position={[0, 1.015, 0]} material={iron} castShadow>
        <boxGeometry args={[0.72, 0.03, 0.5]} />
      </mesh>
      <mesh position={[0, 1.22, 0]} material={brick} castShadow>
        <boxGeometry args={[0.6, 0.42, 0.42]} />
      </mesh>
      {/* arched door with glowing slot */}
      <mesh position={[0, 1.18, 0.215]} material={brickDark}>
        <boxGeometry args={[0.3, 0.2, 0.02]} />
      </mesh>
      <mesh position={[0, 1.16, 0.228]} material={glowMat}>
        <boxGeometry args={[0.18, 0.07, 0.012]} />
      </mesh>
      {/* the sinter challenge's pastille — visible only while the game
          runs, heating with the player's charge */}
      <mesh ref={rodRef} position={[0, 1.16, 0.262]} rotation={[Math.PI / 2, 0, 0]} material={rodMat} visible={false}>
        <cylinderGeometry args={[0.011, 0.011, 0.09, 10]} />
      </mesh>
      {/* ballistic 3D ember shards ejecting off the sintered charge */}
      <instancedMesh ref={sparksMesh} args={[sparkGeo, undefined, FURNACE_SPARK_CAP]} count={0} frustumCulled={false}>
        <meshBasicMaterial color="#ffb860" toneMapped={false} />
      </instancedMesh>
      {/* soot fans above the door slot — every working furnace wears its own smoke */}
      <mesh position={[-0.05, 1.3, 0.211]} rotation={[0, 0, 0.35]}>
        <planeGeometry args={[0.1, 0.05]} />
        <meshStandardMaterial color="#2f2822" roughness={1} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh position={[0.07, 1.27, 0.2265]} rotation={[0, 0, -0.5]}>
        <planeGeometry args={[0.07, 0.038]} />
        <meshStandardMaterial color="#2f2822" roughness={1} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* ash heap raked out in front of the door */}
      <mesh position={[0.02, 1.035, 0.27]} scale={[1.3, 0.35, 1]} material={ashMat} castShadow>
        <sphereGeometry args={[0.055, 12, 8]} />
      </mesh>
      {/* door latch handle (click to poke embers upward) */}
      <mesh
        position={[0.17, 1.18, 0.235]}
        rotation={[Math.PI / 2, 0, 0]}
        material={iron}
        onPointerDown={(e) => {
          e.stopPropagation()
          if (quality > 0 && !motionPref.reduced) pokeBurst.current = 1
        }}
      >
        <torusGeometry args={[0.016, 0.005, 6, 14]} />
      </mesh>
      <pointLight ref={glowLight} position={[0, 1.2, 0.5]} color="#ff8a3a" distance={1.6} decay={2} intensity={0} />
      {/* chimney */}
      <mesh position={[-0.16, 1.52, 0]} material={brickDark} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 0.24, 12]} />
      </mesh>
      {/* 3D volumetric chimney smoke wisps while burning */}
      <instancedMesh ref={puffsMesh} args={[puffGeo, undefined, FURNACE_PUFF_CAP]} count={0} frustumCulled={false}>
        <meshStandardMaterial color="#736c64" roughness={1} transparent opacity={0.44} depthWrite={false} />
      </instancedMesh>
      {/* tongs leaning against the brickwork */}
      {[
        [0.02, 0],
        [-0.02, 0.09],
      ].map(([dz, rot], i) => (
        <mesh
          key={i}
          position={[-0.38, 1.14, 0.1 + dz]}
          rotation={[0, 0.2 + rot, 0.5 + i * 0.12]}
          material={steel}
          castShadow
        >
          <boxGeometry args={[0.012, 0.34, 0.02]} />
        </mesh>
      ))}
      {/* gas pipe + valve */}
      <WireBetween a={[-0.35, 1.1, -0.24]} b={[-0.35, 1.6, -0.24]} radius={0.02} material={copper} />
      <mesh position={[-0.35, 1.62, -0.24]} material={copper}>
        <torusGeometry args={[0.035, 0.012, 8, 16]} />
      </mesh>
      {/* pressure gauge — Hungarian dial face, on a mounting stem */}
      <mesh position={[0.24, 1.45, 0]} material={iron}>
        <cylinderGeometry args={[0.009, 0.011, 0.12, 10]} />
      </mesh>
      <mesh position={[0.24, 1.52, 0]} rotation={[0, 0, 0]} material={iron}>
        <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
      </mesh>
      <mesh position={[0.24, 1.532, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.042, 16]} />
        <meshStandardMaterial map={dialTexture('GÁZ')} roughness={0.7} />
      </mesh>
      </group>
    </group>
  )
}

/** Wall gas line feeding the burner tap — the GÁZ gauge on the furnace
 *  bench means town gas, and town gas means pipework. Period labs ran
 *  the main at floor level (under-floor feeds) and rose behind the
 *  bench: a floor run along the back wall, a riser in the wall gap
 *  between the windows, a handwheel valve and a short rubber hose
 *  reaching over the bench edge. */
export function GasLine() {
  const brass = useMetal('#a8865a', 0.85, 0.35)
  const brassDark = useMetal('#7a5a34', 0.8, 0.4)
  const rubber = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2e2a26', roughness: 0.9 }),
    [],
  )
  return (
    <group>
      {/* floor-level main along the back wall (period under-floor feed) */}
      <mesh position={[-0.35, 0.085, -3.22]} rotation={[0, 0, Math.PI / 2]} material={brass} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 6.2, 10]} />
      </mesh>
      {/* floor saddles */}
      {[-3.1, -1.6, -0.1, 1.5].map((cx, i) => (
        <mesh key={i} position={[cx, 0.02, -3.22]} material={brassDark}>
          <boxGeometry args={[0.03, 0.03, 0.05]} />
        </mesh>
      ))}
      {/* capped left end */}
      <mesh position={[-3.46, 0.085, -3.22]} material={brassDark}>
        <sphereGeometry args={[0.019, 10, 8]} />
      </mesh>
      {/* riser in the wall gap right of the window (x 2.72) */}
      <mesh position={[2.72, 0.76, -3.22]} material={brass} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 1.36, 10]} />
      </mesh>
      {/* wall clips on the riser */}
      {[0.35, 1.1].map((cy, i) => (
        <mesh key={i} position={[2.72, cy, -3.213]} material={brassDark}>
          <torusGeometry args={[0.017, 0.0035, 6, 12]} />
        </mesh>
      ))}
      {/* elbow + stub out toward the bench at working height */}
      <mesh position={[2.72, 1.44, -3.22]} material={brass}>
        <sphereGeometry args={[0.017, 10, 8]} />
      </mesh>
      <mesh position={[2.72, 1.44, -3.13]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.18, 10]} />
      </mesh>
      {/* handwheel valve on the stub */}
      <mesh position={[2.72, 1.44, -3.14]} rotation={[Math.PI / 2, 0, 0]} material={brassDark}>
        <cylinderGeometry args={[0.018, 0.018, 0.026, 10]} />
      </mesh>
      <mesh position={[2.72, 1.44, -3.09]} rotation={[1.15, 0, 0.35]} material={brassDark}>
        <torusGeometry args={[0.034, 0.005, 6, 14]} />
      </mesh>
      {/* rubber hose from the valve down behind the bench edge — its
          tail lands at the furnace's burner-gas pipe after the
          furnace's bench-local repositioning */}
      <CurvedWire
        points={[
          [2.72, 1.42, -3.05],
          [2.74, 1.3, -2.6],
          [2.5, 1.14, -1.6],
          [2.05, 1.05, -0.72],
        ]}
        radius={0.011}
        material={rubber}
      />
    </group>
  )
}

/** Fire-brick offcuts + a slag scorch by the furnace — sintering runs
 *  crack bricks; the replacements lean against the bench end waiting. */
export function FurnaceScrap() {
  const brickTex = useMemo(() => brickTexture(6), [])
  const brick = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c8a288', roughness: 0.95, map: brickTex }),
    [brickTex],
  )
  const slag = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3a322c', roughness: 1, metalness: 0.05 }),
    [],
  )
  const scorch = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#57503f',
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
    [],
  )
  return (
    <group>
      {/* scorch stain on the floor in front of the bench end */}
      <mesh position={[2.3, 0.012, 0.85]} rotation={[-Math.PI / 2, 0, 0.5]}>
        <circleGeometry args={[0.3, 18]} />
        <primitive object={scorch} attach="material" />
      </mesh>
      {/* two bricks leaning on each other */}
      <group position={[1.95, 0.045, 0.62]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0, 0]} rotation={[0, 0, 1.35]} material={brick} castShadow>
          <boxGeometry args={[0.11, 0.23, 0.055]} />
        </mesh>
        <mesh position={[0.09, 0, 0.04]} rotation={[0, 0.3, 1.42]} material={brick} castShadow>
          <boxGeometry args={[0.1, 0.22, 0.05]} />
        </mesh>
      </group>
      {/* a cracked half-brick flat on the floor */}
      <mesh position={[2.62, 0.028, 0.62]} rotation={[0, -0.3, 0]} material={brick} castShadow>
        <boxGeometry args={[0.115, 0.05, 0.055]} />
      </mesh>
      {/* little slag heap — fused spill from a crucible accident */}
      <mesh position={[2.42, 0.02, 0.5]} material={slag} castShadow>
        <coneGeometry args={[0.055, 0.04, 9]} />
      </mesh>
    </group>
  )
}

