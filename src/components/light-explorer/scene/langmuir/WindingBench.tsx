'use client'

/**
 * WindingBench — the front-left station of the 1913 lab: the coil-winding
 * bench where ductile tungsten wire is wound onto a fine mandrel (the
 * geometry Langmuir's 1913 lamps actually used — a coiled filament runs
 * hot enough to be efficient without its tungsten boiling away). A
 * hand-crank winder, the wire spool, cut coil samples in dishes and the
 * tension watch. The mandrel is LIVE: while the optional Winding
 * Challenge runs, it spins with the visitor's feed and its speed tracks
 * liveWinding — the bench answers the visitor's hand.
 */

import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { liveWinding } from '@/lib/explorer-store'
import { motionPref } from '@/lib/motion-preference'
import { useMetal } from '../tungsten/workshop/shared'
import { coiledCoilPath } from '@/lib/coiled-coil'

const { damp } = MathUtils

/**
 * Local origin of the winding group (bench-local coordinates). The bench
 * itself sits front-left of the hero test bench, angled toward the room.
 */
const BENCH_POS: [number, number, number] = [0, 1.06, 0]
const DOUBLE_HELIX_SAMPLE = new THREE.TubeGeometry(coiledCoilPath(new THREE.Vector3(-0.12, 0, 0), new THREE.Vector3(0.12, 0, 0), 0.022, 0.0075), 560, 0.003, 7)

