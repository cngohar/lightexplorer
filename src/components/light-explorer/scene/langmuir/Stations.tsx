'use client'

/**
 * Stations of the 1913 laboratory:
 *   E. Test bench (hero)      — socket standard, knife switch, metering
 *                               panel with two brass dials, wiring
 *   A. Gas station (left)     — nitrogen cylinder, regulator, rubber
 *                               line, manometer stand, hand vacuum pump
 *   B. Comparison rack (right)— aged vacuum bulb vs gas-filled bulb,
 *                               the 100-hour life-test rack, a burnt rod
 *   C. Plotting desk (back)   — notebook, assay balance, inkwell
 *
 * The rack's middle lamp doubles as the game's live test lamp: while
 * the Langmuir burn card runs, it glows and browns with the visitor's
 * settings (liveGasGame channel).
 */

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer, liveSim, liveGasGame } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { makeSoftDiscTexture, makeRadialGlowTexture } from '@/lib/scene-textures'
import { dialTexture, brassLabelTexture, brassTexture } from '../tungsten/period-textures'
import { useWood, useMetal, useJarGlass, CurvedWire, WireBetween } from '../tungsten/workshop/shared'

const { damp } = MathUtils

// ── Station E — the test bench (hero) ───────────────────────

/** Socket standard: the lamp screws into a brass cup at y 1.16. */
export function LampHolder() {
  const wood = useWood('#6e5238', 0.8)
  const brass = useMetal('#b08d57', 0.62, 0.36)
  const iron = useMetal('#4a453e', 0.6, 0.5)
  return (
    <group>
      {/* wooden standard from bench top to the socket */}
      <mesh position={[0, 0.955, 0.35]} material={wood} castShadow>
        <boxGeometry args={[0.1, 0.35, 0.1]} />
      </mesh>
      {/* foot */}
      <mesh position={[0, 0.795, 0.35]} material={iron}>
        <boxGeometry args={[0.24, 0.03, 0.24]} />
      </mesh>
      {/* brass socket cup the base screws into */}
      <mesh position={[0, 1.145, 0.35]} material={brass} castShadow>
        <cylinderGeometry args={[0.062, 0.058, 0.07, 18]} />
      </mesh>
      {/* socket collar detail */}
      <mesh position={[0, 1.183, 0.35]} material={brass}>
        <torusGeometry args={[0.06, 0.006, 8, 22]} />
      </mesh>
    </group>
  )
}

/** Knife switch — the lever visibly throws when the circuit closes. */
export function TestSwitch() {
  const wood = useWood('#5a4630', 0.75)
  const brass = useMetal('#b08d57', 0.7, 0.32)
  const knob = useMetal('#7a5a20', 0.6, 0.4)
  const lever = useRef<THREE.Group>(null!)
  const st = useExplorer((s) => s.powered)
  useFrame((_, rawDt) => {
    if (lever.current) {
      const target = st ? -0.85 : 0.75
      lever.current.rotation.z = damp(lever.current.rotation.z, target, 9, Math.min(rawDt, 0.1))
    }
  })
  return (
    <group position={[-0.85, 0.795, 0.22]} rotation={[0, 0.3, 0]}>
      <mesh material={wood} castShadow>
        <boxGeometry args={[0.3, 0.035, 0.13]} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.032, 0]} material={brass}>
          <boxGeometry args={[0.05, 0.03, 0.09]} />
        </mesh>
      ))}
      {/* lever pivots at the left clip */}
      <group ref={lever} position={[-0.1, 0.048, 0]}>
        <mesh position={[0.1, 0.012, 0]} material={brass}>
          <boxGeometry args={[0.2, 0.016, 0.03]} />
        </mesh>
        <mesh position={[0.205, 0.03, 0]} material={knob}>
          <sphereGeometry args={[0.022, 12, 10]} />
        </mesh>
      </group>
    </group>
  )
}

/** Metering panel: two brass dials on an angled slate — Langmuir's
 *  laboratory was built on measurement, and the bench shows it. */
