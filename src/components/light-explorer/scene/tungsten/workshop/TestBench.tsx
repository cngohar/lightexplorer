'use client'

/**
 * Station E — electrical test bench (§6E): knife switch, accumulator
 * box, ammeter, the full series wiring loop, the lamp holder and the
 * experimenter's notebook.
 */

import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { leAudio } from '@/lib/explorer-audio'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import {
  getMoteGeometry,
  getSparkShardGeometry,
  stepBallisticBody,
  type BallisticBody,
} from '@/lib/particle-physics'
import { useWood, useMetal, useTiledWood, WireBetween, CurvedWire } from './shared'
import { brassLabelTexture, dialTexture } from '../period-textures'

const { damp } = MathUtils
const testDummy = new THREE.Object3D()
const chargePos = new THREE.Vector3()

// ── Station E — electrical test bench (§6E) ──────────────────

/** Knife switch — clicking it powers the lamp. */
export function TestSwitch() {
  const quality = useQualityRank()
  const sparkCount = quality === 0 ? 0 : quality === 1 ? 5 : 12
  const base = useWood('#3a332c', 0.7, useTiledWood('#3a332c', '#241f18', 22, 1, 1))
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const knob = useMetal('#7a4a1a', 0.4, 0.6)
  const leverRef = useRef<THREE.Group>(null!)
  const sparkRef = useRef<THREE.InstancedMesh>(null!)
  const [hover, setHover] = useState(false)
  const powered = useExplorer((s) => s.powered)
  const sparkGeo = useMemo(() => (quality >= 1 ? getSparkShardGeometry() : null), [quality])
  const sparkMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffcf7a',
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  )
  const sparks = useMemo(
    () =>
      Array.from({ length: 12 }, (): BallisticBody => ({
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
  const sparkLife = useMemo(() => new Float32Array(12), [])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    if (leverRef.current) {
      const target = powered ? 0.9 : -0.25
      leverRef.current.rotation.z = damp(leverRef.current.rotation.z, target, 14, dt)
    }
    if (sparkRef.current && sparkCount > 0) {
      let maxL = 0
      for (let i = 0; i < sparkCount; i++) {
        if (sparkLife[i] > 0) {
          sparkLife[i] -= dt
          stepBallisticBody(sparks[i], dt, {
            gravity: 3.8,
            drag: 1.5,
            floorY: 1.012,
            restitution: 0.42,
            maxBounces: 2,
          })
          const k = Math.max(0, sparkLife[i] / 0.42)
          maxL = Math.max(maxL, k)
          const b = sparks[i]
          testDummy.position.set(b.x, b.y, b.z)
          testDummy.rotation.set(i + clock.elapsedTime * 8, b.vx * 5, b.vz * 5)
          testDummy.scale.setScalar(0.0042 * k)
        } else {
          testDummy.position.set(0, -10, 0)
          testDummy.scale.setScalar(0.0001)
        }
        testDummy.updateMatrix()
        sparkRef.current.setMatrixAt(i, testDummy.matrix)
      }
      sparkMat.opacity = maxL * 0.95
      sparkRef.current.instanceMatrix.needsUpdate = true
    }
  })

  const toggle = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (!st.entered || st.buildActive || st.filamentSwap !== 'none') return
    if (st.broken) return
    st.hideHint()
    st.setActiveTool('power')
    st.setPowered(!st.powered)
    leAudio.switchClick(!st.powered)
    if (sparkCount > 0 && !motionPref.reduced) {
      for (let i = 0; i < sparkCount; i++) {
        const a = (i / sparkCount) * Math.PI * 2 + 0.3
        sparks[i] = {
          x: 0.1,
          y: 1.08,
          z: 0,
          vx: Math.cos(a) * (0.28 + (i % 3) * 0.12),
          vy: 0.42 + (i % 4) * 0.12,
          vz: Math.sin(a) * (0.28 + (i % 3) * 0.12),
          bounces: 0,
        }
        sparkLife[i] = 0.42
      }
    }
  }

  return (
    <group
      position={[-0.72, 0, 0.42]}
      onPointerDown={toggle}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
        setSceneCursor(e, 'pointer')
      }}
      onPointerOut={(e) => {
        setHover(false)
        setSceneCursor(e, 'grab')
      }}
    >
      <mesh position={[0, 1.035, 0]} material={base} castShadow>
        <boxGeometry args={[0.3, 0.05, 0.14]} />
      </mesh>
      {/* jaws */}
      <mesh position={[-0.1, 1.075, 0]} material={brass}>
        <boxGeometry args={[0.05, 0.05, 0.05]} />
      </mesh>
      <mesh position={[0.1, 1.075, 0]} material={brass}>
        <boxGeometry args={[0.05, 0.05, 0.05]} />
      </mesh>
      {/* lever */}
      <group ref={leverRef} position={[-0.1, 1.1, 0]}>
        <mesh position={[0.1, 0.02, 0]} material={brass} castShadow>
          <boxGeometry args={[0.2, 0.02, 0.03]} />
        </mesh>
        <mesh position={[0.19, 0.05, 0]} material={knob}>
          <sphereGeometry args={[0.025, 10, 8]} />
        </mesh>
      </group>
      {sparkGeo && sparkCount > 0 && (
        <instancedMesh ref={sparkRef} args={[sparkGeo, sparkMat, sparkCount]} frustumCulled={false} />
      )}
      {hover && (
        <mesh position={[0, 1.14, 0]}>
          <sphereGeometry args={[0.005, 8, 8]} />
          <meshBasicMaterial color="#c98a2e" transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  )
}