export function WindingBench({ incandescent = false }: { incandescent?: boolean }) {
  const iron = useMetal('#4a4a4e', 0.55, 0.5)
  const ironDark = useMetal('#35353a', 0.5, 0.58)
  const steel = useMetal('#9aa0a6', 0.85, 0.35)
  const brass = useMetal('#b08d57', 0.7, 0.34)
  const copper = useMetal('#a5673a', 0.8, 0.4)
  const woodMat = useMetal('#7a5a38', 0.05, 0.8)
  const dishGlass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#dfe8e6', metalness: 0.1, roughness: 0.18 }),
    [],
  )
  const coilMetal = useMetal('#6a6d72', 0.86, 0.44)
  const dialFace = useMetal('#f4ecd4', 0.05, 0.6)
  const needleRed = useMetal('#8a2f22', 0.4, 0.4)

  // ── the mandrel — spins with the game feed ────────────────
  const mandrel = useRef<THREE.Group>(null!)
  const spin = useRef(0)
  const coilScale = useRef(0.001)
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const winding = liveWinding.active && !liveWinding.won
    // idle: a slow lazy drift; winding: speed follows the visitor's feed
    const speed = winding ? 2 + liveWinding.feed * 14 : 0.15
    spin.current += dt * speed * (motionPref.reduced ? 0.15 : 1)
    if (mandrel.current) mandrel.current.rotation.z = spin.current
    // the coil on the mandrel grows with progress while winding
    const target = winding || liveWinding.won ? Math.max(0.06, liveWinding.progress) : 0.06
    coilScale.current = damp(coilScale.current, target, 3, dt)
    if (mandrel.current) {
      const coil = mandrel.current.getObjectByName('coil')
      if (coil) coil.scale.set(1, Math.max(0.06, coilScale.current), 1)
    }
  })

  return (
    <group position={BENCH_POS}>
      {incandescent && <group position={[0.37, 0.06, 0.3]}>
        <mesh material={woodMat}><boxGeometry args={[0.3, 0.025, 0.14]} /></mesh>
        <mesh position-y={0.042} geometry={DOUBLE_HELIX_SAMPLE} material={steel} />
      </group>}
      {/* ── hand-crank winding machine ───────────────────────── */}
      <group position={[-0.15, 0.02, 0.1]}>
        {/* cast base */}
        <mesh position={[0, 0.03, 0]} material={iron} castShadow>
          <boxGeometry args={[0.3, 0.06, 0.2]} />
        </mesh>
        {/* headstock with the mandrel nose */}
        <mesh position={[-0.1, 0.14, 0]} material={ironDark} castShadow>
          <boxGeometry args={[0.08, 0.2, 0.12]} />
        </mesh>
        <mesh position={[-0.04, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={steel}>
          <cylinderGeometry args={[0.012, 0.012, 0.1, 10]} />
        </mesh>
        {/* THE MANDREL with the growing coil */}
        <group ref={mandrel} position={[0.02, 0.2, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={steel}>
            <cylinderGeometry args={[0.005, 0.005, 0.24, 8]} />
          </mesh>
          {/* the coil being wound — scales with liveWinding.progress */}
          <mesh
            name="coil"
            position={[-0.06, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={coilMetal}
          >
            <cylinderGeometry args={[0.02, 0.02, 0.12, 12]} />
          </mesh>
        </group>
        {/* tailstock */}
        <mesh position={[0.14, 0.12, 0]} material={ironDark} castShadow>
          <boxGeometry args={[0.05, 0.16, 0.1]} />
        </mesh>
        {/* crank + hand wheel */}
        <group position={[0.19, 0.2, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={brass}>
            <cylinderGeometry args={[0.008, 0.008, 0.05, 8]} />
          </mesh>
          <mesh position={[0.05, 0, 0]} material={ironDark} castShadow>
            <torusGeometry args={[0.045, 0.008, 8, 24]} />
          </mesh>
          <mesh position={[0.05, 0, 0.045]} material={woodMat}>
            <cylinderGeometry args={[0.008, 0.008, 0.05, 8]} />
          </mesh>
        </group>
        {/* flywheel on the left of the headstock */}
        <mesh position={[-0.16, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={iron} castShadow>
          <torusGeometry args={[0.07, 0.012, 10, 28]} />
        </mesh>
      </group>

      {/* ── wire spool — the ductile tungsten supply ──────────── */}
      <group position={[0.32, 0.06, -0.12]}>
        <mesh position={[0, 0.025, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.05, 16]} />
        </mesh>
        <mesh position={[0, 0.1, 0]} material={copper}>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 16]} />
        </mesh>
        <mesh position={[0, 0.17, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
        </mesh>
        {/* fine wire leaving the spool toward the winder */}
        <mesh position={[-0.14, 0.12, 0.05]} rotation={[0, 0, 0.25]} material={steel}>
          <cylinderGeometry args={[0.0018, 0.0018, 0.3, 6]} />
        </mesh>
      </group>

      {/* ── finished coil samples in dishes ─────────────────── */}
      <group position={[0.45, 0.015, 0.22]}>
        <mesh material={dishGlass}>
          <cylinderGeometry args={[0.055, 0.045, 0.03, 14]} />
        </mesh>
        <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
          <torusGeometry args={[0.024, 0.0038, 8, 24]} />
        </mesh>
      </group>
      <group position={[0.3, 0.015, 0.28]}>
        <mesh material={dishGlass}>
          <cylinderGeometry args={[0.05, 0.042, 0.03, 14]} />
        </mesh>
        <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0.4, 0]} material={steel}>
          <torusGeometry args={[0.02, 0.0036, 8, 24]} />
        </mesh>
      </group>

      {/* ── tension watch pinned to the bench edge ──────────── */}
      <group position={[0.05, 0.03, 0.3]} rotation={[-0.5, 0, 0]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.02, 20]} />
        </mesh>
        <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]} material={dialFace}>
          <circleGeometry args={[0.05, 20]} />
        </mesh>
        <TensionNeedle needleRed={needleRed} />
      </group>

      {/* a modest work light over the winder — the bench reads even
          under the room's daylight rig, night mode included */}
      <pointLight position={[0, 0.75, 0.05]} color="#ffe8c0" distance={1.6} decay={2} intensity={0.55} />
    </group>
  )
}

/** The tension needle — reads liveWinding.tension while the game runs;
 *  parked at rest otherwise. */
function TensionNeedle({ needleRed }: { needleRed: THREE.Material }) {
  const needle = useRef<THREE.Group>(null!)
  const angle = useRef(0)
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const target = liveWinding.active
      ? -1.6 + Math.min(1, Math.max(0, liveWinding.tension)) * 3.2
      : -0.4
    angle.current = damp(angle.current, target, 6, dt)
    if (needle.current) needle.current.rotation.z = angle.current
  })
  return (
    <group ref={needle} position={[0, 0.012, 0]}>
      <mesh position={[0, 0, 0.018]} material={needleRed}>
        <boxGeometry args={[0.003, 0.0018, 0.042]} />
      </mesh>
    </group>
  )
}