export function MeteringPanel() {
  const slate = useWood('#3d3a34', 0.65)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const amps = useMemo(() => dialTexture('AMPERES', 2), [])
  const volts = useMemo(() => dialTexture('VOLTS', 3), [])
  const needleA = useRef<THREE.Mesh>(null!)
  const needleV = useRef<THREE.Mesh>(null!)
  const glowRef = useRef<THREE.PointLight>(null!)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const b = st.broken ? 0 : liveSim.brightness
    const flicker =
      b > 0.05 && !motionPref.reduced
        ? 1 + Math.sin(clock.elapsedTime * 9.1) * 0.025
        : 1
    // Needle mapping — the dialTexture faces print a 90° upper arc with
    // "0" at 135° and full scale at 45°. The needle tip sits at
    // (90° + rotation.z), so rest = +45° and full deflection = −45°.
    const live = st.powered && !st.broken
    const aAngle = live ? Math.PI * 0.25 - Math.min(1, b) * flicker * Math.PI * 0.5 : Math.PI * 0.25
    const vAngle = live ? Math.PI * 0.25 - (st.voltage / 220) * Math.PI * 0.5 : Math.PI * 0.25
    if (needleA.current) {
      needleA.current.rotation.z = damp(needleA.current.rotation.z, aAngle, 6, dt)
    }
    if (needleV.current) {
      needleV.current.rotation.z = damp(needleV.current.rotation.z, vAngle, 6, dt)
    }
    if (glowRef.current) {
      glowRef.current.intensity = live ? 0.28 * flicker : 0
      glowRef.current.visible = glowRef.current.intensity > 0.01
    }
  })

  const dialFace = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#f3ecd8', toneMapped: true }),
    [],
  )

  const dial = (
    tex: THREE.Texture,
    needleRef: React.RefObject<THREE.Mesh>,
    x: number,
  ) => (
    <group position={[x, 0.28, 0.085]} rotation={[-0.5, 0, 0]}>
      <mesh material={brass}>
        <torusGeometry args={[0.085, 0.008, 8, 28]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={dialFace}>
        <circleGeometry args={[0.082, 28]} />
      </mesh>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial map={tex} attach="material" toneMapped />
        <circleGeometry args={[0.08, 28]} />
      </mesh>
      <group ref={needleRef} position={[0, 0.012, 0]}>
        <mesh position={[0, 0.038, 0]}>
          <boxGeometry args={[0.006, 0.07, 0.002]} />
        </mesh>
      </group>
    </group>
  )

  return (
    <group position={[0.98, 0.795, 0.12]} rotation={[0, -0.28, 0]}>
      {/* angled slate board */}
      <mesh position={[0, 0.19, 0.02]} rotation={[-0.24, 0, 0]} material={slate} castShadow>
        <boxGeometry args={[0.62, 0.5, 0.04]} />
      </mesh>
      {dial(amps, needleA, -0.16)}
      {dial(volts, needleV, 0.16)}
      {/* brass binding posts */}
      {[-0.26, 0.26].map((x) => (
        <mesh key={x} position={[x, 0.03, 0.05]} material={brass}>
          <cylinderGeometry args={[0.012, 0.012, 0.045, 10]} />
        </mesh>
      ))}
      <pointLight ref={glowRef} position={[0, 0.34, 0.4]} color="#ffe2b0" distance={1.1} decay={2} intensity={0} />
    </group>
  )
}

/** Cloth-covered wiring across the test bench. */
export function TestWiring() {
  const copper = useMetal('#8a4a2a', 0.5, 0.6)
  return (
    <group>
      {/* socket standard → panel */}
      <CurvedWire
        points={[
          [0.05, 0.95, 0.35],
          [0.45, 0.83, 0.3],
          [0.85, 0.85, 0.2],
          [0.98, 0.83, 0.17],
        ]}
        radius={0.008}
        material={copper}
      />
      {/* standard → switch */}
      <CurvedWire
        points={[
          [-0.05, 0.93, 0.35],
          [-0.4, 0.82, 0.34],
          [-0.72, 0.82, 0.28],
          [-0.85, 0.815, 0.24],
        ]}
        radius={0.008}
        material={copper}
      />
    </group>
  )
}

// ── Station A — the gas station (left) ──────────────────────