/** Electrical source — a lead-acid accumulator bank (period-plausible). */
export function SourceBox() {
  const box = useWood('#4a4438', 0.75, useTiledWood('#4a4438', '#2e2a20', 16, 1, 1))
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const label = useMemo(() => brassLabelTexture(['AKKUMULÁTOR', '110 VÓLT']), [])
  return (
    <group position={[0.85, 0, 0.5]}>
      <mesh position={[0, 1.08, 0]} material={box} castShadow>
        <boxGeometry args={[0.42, 0.16, 0.22]} />
      </mesh>
      {[-0.12, 0.12].map((x, i) => (
        <mesh key={i} position={[x, 1.175, 0]} material={brass}>
          <cylinderGeometry args={[0.018, 0.018, 0.035, 10]} />
        </mesh>
      ))}
      {/* engraved maker's plate on the front face */}
      <mesh position={[0, 1.08, 0.112]}>
        <planeGeometry args={[0.24, 0.12]} />
        <meshStandardMaterial map={label} metalness={0.75} roughness={0.42} />
      </mesh>
    </group>
  )
}

/** Averaged test meter — needle follows the lamp current (§6E). */
export function TestMeter() {
  const iron = useMetal('#4a453e', 0.7, 0.5)
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const needle = useRef<THREE.Mesh>(null!)
  const shown = useRef(0)
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    // rough deflection from live brightness — an educational indicator
    const defl = st.broken || !st.powered ? 0 : Math.min(1, liveSim.brightness * 1.1)
    shown.current = damp(shown.current, defl, 5, dt)
    // a live meter needle trembles slightly — mechanical damped movement
    const jit =
      defl > 0.06 && !motionPref.reduced
        ? Math.sin(state.clock.elapsedTime * 21.7) * 0.014 * defl
        : 0
    if (needle.current)
      // The AMPER dial prints a 90° upper arc ("0" at 135°, "10" at 45°);
      // the needle tip points at (90° + rotation.z), so rest = +45° and
      // full deflection = −45° — a 1:1 sweep across the printed scale.
      needle.current.rotation.z = Math.PI * 0.25 - (shown.current + jit) * Math.PI * 0.5
  })
  return (
    <group position={[0.32, 0, 0.55]}>
      <mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2 - 0.5, 0, 0]} material={iron} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.05, 22]} />
      </mesh>
      <group position={[0, 1.128, 0.028]} rotation={[-0.5, 0, 0]}>
        <mesh>
          <circleGeometry args={[0.095, 22]} />
          <meshStandardMaterial map={dialTexture('AMPER')} roughness={0.75} />
        </mesh>
        <mesh ref={needle} position={[0, 0.012, 0.006]} rotation={[0, 0, Math.PI * 0.25]}>
          <planeGeometry args={[0.012, 0.145]} />
          <meshStandardMaterial color="#8a2a1a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.01]} material={brass}>
          <circleGeometry args={[0.012, 12]} />
        </mesh>
      </group>
      <mesh position={[0, 1.035, 0]} material={iron}>
        <boxGeometry args={[0.14, 0.07, 0.12]} />
      </mesh>
    </group>
  )
}

