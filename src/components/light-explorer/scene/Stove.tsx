'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { InstancedMesh, MathUtils, Matrix4 } from 'three'
import { useFrame } from '@react-three/fiber'
import { liveTrials, useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import {
  getMoteGeometry,
  getSparkShardGeometry,
  stepBallisticBody,
  triggerAirStir,
  type BallisticBody,
} from '@/lib/particle-physics'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'
import { useBenchMaterial } from './bench-materials'

const STOVE_STEAM_CAP = 8
const STOVE_SPARK_CAP = 10
const stoveDummy = new Matrix4()

/** The trials-game bake flame — an actual fire working on the stove's
 *  burner lid while the Filament Trials card holds the furnace feed.
 *  Mounted ONLY while the card is open (scene probes, taken without the
 *  card, never see it); its size/light follow the damped furnace heat so
 *  the room visibly answers the visitor's hand. Zero cost when closed. */
function FurnaceFlame() {
  const quality = useQualityRank()
  const sparkCount = quality === 2 ? STOVE_SPARK_CAP : quality === 1 ? 5 : 0
  const sparkGeo = useMemo(() => getSparkShardGeometry(), [])
  const sparkPool = useMemo<BallisticBody[]>(
    () =>
      Array.from({ length: STOVE_SPARK_CAP }, () => ({
        x: 0,
        y: 0.08,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        bounces: 0,
      })),
    [],
  )
  const group = useRef<THREE.Group>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const sparksRef = useRef<InstancedMesh>(null)
  const sparkAge = useRef(0)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff9d4d',
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      }),
    [],
  )
  const heat = useRef(0)
  const cold = useMemo(() => new THREE.Color('#ff7a2e'), [])
  const hot = useMemo(() => new THREE.Color('#ffd070'), [])
  const tmp = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    heat.current = MathUtils.damp(heat.current, liveTrials.furnace, 5, dt)
    const k = heat.current
    const t = clock.elapsedTime
    const still = motionPref.reduced
    const fl = still ? 1 : 1 + Math.sin(t * 13) * 0.14 + Math.sin(t * 21) * 0.09
    // pilot flicker at zero feed → working furnace flame at full feed
    const s = 0.22 + k * 0.9
    group.current.scale.set(s * (still ? 1 : 1 + Math.sin(t * 17) * 0.06), s * fl, s)
    mat.color.copy(tmp.copy(cold).lerp(hot, k))
    mat.opacity = 0.4 + k * 0.55
    light.current.intensity = (0.25 + k * 1.7) * fl
    light.current.color.copy(mat.color)
    // ballistic 3D ember shards erupt once the feed is working (k > ~0.4)
    const sparkK = Math.max(0, (k - 0.4) / 0.6)
    if (sparksRef.current) {
      if (sparkCount === 0 || sparkK <= 0.02 || still) {
        sparksRef.current.count = 0
      } else {
        sparkAge.current += dt
        sparksRef.current.count = sparkCount
        for (let i = 0; i < sparkCount; i++) {
          const b = sparkPool[i]
          const cycle = (sparkAge.current * (1.1 + (i % 4) * 0.16) + i / sparkCount) % 1
          if (cycle < dt * 2.5 || b.y < -0.04) {
            b.x = Math.sin(i * 4.3) * 0.025
            b.y = 0.06
            b.z = Math.cos(i * 3.7) * 0.025
            b.vx = Math.sin(i * 5.1 + sparkAge.current * 4) * 0.14
            b.vy = (0.26 + ((i * 5) % 4) * 0.09) * sparkK
            b.vz = Math.cos(i * 2.9 + sparkAge.current * 3) * 0.14
            b.bounces = 0
          } else {
            stepBallisticBody(b, dt, { gravity: 1.8, drag: 1.7, floorY: -0.02, restitution: 0.3, maxBounces: 1 })
          }
          const sc = 0.004 * (1 - cycle * 0.6)
          stoveDummy.makeScale(sc, sc * 1.4, sc)
          stoveDummy.setPosition(b.x, b.y, b.z)
          sparksRef.current.setMatrixAt(i, stoveDummy)
        }
        sparksRef.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <group ref={group} position={[-0.1, 1.18, 0.03]}>
      <mesh material={mat}>
        <coneGeometry args={[0.042, 0.17, 8]} />
      </mesh>
      <pointLight
        ref={light}
        position={[0.12, 0.12, 0.12]}
        color="#ff9d4d"
        intensity={0}
        distance={2.6}
        decay={2}
      />
      <instancedMesh ref={sparksRef} args={[sparkGeo, undefined, STOVE_SPARK_CAP]} count={0} frustumCulled={false}>
        <meshBasicMaterial color="#ffcf82" toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

/** Potbelly stove in the back-left corner — the warm heart of any 1879
 *  workshop. Flickering ember glow behind grate bars, a live ember light,
 *  stovepipe up through the ceiling, kettle on the plate, wood pile and
 *  ash bucket beside it. While the Filament Trials game holds the furnace feed, the
 *  whole stove answers: grate flares white, ember light triples and an
 *  actual bake flame works on the burner lid. */
export function Stove() {
  // Reactive game gate: the bake flame only EXISTS while the trials card
  // is open, so scene probes (taken without the card) never see it.
  const trialsOn = useExplorer((s) => s.trialsGameOn)
  const quality = useQualityRank()
  const brushed = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const steamGeo = useMemo(() => getMoteGeometry(quality), [quality])
  const steamCount = quality === 2 ? STOVE_STEAM_CAP : quality === 1 ? 4 : 0
  const iron = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#33363b',
        metalness: 0.6,
        roughness: 0.55,
        bumpMap: brushed,
        bumpScale: brushed ? 0.0025 : 0,
      }),
    [brushed],
  )
  const ironDark = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#26282c',
        metalness: 0.55,
        roughness: 0.6,
        bumpMap: brushed,
        bumpScale: brushed ? 0.003 : 0,
      }),
    [brushed],
  )
  const brass = useBenchMaterial('#b08d57', 0.02, 0.4)
  const logMat = useBenchMaterial('#6e4e2e', 0.02, 0.9)
  const logEnd = useBenchMaterial('#a8845a', 0.02, 0.95)
  const bucket = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4a4e54',
        metalness: 0.7,
        roughness: 0.45,
        bumpMap: brushed,
        bumpScale: brushed ? 0.002 : 0,
      }),
    [brushed],
  )
  useEffect(() => () => {
    iron.dispose()
    ironDark.dispose()
    bucket.dispose()
  }, [iron, ironDark, bucket])

  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff8a2e',
        transparent: true,
        opacity: 0.75,
        toneMapped: false,
      }),
    [],
  )
  const emberLight = useRef<THREE.PointLight>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const stokePulse = useRef(0)

  // Filament-Trials furnace response — while the opt-in game's bake
  // loop holds the feed, the stove flares from cozy ember to a working
  // carbonization furnace (grate goes white-orange, light doubles, the
  // body itself heats). Damped so release lets it settle like real coals.
  // Zero new geometry: existing emissive/light/scale channels only.
  const furnaceSm = useRef(0)
  const emberCold = useMemo(() => new THREE.Color('#ff7a2e'), [])
  const emberHot = useMemo(() => new THREE.Color('#ffd9a0'), [])
  const glowCold = useMemo(() => new THREE.Color('#ff8a2e'), [])
  const glowHot = useMemo(() => new THREE.Color('#ffe9b8'), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])

  // Volumetric 3D kettle steam wisps rising above the spout at Medium/High.
  const steamRef = useRef<InstancedMesh>(null)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    stokePulse.current = Math.max(0, stokePulse.current - dt * 0.9)
    const t = clock.elapsedTime
    const still = motionPref.reduced
    // Reduced motion holds the embers and steam still.
    const fl = still
      ? 1
      : 1 +
        Math.sin(t * 9.2) * 0.09 +
        Math.sin(t * 15.7 + 1.3) * 0.06 +
        Math.sin(t * 3.1) * 0.05
    // the game's furnace feed, smoothed in AND out (writers just set the
    // target; a release settles like real coals, a card close goes cold)
    furnaceSm.current = MathUtils.damp(
      furnaceSm.current,
      Math.max(liveTrials.furnace, stokePulse.current * 0.65),
      5,
      dt,
    )
    const fk = furnaceSm.current
    if (emberLight.current) {
      emberLight.current.intensity = (0.62 + fk * 2.6) * fl
      emberLight.current.color.copy(tmpColor.copy(emberCold).lerp(emberHot, fk))
    }
    if (glow.current) {
      glowMat.opacity =
        (still ? 0.62 : 0.62 + 0.16 * Math.sin(t * 7.7 + 0.6)) * 0.55 +
        fk * 0.38
      glowMat.color.copy(tmpColor.copy(glowCold).lerp(glowHot, fk))
      // the grate light swells as the charge climbs toward white heat
      glow.current.scale.setScalar(1 + fk * 0.7)
    }
    if (steamRef.current) {
      if (steamCount === 0 || still) {
        steamRef.current.count = 0
      } else {
        steamRef.current.count = steamCount
        for (let i = 0; i < steamCount; i++) {
          const phase = i / steamCount
          const k = (t * (0.14 + (i % 3) * 0.02) + phase) % 1
          const sc = (0.014 + k * (0.024 + fk * 0.032)) * Math.sin(k * Math.PI)
          stoveDummy.makeScale(sc, sc * 1.15, sc)
          stoveDummy.setPosition(
            0.25 + Math.sin(t * 1.4 + phase * 9) * (0.012 + k * 0.025),
            1.31 + k * (0.26 + fk * 0.45),
            0.05 + Math.cos(t * 1.1 + phase * 7) * (0.012 + k * 0.02),
          )
          steamRef.current.setMatrixAt(i, stoveDummy)
        }
        steamRef.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <group position={[-2.6, 0, -2.6]} rotation={[0, Math.PI / 4, 0]}>
      {/* legs + ash pan base */}
      {[
        [-0.16, -0.16],
        [0.16, -0.16],
        [-0.16, 0.16],
        [0.16, 0.16],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.11, z]} castShadow material={ironDark}>
          <cylinderGeometry args={[0.024, 0.03, 0.22, 8]} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, 0]} material={ironDark}>
        <boxGeometry args={[0.42, 0.03, 0.42]} />
      </mesh>
      {/* potbelly body: drum + bulge + shoulders */}
      <mesh position={[0, 0.42, 0]} castShadow material={iron}>
        <cylinderGeometry args={[0.2, 0.22, 0.3, 18]} />
      </mesh>
      <mesh position={[0, 0.72, 0]} scale={[1, 0.86, 1]} castShadow material={iron}>
        <sphereGeometry args={[0.29, 20, 16]} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow material={iron}>
        <cylinderGeometry args={[0.15, 0.2, 0.24, 18]} />
      </mesh>
      {/* top plate + rims */}
      <mesh position={[0, 1.135, 0]} castShadow material={ironDark}>
        <cylinderGeometry args={[0.21, 0.17, 0.035, 18]} />
      </mesh>
      <mesh position={[0, 1.16, 0]} material={ironDark}>
        <torusGeometry args={[0.085, 0.014, 8, 20]} />
      </mesh>
      {/* burner lid disk (slightly ajar look via two tones) */}
      <mesh position={[0, 1.155, 0]} material={iron}>
        <cylinderGeometry args={[0.075, 0.075, 0.012, 16]} />
      </mesh>
      {/* door: ring + grate bars + ember glow behind */}
      <mesh position={[0, 0.68, 0.262]} rotation={[Math.PI / 2, 0, 0]} material={ironDark}>
        <cylinderGeometry args={[0.13, 0.13, 0.035, 20]} />
      </mesh>
      <mesh ref={glow} position={[0, 0.68, 0.252]} material={glowMat}>
        <circleGeometry args={[0.1, 18]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.62 + i * 0.06, 0.282]} material={ironDark}>
          <boxGeometry args={[0.2, 0.012, 0.01]} />
        </mesh>
      ))}
      {/* door hinge + latch knob (click to stoke grate glow and air convection) */}
      <mesh position={[0.128, 0.62, 0.268]} material={ironDark}>
        <sphereGeometry args={[0.016, 8, 6]} />
      </mesh>
      <mesh
        position={[-0.128, 0.74, 0.268]}
        material={brass}
        onPointerDown={(e) => {
          e.stopPropagation()
          if (quality > 0 && !motionPref.reduced) {
            stokePulse.current = 1
            triggerAirStir(-2.6, 0.7, -2.6, 0.65)
          }
        }}
      >
        <sphereGeometry args={[0.014, 8, 6]} />
      </mesh>
      {/* damper handle on the pipe collar */}
      <mesh position={[0.1, 1.24, 0.06]} rotation={[0, 0, 0.7]} material={ironDark}>
        <boxGeometry args={[0.11, 0.008, 0.008]} />
      </mesh>
      {/* stovepipe up through the ceiling + collar — extended to the
          wall top so it no longer stops mid-air just below the beams */}
      <mesh position={[0, 2.715, 0]} castShadow material={ironDark}>
        <cylinderGeometry args={[0.07, 0.07, 3.17, 12]} />
      </mesh>
      <mesh position={[0, 4.13, 0]} material={iron}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 12]} />
      </mesh>
      <mesh position={[0, 1.27, 0]} material={iron}>
        <cylinderGeometry args={[0.085, 0.085, 0.05, 12]} />
      </mesh>
      {/* kettle on the top plate — seated ON the plate face (was floating
          2.6 cm above it: group y had ignored the body's local offset) */}
      <group position={[0.16, 1.1488, 0.05]} scale={0.75}>
        <mesh position={[0, 0.07, 0]} castShadow material={ironDark}>
          <cylinderGeometry args={[0.075, 0.09, 0.13, 14]} />
        </mesh>
        <mesh position={[0, 0.145, 0]} material={iron}>
          <cylinderGeometry args={[0.045, 0.07, 0.035, 12]} />
        </mesh>
        <mesh position={[0.1, 0.15, 0]} rotation={[0, 0, -0.5]} material={iron}>
          <cylinderGeometry args={[0.008, 0.011, 0.1, 6]} />
        </mesh>
        <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]} material={iron}>
          <torusGeometry args={[0.05, 0.006, 6, 14, Math.PI]} />
        </mesh>
      </group>
      {/* lazy 3D volumetric steam above the kettle spout */}
      <instancedMesh ref={steamRef} args={[steamGeo, undefined, STOVE_STEAM_CAP]} count={0} frustumCulled={false}>
        <meshStandardMaterial color="#f2ede2" roughness={1} transparent opacity={0.28} depthWrite={false} />
      </instancedMesh>
      {/* the trials-game bake flame — mounted only while the card is open */}
      {trialsOn && <FurnaceFlame />}
      {/* ember light spilling from the grate */}
      <pointLight
        ref={emberLight}
        position={[0.15, 0.7, 0.45]}
        color="#ff7a2e"
        intensity={0.6}
        distance={3.4}
        decay={1.9}
      />
      {/* wood pile beside the stove */}
      <group position={[-0.55, 0.05, 0.72]} rotation={[0, 0.5, 0]}>
        {[
          [0, 0, 0, 0.06],
          [0.035, 0.055, 0.1, -0.12],
          [-0.03, 0.055, -0.08, 0.2],
          [0.01, 0.105, 0.02, 0.02],
        ].map(([x, y, z, r], i) => (
          <group key={i} position={[x, y, z]} rotation={[Math.PI / 2 + r, 0, r * 2]}>
            <mesh castShadow material={logMat}>
              <cylinderGeometry args={[0.032, 0.028, 0.34, 8]} />
            </mesh>
            <mesh position={[0, 0.172, 0]} material={logEnd}>
              <cylinderGeometry args={[0.032, 0.032, 0.004, 8]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* ash bucket */}
      <group position={[0.52, 0, 0.34]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.07, 0]} castShadow material={bucket}>
          <cylinderGeometry args={[0.095, 0.075, 0.14, 12]} />
        </mesh>
        <mesh position={[0, 0.145, 0]} material={bucket}>
          <torusGeometry args={[0.095, 0.006, 6, 16]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={bucket}>
          <torusGeometry args={[0.085, 0.004, 5, 12, Math.PI]} />
        </mesh>
        {/* ash heap */}
        <mesh position={[0, 0.135, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshStandardMaterial color="#8d8880" roughness={1} />
        </mesh>
      </group>
    </group>
  )
}