export function GasStation({ incandescent = false }: { incandescent?: boolean }) {
  const steel = useMetal('#5a6e5a', 0.55, 0.45)
  const steelDark = useMetal('#42523f', 0.5, 0.55)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const rubber = useMetal('#3a2f28', 0.2, 0.8)
  const wood = useWood('#6e5238', 0.8)
  const glass = useJarGlass('#e8f0ea')
  const mercury = useMetal('#aab4b8', 0.9, 0.25)
  const label = useMemo(
    () => brassLabelTexture(incandescent ? ['ARGON-RICH MIX', 'LAMP FILL', 'KEEP DRY'] : ['NITROGEN', 'COMPRESSED — 1913', 'KEEP DRY']),
    [incandescent],
  )
  // Live micro-detail: the regulator hand wheel turns while a valve is
  // open, and the manometer's mercury columns shift with the fill —
  // the station MEASURES what the Gas panel commands.
  const wheel = useRef<THREE.Group>(null!)
  const colL = useRef<THREE.Mesh>(null!)
  const colR = useRef<THREE.Mesh>(null!)
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    const flowing = !st.buildActive && st.gasValve !== 'closed'
    if (wheel.current && flowing && !motionPref.reduced) {
      // spin about the wheel's own axle (local Z, then the X-tilt is
      // applied by the group's Euler order — the tilt stays fixed)
      wheel.current.rotation.z += dt * (st.gasValve === 'filling' ? 1.7 : -1.7)
    }
    const f = st.gasFill
    if (colL.current) {
      const h = 0.07 + f * 0.12
      colL.current.scale.y = h
      colL.current.position.y = 0.165 + h / 2
    }
    if (colR.current) {
      const h = 0.07 - f * 0.05
      colR.current.scale.y = h
      colR.current.position.y = 0.165 + h / 2
    }
  })

  return (
    <group>
      {/* the cylinder — a period green tank on the floor beside the bench */}
      <group position={[0.05, 0, -1.5]}>
        <mesh position={[0, 0.62, 0]} material={steel} castShadow>
          <cylinderGeometry args={[0.115, 0.115, 1.16, 20]} />
        </mesh>
        <mesh position={[0, 1.24, 0]} material={steel}>
          <sphereGeometry args={[0.115, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* boot */}
        <mesh position={[0, 0.035, 0]} material={steelDark}>
          <cylinderGeometry args={[0.13, 0.14, 0.07, 18]} />
        </mesh>
        {/* valve block */}
        <mesh position={[0, 1.31, 0]} material={brass}>
          <cylinderGeometry args={[0.035, 0.045, 0.09, 14]} />
        </mesh>
        {/* regulator with its dial */}
        <mesh position={[0, 1.42, 0]} material={brass}>
          <cylinderGeometry args={[0.032, 0.032, 0.07, 14]} />
        </mesh>
        <mesh position={[0.045, 1.44, 0]} rotation={[0, 0, Math.PI / 2.3]} material={brass}>
          <cylinderGeometry args={[0.036, 0.036, 0.03, 18]} />
        </mesh>
        {/* hand wheel — spins while a gas valve is open */}
        <group ref={wheel} position={[0, 1.47, 0]} rotation={[0.4, 0, 0]}>
          <mesh material={steelDark}>
            <torusGeometry args={[0.045, 0.008, 8, 20]} />
          </mesh>
          {/* spokes so the rotation reads */}
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0]} material={steelDark}>
              <boxGeometry args={[0.042, 0.008, 0.006]} />
            </mesh>
          ))}
        </group>
        {/* painted label band */}
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.1165, 0.1165, 0.3, 20, 1, true]} />
        </mesh>
        <mesh position={[0, 0.78, 0.001]}>
          <cylinderGeometry args={[0.117, 0.117, 0.3, 20, 1, true]} />
        </mesh>
        <mesh position={[0, 0.78, 0.002]} rotation={[0, 0.35, 0]}>
          <meshBasicMaterial map={label} attach="material" toneMapped />
          <cylinderGeometry args={[0.117, 0.117, 0.3, 20, 1, true]} />
        </mesh>
      </group>

      {/* processing stand on the bench: manometer + fill valve block */}
      <group position={[-0.55, 0.795, -0.35]} rotation={[0, 0.5, 0]}>
        {/* wooden manometer stand */}
        <mesh position={[0, 0.19, 0]} material={wood} castShadow>
          <boxGeometry args={[0.16, 0.38, 0.05]} />
        </mesh>
        <mesh position={[0, 0.395, 0]} material={wood}>
          <boxGeometry args={[0.2, 0.03, 0.07]} />
        </mesh>
        {/* U-tube manometer (two glass legs + scale card + mercury) */}
        <mesh position={[-0.03, 0.28, 0.035]} material={glass}>
          <cylinderGeometry args={[0.007, 0.007, 0.24, 10]} />
        </mesh>
        <mesh position={[0.03, 0.28, 0.035]} material={glass}>
          <cylinderGeometry args={[0.007, 0.007, 0.24, 10]} />
        </mesh>
        <mesh position={[0, 0.245, 0.032]} material={glass}>
          <torusGeometry args={[0.03, 0.007, 8, 14, Math.PI]} />
        </mesh>
        {/* mercury columns — the left rises with the fill, the right sinks */}
        <mesh ref={colL} position={[-0.03, 0.2, 0.035]} material={mercury}>
          <cylinderGeometry args={[0.0045, 0.0045, 1, 8]} />
        </mesh>
        <mesh ref={colR} position={[0.03, 0.2, 0.035]} material={mercury}>
          <cylinderGeometry args={[0.0045, 0.0045, 1, 8]} />
        </mesh>
        <mesh position={[0, 0.3, 0.028]}>
          <planeGeometry args={[0.11, 0.16]} />
        </mesh>
        {/* scale card face */}
        <mesh position={[0, 0.3, 0.024]}>
          <meshBasicMaterial color="#efe6cd" toneMapped />
          <planeGeometry args={[0.11, 0.16]} />
        </mesh>
        {/* fill valve block the rubber line lands on */}
        <mesh position={[0.16, 0.03, 0.06]} material={brass}>
          <boxGeometry args={[0.1, 0.05, 0.07]} />
        </mesh>
        <mesh position={[0.16, 0.062, 0.06]} rotation={[0.4, 0, 0]} material={steelDark}>
          <torusGeometry args={[0.028, 0.006, 8, 16]} />
        </mesh>
      </group>

      {/* rubber gas line: cylinder regulator → bench fill valve */}
      <CurvedWire
        points={[
          [0.09, 1.4, -1.5],
          [0.5, 1.15, -1.35],
          [0.75, 0.9, -1.0],
          [0.7, 0.9, -0.55],
          [0.05, 0.86, -0.4],
          [-0.39, 0.84, -0.31],
        ]}
        radius={0.014}
        material={rubber}
      />

      {/* hand vacuum pump clamped to the bench front */}
      <group position={[0.35, 0.795, 0.3]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.06, 0]} material={steel} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.14, 14]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={steelDark}>
          <cylinderGeometry args={[0.014, 0.014, 0.2, 8]} />
        </mesh>
        <mesh position={[0, 0.31, 0]} rotation={[0.3, 0, 0.5]} material={wood}>
          <cylinderGeometry args={[0.011, 0.011, 0.16, 8]} />
        </mesh>
        <mesh position={[0.028, 0.38, 0.01]} material={wood}>
          <sphereGeometry args={[0.024, 10, 8]} />
        </mesh>
      </group>
    </group>
  )
}