/** Wires + the glowing current path source → switch → lamp (§6E).
 *  The circuit is a REAL series loop, and every lead lies on the bench
 *  top in a visible slack curve so the path reads from ABOVE too:
 *    source T1 → meter → C-curve around the pedestal → right post →
 *    socket · source T2 → long back run → switch → left C-curve →
 *    left post → socket. Brass staples pin the runs to the bench. */
export function TestWiring() {
  const quality = useQualityRank()
  const carrierCount = quality === 0 ? 0 : quality === 1 ? 6 : 12
  const wire = useMetal('#3a332c', 0.5, 0.6)
  const post = useMetal('#b08d57', 0.9, 0.3)
  const socketGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3a2c1a',
        emissive: new THREE.Color('#ffb45e'),
        emissiveIntensity: 0,
        toneMapped: false,
      }),
    [],
  )
  const socketGlow = useRef<THREE.Mesh>(null!)
  const carrierRef = useRef<THREE.InstancedMesh>(null!)
  const current = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffb45e',
        emissive: new THREE.Color('#ff9d3a'),
        emissiveIntensity: 0,
        toneMapped: false,
      }),
    [],
  )
  const carrierGeo = useMemo(() => (quality >= 1 ? getMoteGeometry(quality) : null), [quality])
  const carrierMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffd68a',
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  )
  const paths = useMemo(
    () => ({
      left: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.72, 1.05, 0.44),
        new THREE.Vector3(-0.6, 1.035, 0.55),
        new THREE.Vector3(-0.42, 1.04, 0.66),
        new THREE.Vector3(-0.28, 1.045, 0.7),
        new THREE.Vector3(-0.125, 1.072, 0.55),
        new THREE.Vector3(-0.115, 1.062, 0.47),
      ]),
      right: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.115, 1.062, 0.47),
        new THREE.Vector3(0.125, 1.072, 0.57),
        new THREE.Vector3(0.07, 1.048, 0.7),
        new THREE.Vector3(0.16, 1.04, 0.78),
        new THREE.Vector3(0.3, 1.035, 0.74),
        new THREE.Vector3(0.32, 1.04, 0.63),
      ]),
    }),
    [],
  )

  useFrame(({ clock }) => {
    const st = useExplorer.getState()
    const on = st.powered && !st.broken && !st.buildActive && st.filamentSwap === 'none'
    const t = clock.elapsedTime
    const pulse = motionPref.reduced ? 1 : 0.75 + Math.sin(t * 6) * 0.25
    const k = on ? 1.4 * pulse * (0.4 + liveSim.brightness) : 0
    current.emissiveIntensity = k
    socketGlowMat.emissiveIntensity = k * 0.5
    if (socketGlow.current) socketGlow.current.visible = k > 0.05

    if (carrierRef.current && carrierCount > 0) {
      const half = Math.ceil(carrierCount / 2)
      const speed = on ? 0.32 + liveSim.brightness * 0.55 : 0
      carrierMat.opacity = on ? Math.min(0.9, 0.35 + liveSim.brightness * 0.55) : 0
      for (let i = 0; i < carrierCount; i++) {
        if (on && !motionPref.reduced) {
          const isLeft = i < half
          const localIdx = isLeft ? i : i - half
          const count = isLeft ? half : Math.max(1, carrierCount - half)
          const u = ((t * speed + localIdx / count) % 1 + 1) % 1
          const curve = isLeft ? paths.left : paths.right
          curve.getPointAt(u, chargePos)
          testDummy.position.copy(chargePos)
          testDummy.rotation.set(t * 3 + i, i, 0)
          testDummy.scale.setScalar((quality >= 2 ? 0.0052 : 0.0044) * (0.7 + liveSim.brightness * 0.4))
        } else {
          testDummy.position.set(0, -10, 0)
          testDummy.scale.setScalar(0.0001)
        }
        testDummy.updateMatrix()
        carrierRef.current.setMatrixAt(i, testDummy.matrix)
      }
      carrierRef.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <group>
      {carrierGeo && carrierCount > 0 && (
        <instancedMesh ref={carrierRef} args={[carrierGeo, carrierMat, carrierCount]} frustumCulled={false} />
      )}
      {/* source T1 → meter (series in) */}
      <WireBetween a={[0.73, 1.175, 0.5]} b={[0.55, 1.14, 0.56]} radius={0.008} material={wire} />
      <WireBetween a={[0.55, 1.14, 0.56]} b={[0.38, 1.1, 0.57]} radius={0.008} material={wire} />
      {/* source T2 → drop to the bench → long slack run along the BACK
          of the bench to the switch — clearly visible from above */}
      <WireBetween a={[0.97, 1.175, 0.5]} b={[0.95, 1.05, 0.44]} radius={0.008} material={wire} />
      <CurvedWire
        points={[
          [0.95, 1.05, 0.44],
          [0.55, 1.035, 0.12],
          [0.0, 1.042, 0.03],
          [-0.45, 1.046, 0.1],
          [-0.66, 1.05, 0.3],
        ]}
        radius={0.008}
        material={wire}
      />
      <WireBetween a={[-0.66, 1.05, 0.3]} b={[-0.72, 1.09, 0.4]} radius={0.008} material={wire} />
      {/* switch jaw → drop → left C-curve around the pedestal front to
          the left binding post */}
      <WireBetween a={[-0.72, 1.09, 0.44]} b={[-0.72, 1.05, 0.44]} radius={0.008} material={wire} />
      <CurvedWire
        points={[
          [-0.72, 1.05, 0.44],
          [-0.6, 1.035, 0.55],
          [-0.42, 1.04, 0.66],
          [-0.28, 1.045, 0.7],
        ]}
        radius={0.008}
        material={wire}
      />
      {/* meter → right C-curve around the pedestal front to the right
          binding post (the metered return of the lamp circuit) */}
      <CurvedWire
        points={[
          [0.32, 1.04, 0.63],
          [0.3, 1.035, 0.74],
          [0.16, 1.04, 0.78],
          [0.07, 1.048, 0.7],
        ]}
        radius={0.008}
        material={wire}
      />
      {/* live final approaches — they climb over the pedestal rim and
          glow, so from any angle the current visibly reaches the lamp */}
      <CurvedWire
        points={[
          [0.07, 1.048, 0.7],
          [0.125, 1.072, 0.57],
          [0.115, 1.062, 0.47],
        ]}
        radius={0.0055}
        material={current}
      />
      <CurvedWire
        points={[
          [-0.28, 1.045, 0.7],
          [-0.2, 1.05, 0.62],
          [-0.125, 1.072, 0.55],
          [-0.115, 1.062, 0.47],
        ]}
        radius={0.0055}
        material={current}
      />
      {/* glowing pigtails from the posts into the socket skirt */}
      <WireBetween a={[-0.115, 1.062, 0.47]} b={[-0.089, 1.084, 0.42]} radius={0.005} material={current} />
      <WireBetween a={[0.115, 1.062, 0.47]} b={[0.089, 1.084, 0.42]} radius={0.005} material={current} />
      {/* binding posts on the pedestal rim where the leads land —
          screwed down, never just taped, on a period test bench */}
      {[[-0.115, 1.052, 0.47], [0.115, 1.052, 0.47]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} material={post}>
          <cylinderGeometry args={[0.006, 0.006, 0.02, 8]} />
        </mesh>
      ))}
      {/* terminal screws where the leads enter the socket shell */}
      {[-1, 1].map((s) => (
        <mesh key={`t${s}`} position={[s * 0.089, 1.082, 0.42]} rotation={[0, 0, Math.PI / 2]} material={post}>
          <cylinderGeometry args={[0.0065, 0.0065, 0.012, 8]} />
        </mesh>
      ))}
      {/* brass staples pinning the runs to the bench top */}
      {(
        [
          [0.16, 1.046, 0.78],
          [-0.42, 1.046, 0.66],
          [0.55, 1.041, 0.12],
          [-0.3, 1.048, 0.06],
        ] as [number, number, number][]
      ).map(([x, y, z], i) => (
        <mesh key={`s${i}`} position={[x, y + 0.004, z]} material={post}>
          <boxGeometry args={[0.004, 0.01, 0.026]} />
        </mesh>
      ))}
      {/* the socket mouth glows faintly when energized — the base pin
          contact is live inside the shell */}
      <mesh ref={socketGlow} position={[0, 1.07, 0.42]} material={socketGlowMat} visible={false}>
        <cylinderGeometry args={[0.066, 0.066, 0.006, 20]} />
      </mesh>
    </group>
  )
}

