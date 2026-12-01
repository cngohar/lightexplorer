'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { liveTrials, useExplorer } from '@/lib/explorer-store'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { useBenchMaterial } from './bench-materials'

/** One kettle-steam wisp: rise-and-renew loop, ~7 s, the furnace draft
 *  carries it higher. Module scope — zero per-frame allocations. */
function steamWisp(ref: THREE.Sprite, t: number, fk: number, phase: number) {
  const k = (t * 0.14 + phase) % 1
  ref.position.set(
    0.25 + Math.sin(t * 1.1 + phase * 9) * 0.012,
    1.32 + k * (0.24 + fk * 0.5),
    0.05 + Math.cos(t * 0.9 + phase * 7) * 0.01,
  )
  ref.scale.setScalar(0.05 + k * (0.09 + fk * 0.12))
}

/** The trials-game bake flame — an actual fire working on the stove's
 *  burner lid while the Filament Trials card holds the furnace feed.
 *  Mounted ONLY while the card is open (scene probes, taken without the
 *  card, never see it); its size/light follow the damped furnace heat so
 *  the room visibly answers the visitor's hand. Zero cost when closed. */
function FurnaceFlame() {
  const group = useRef<THREE.Group>(null!)
  const light = useRef<THREE.PointLight>(null!)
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
  // ember flecks — six additive sparks cycling up off the flame tip
  const sparkMats = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5].map(
        () =>
          new THREE.SpriteMaterial({
            map: makeSoftDiscTexture(),
            color: '#ffcf82',
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0,
            toneMapped: false,
          }),
      ),
    [],
  )
  const sparks = useRef<(THREE.Sprite | null)[]>([null, null, null, null, null, null])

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
    // sparks rise only once the feed is actually working (k > ~0.4)
    const sparkK = Math.max(0, (k - 0.4) / 0.6)
    for (let i = 0; i < 6; i++) {
      const sp = sparks.current[i]
      if (!sp) continue
      sp.visible = sparkK > 0.02 && !still
      if (sp.visible) {
        const p = (t * (0.9 + i * 0.17) + i / 6) % 1
        sparkMats[i].opacity = (1 - p) * 0.7 * sparkK
        sp.position.set(
          Math.sin(t * 3.1 + i * 2.4) * 0.05 * p,
          0.1 + p * 0.34,
          Math.cos(t * 2.6 + i * 1.8) * 0.04 * p,
        )
        sp.scale.setScalar(0.011 + (1 - p) * 0.012)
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
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <sprite
          key={i}
          ref={(el) => {
            sparks.current[i] = el
          }}
          material={sparkMats[i]}
          visible={false}
        />
      ))}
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
  const iron = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#33363b', metalness: 0.6, roughness: 0.55 }),
    [],
  )
  const ironDark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#26282c', metalness: 0.55, roughness: 0.6 }),
    [],
  )
  const brass = useBenchMaterial('#b08d57', 0.02, 0.4)
  const logMat = useBenchMaterial('#6e4e2e', 0.02, 0.9)
  const logEnd = useBenchMaterial('#a8845a', 0.02, 0.95)
  const bucket = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4a4e54', metalness: 0.7, roughness: 0.45 }),
    [],
  )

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

  // Kettle steam — two wisps looping above the spout at medium quality and above.
  const mid = useQualityAtLeast(1)
  const steamMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#f2ede2',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  const steamA = useRef<THREE.Sprite>(null!)
  const steamB = useRef<THREE.Sprite>(null!)

  useFrame(({ clock }, rawDt) => {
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
      liveTrials.furnace,
      5,
      Math.min(rawDt, 0.1),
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
    if (steamA.current && steamB.current) {
      steamMat.opacity = 0.11 * (still ? 1 : 0.8 + 0.2 * Math.sin(t * 2.3))
      if (!still) {
        steamWisp(steamA.current, t, fk, 0)
        steamWisp(steamB.current, t, fk, 0.5)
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
      {/* door hinge + latch knob */}
      <mesh position={[0.128, 0.62, 0.268]} material={ironDark}>
        <sphereGeometry args={[0.016, 8, 6]} />
      </mesh>
      <mesh position={[-0.128, 0.74, 0.268]} material={brass}>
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
      {/* lazy steam above the kettle spout */}
      {mid && (
        <>
          <sprite ref={steamA} position={[0.25, 1.32, 0.05]} material={steamMat} scale={0.06} />
          <sprite ref={steamB} position={[0.25, 1.44, 0.05]} material={steamMat} scale={0.1} />
        </>
      )}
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