// ── Station B — the comparison rack (right) ─────────────────

/** One small display bulb on a wooden stand. */
function DisplayBulb({
  pos,
  blackened,
  label,
}: {
  pos: [number, number, number]
  blackened: boolean
  label: string
}) {
  const glass = useJarGlass(blackened ? '#b8ac96' : '#e8f0ea')
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const wood = useWood('#6e5238', 0.8)
  const deadMetal = useMetal('#2e2a24', 0.6, 0.6)
  const coilMetal = useMetal('#8a8d92', 0.7, 0.4)
  const card = useMemo(() => brassLabelTexture([label]), [label])
  const cardMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: card, toneMapped: true }),
    [card],
  )
  return (
    <group position={pos}>
      <mesh position={[0, 0.05, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 0.1, 14]} />
      </mesh>
      <mesh position={[0, 0.135, 0]} material={brass}>
        <cylinderGeometry args={[0.028, 0.028, 0.05, 12]} />
      </mesh>
      {/* small envelope */}
      <mesh position={[0, 0.29, 0]} material={glass} castShadow>
        <sphereGeometry args={[0.075, 22, 16]} />
      </mesh>
      <mesh position={[0, 0.215, 0]} material={glass}>
        <cylinderGeometry args={[0.028, 0.045, 0.06, 14]} />
      </mesh>
      {/* inner: dead straight filament (aged) or a tiny clear coil */}
      {blackened ? (
        <mesh position={[0, 0.29, 0]} material={deadMetal}>
          <torusGeometry args={[0.028, 0.0035, 6, 20, Math.PI]} />
        </mesh>
      ) : (
        <mesh position={[0, 0.29, 0]} material={coilMetal}>
          <torusGeometry args={[0.02, 0.003, 8, 26]} />
        </mesh>
      )}
      {/* soot veil on the aged one */}
      {blackened && (
        <mesh position={[0, 0.29, 0]}>
          <meshBasicMaterial color="#4a4034" transparent opacity={0.42} depthWrite={false} attach="material" />
          <sphereGeometry args={[0.073, 18, 14]} />
        </mesh>
      )}
      {/* label card leaning against the stand */}
      <mesh position={[0.09, 0.075, 0.05]} rotation={[0.25, -0.5, 0]} material={cardMat}>
        <planeGeometry args={[0.13, 0.045]} />
      </mesh>
    </group>
  )
}