/** Lamp holder pedestal under the hero lamp — a real screw socket:
 *  wood pedestal, brass socket ring sized to the medium-screw base,
 *  ceramic seat and a small setscrew knob. */
export function LampHolder() {
  const wood = useWood('#6a4a2a', 0.85, useTiledWood('#6a4a2a', '#46301a', 17, 1, 1))
  const brass = useMetal('#b08d57', 0.9, 0.32)
  const ceramic = useMetal('#d8cdb4', 0.05, 0.55)
  return (
    <group position={[0, 0, 0.42]}>
      <mesh position={[0, 1.03, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.16, 0.19, 0.06, 22]} />
      </mesh>
      <mesh position={[0, 1.062, 0]} material={ceramic}>
        <cylinderGeometry args={[0.09, 0.1, 0.014, 20]} />
      </mesh>
      {/* socket shell — hugs the screw thread, leaves collar + upper
          thread turns visible above the rim */}
      <mesh position={[0, 1.093, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.079, 0.089, 0.038, 22]} />
      </mesh>
      {/* setscrew knob on the socket skirt */}
      <mesh position={[0.086, 1.088, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}>
        <cylinderGeometry args={[0.008, 0.008, 0.014, 10]} />
      </mesh>
    </group>
  )
}

/** Open notebook on the test bench — readings get written down (§6E). */
export function TestNotebook() {
  const paper = useWood('#efe6ce', 0.85)
  const cover = useWood('#5a3f24', 0.8)
  const graphite = useWood('#3a3a3c', 0.6)
  return (
    <group position={[0.58, 0, 0.06]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 1.012, 0]} material={cover} castShadow>
        <boxGeometry args={[0.26, 0.012, 0.18]} />
      </mesh>
      <mesh position={[-0.004, 1.021, 0]} rotation={[0, 0, 0.02]} material={paper}>
        <boxGeometry args={[0.24, 0.006, 0.16]} />
      </mesh>
      {/* pencil laid across */}
      <mesh position={[0.02, 1.028, 0.055]} rotation={[0, 0.5, 0]} material={graphite} castShadow>
        <cylinderGeometry args={[0.005, 0.005, 0.16, 8]} />
      </mesh>
    </group>
  )
}