/** The life-test rack — three burning lamps whose middle bulb doubles
 *  as the game's live test lamp while the Langmuir burn card is open. */
export function LifeTestRack() {
  const wood = useWood('#5a4630', 0.78)
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const glass = useJarGlass('#e8f0ea')
  const sootMetal = useMetal('#26221c', 0.5, 0.7)
  const glowTex = useMemo(
    () => makeRadialGlowTexture('rgba(255,238,200,1)', 'rgba(255,185,95,0.4)', 'rgba(255,140,50,0)'),
    [],
  )
  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTex,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [glowTex],
  )
  /** Rack-lamp glass tint — reads blackening for BOTH the idle story
   *  (a lightly aged rack) and the game's live test lamp. */
  const sootMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#4a4034',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  )
  const light = useRef<THREE.PointLight>(null!)

  useFrame(({ clock }, rawDt) => {
    const t = clock.elapsedTime
    const game = liveGasGame.active
    // idle: the rack burns gently at its own operating point (this is a
    // lamp bank, after all); game: follow the visitor's run.
    const flicker = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 11.7) * 0.06 + Math.sin(t * 5.1) * 0.04
    const b = game ? liveGasGame.glow * flicker : (0.62 + 0.08 * Math.sin(t * 0.7)) * flicker
    const [r, g, ch] = glowColorAt(game ? Math.max(0.35, liveGasGame.glow * 1.05) : 0.86)
    glowMat.color.setRGB(r, g, ch)
    glowMat.opacity = Math.min(0.9, b * 0.75)
    sootMat.opacity = game ? liveGasGame.blackening * 0.5 : 0.12
    if (light.current) {
      const night = useExplorer.getState().nightMode ? 1.6 : 0.5
      light.current.intensity = Math.min(2.2, b * night * 1.7)
      light.current.color.setRGB(r, g, ch)
      light.current.visible = light.current.intensity > 0.01
    }
  })

  return (
    <group position={[0.15, 0.795, -0.5]} rotation={[0, -0.3, 0]}>
      {/* frame: two posts + top board + shelf */}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 0.33, 0]} material={wood} castShadow>
          <boxGeometry args={[0.05, 0.66, 0.05]} />
        </mesh>
      ))}
      <mesh position={[0, 0.68, 0]} material={wood}>
        <boxGeometry args={[0.98, 0.045, 0.09]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={wood}>
        <boxGeometry args={[0.98, 0.04, 0.16]} />
      </mesh>
      {/* three sockets hanging under the top board */}
      {[-0.3, 0, 0.3].map((x) => (
        <mesh key={`s${x}`} position={[x, 0.635, 0]} material={brass}>
          <cylinderGeometry args={[0.026, 0.03, 0.05, 12]} />
        </mesh>
      ))}
      {/* three small burning lamps */}
      {[-0.3, 0, 0.3].map((x) => (
        <group key={`l${x}`} position={[x, 0.545, 0]}>
          <mesh material={glass} castShadow>
            <sphereGeometry args={[0.062, 20, 14]} />
          </mesh>
          <mesh position={[0, 0.075, 0]} material={brass}>
            <cylinderGeometry args={[0.02, 0.024, 0.045, 10]} />
          </mesh>
          {/* glowing filament knot */}
          <mesh position={[0, -0.005, 0]}>
            <sphereGeometry args={[0.012, 10, 8]} />
          </mesh>
        </group>
      ))}
      {/* shared glow sprite + glass tint on the MIDDLE (test) lamp */}
      <sprite position={[0, 0.54, 0]} material={glowMat} scale={[0.5, 0.5, 1]} />
      <mesh position={[0, 0.545, 0]} material={sootMat}>
        <sphereGeometry args={[0.064, 18, 14]} />
      </mesh>
      <pointLight ref={light} position={[0, 0.62, 0.15]} distance={4.2} decay={1.8} intensity={0.5} color="#ffc880" />
      {/* burnt straight-rod sample in a small dish (what failure looks like) */}
      <group position={[-0.62, 0.07, 0.12]} rotation={[0, 0.4, 0]}>
        <mesh material={brass}>
          <cylinderGeometry args={[0.055, 0.045, 0.02, 16]} />
        </mesh>
        <mesh position={[0.01, 0.024, 0]} rotation={[0, 0.2, 0.06]} material={sootMetal}>
          <cylinderGeometry args={[0.0032, 0.0038, 0.075, 8]} />
        </mesh>
      </group>
    </group>
  )
}

export function CompareBench({ incandescent = false }: { incandescent?: boolean }) {
  return (
    <group>
      <DisplayBulb pos={[-0.72, 0, 0.22]} blackened={!incandescent} label={incandescent ? 'SINGLE COIL' : 'MAZDA “B” · VACUUM'} />
      <DisplayBulb pos={[-0.4, 0, 0.34]} blackened={false} label={incandescent ? 'DOUBLE COIL' : 'MAZDA “C” · NITROGEN'} />
      <LifeTestRack />
    </group>
  )
}

// ── Station C — the plotting desk (back) ────────────────────

export function MeasureDesk({ incandescent = false }: { incandescent?: boolean }) {
  const wood = useWood('#7a5c3c', 0.8)
  const paper = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f4eeda', roughness: 0.9 }),
    [],
  )
  const ink = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1c1a18', roughness: 0.25, metalness: 0.2 }),
    [],
  )
  const brass = useMetal('#b08d57', 0.65, 0.35)
  const label = useMemo(
    () => brassLabelTexture(incandescent ? ['LAMP TEST RECORDS', 'COIL COMPARISON'] : ['NOTEBOOKS — HEAT LOSS & EVAPORATION', 'I. LANGMUIR']),
    [incandescent],
  )
  const cardMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: label, toneMapped: true }),
    [label],
  )
  return (
    <group position={[-1.0, 0, -2.5]}>
      {/* desk */}
      <mesh position={[0, 0.76, 0]} material={wood} castShadow>
        <boxGeometry args={[1.5, 0.05, 0.8]} />
      </mesh>
      {[-0.66, 0.66].map((x) => (
        <mesh key={x} position={[x, 0.38, 0]} material={wood} castShadow>
          <boxGeometry args={[0.07, 0.76, 0.7]} />
        </mesh>
      ))}
      {/* drawer rail */}
      <mesh position={[0, 0.66, 0.36]} material={useWood('#6a4e32', 0.75)}>
        <boxGeometry args={[1.36, 0.12, 0.03]} />
      </mesh>
      {/* open notebook with plotted pages */}
      <group position={[-0.3, 0.79, 0.05]} rotation={[0, 0.18, 0]}>
        <mesh material={paper} castShadow>
          <boxGeometry args={[0.42, 0.012, 0.3]} />
        </mesh>
        <mesh position={[0, 0.008, 0]}>
          <meshBasicMaterial color="#8a7a5a" toneMapped attach="material" />
          <planeGeometry args={[0.4, 0.28]} />
        </mesh>
      </group>
      {/* inkwell + pen */}
      <mesh position={[0.28, 0.82, 0.16]} material={ink}>
        <cylinderGeometry args={[0.03, 0.026, 0.05, 12]} />
      </mesh>
      <mesh position={[0.36, 0.8, 0.1]} rotation={[0, 0.5, 1.3]} material={wood}>
        <cylinderGeometry args={[0.004, 0.005, 0.16, 6]} />
      </mesh>
      {/* small brass assay balance */}
      <group position={[0.42, 0.79, -0.16]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.05, 0]} material={brass}>
          <cylinderGeometry args={[0.012, 0.02, 0.1, 10]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}>
          <cylinderGeometry args={[0.004, 0.004, 0.26, 8]} />
        </mesh>
        {[-0.12, 0.12].map((x) => (
          <mesh key={x} position={[x, 0.11, 0]} material={brass}>
            <cylinderGeometry args={[0.03, 0.024, 0.012, 12]} />
          </mesh>
        ))}
      </group>
      {/* drawer label */}
      <mesh position={[0, 0.66, 0.38]} material={cardMat}>
        <planeGeometry args={[0.4, 0.05]} />
      </mesh>
    </group>
  )
}

/** Gas-motes-free dust + grounding strip for the room (shared look). */
export function GroundingStrip() {
  const copper = useMetal('#8a5a2a', 0.55, 0.5)
  return (
    <group>
      {/* copper earth strap along the back wainscot */}
      <CurvedWire
        points={[
          [-4.2, 1.02, -3.52],
          [-2.0, 1.0, -3.5],
          [0.6, 1.01, -3.51],
          [3.2, 0.99, -3.5],
          [4.9, 1.0, -3.52],
        ]}
        radius={0.006}
        material={copper}
      />
    </group>
  )
}
