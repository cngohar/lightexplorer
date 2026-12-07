'use client'

/**
 * BrittleSample — the "Why was it so complicated?" interaction (§13).
 *
 * A straight sample of early non-ductile tungsten sits clamped on the
 * preparation bench. The visitor tries to BEND it: hold and pull, the
 * rod flexes a hair… and snaps. Early tungsten was non-ductile — which
 * is exactly why the 1904 lamp needed multiple sections and an elaborate
 * support structure. The lesson card (UI/tungsten) completes the
 * cause-and-effect chain.
 *
 * Polish: the rod visibly darkens at the center and micro-jitters as
 * the fracture approaches; on failure the stubs recoil apart and the
 * broken fragment falls, bounces once and settles on the bench.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityRank } from '@/lib/explorer-quality'
import { leAudio } from '@/lib/explorer-audio'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { motionPref } from '@/lib/motion-preference'
import { getSparkShardGeometry, stepBallisticBody, type BallisticBody } from '@/lib/particle-physics'

const damp = MathUtils.damp

export default function BrittleSample() {
  const quality = useQualityRank()
  const brittleSnapped = useExplorer((s) => s.brittleSnapped)
  const grabbing = useRef(false)
  const stress = useRef(0)
  const leftRef = useRef<THREE.Group>(null!)
  const rightRef = useRef<THREE.Group>(null!)
  const sampleRef = useRef<THREE.Group>(null!)
  const fragRef = useRef<THREE.Mesh>(null!)
  const ticked = useRef({ half: false, late: false })
  // fragment fall state (only animated once snapped)
  const fall = useRef({ vy: 0, y: 1.125, spin: 0, done: false, bounces: 0, x: 0.03 })
  const splintersRef = useRef<THREE.InstancedMesh>(null!)
  const splintersDone = useRef(true)
  const splinterAge = useRef(0)
  const splinterCount = quality === 2 ? 8 : quality === 1 ? 4 : 0
  const splinterGeo = useMemo(() => getSparkShardGeometry(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const splinters = useMemo<BallisticBody[]>(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * 2.399963) % (Math.PI * 2)
        return {
          x: 0,
          y: 1.125,
          z: 0,
          vx: Math.cos(a) * (0.12 + (i % 3) * 0.07),
          vy: 0.22 + (i % 4) * 0.09,
          vz: Math.sin(a) * (0.12 + (i % 3) * 0.07),
          bounces: 0,
        }
      }),
    [],
  )
  const [hover, setHover] = useState(false)
  const wasSnapped = useRef(false)

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6a6d72',
        roughness: 0.32,
        metalness: 0.9,
        toneMapped: false,
      }),
    [],
  )
  const crackColor = useMemo(() => new THREE.Color('#3d3f43'), [])
  const baseColor = useMemo(() => new THREE.Color('#6a6d72'), [])
  const brass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#b08d57', metalness: 0.9, roughness: 0.3 }),
    [],
  )
  const wood = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 0.85, metalness: 0.05 }),
    [],
  )

  // Release safety: pointerup anywhere ends the attempt (stress relaxes).
  useEffect(() => {
    const up = () => {
      grabbing.current = false
    }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  useEffect(() => {
    if (brittleSnapped && !wasSnapped.current) {
      fall.current = { vy: 0.12, y: 1.125, spin: 2.6, done: false, bounces: 0, x: 0.03 }
      ticked.current = { half: false, late: false }
      splintersDone.current = false
      splinterAge.current = 0
      for (let i = 0; i < splinters.length; i++) {
        const a = (i * 2.399963) % (Math.PI * 2)
        const s = splinters[i]
        s.x = 0
        s.y = 1.125
        s.z = 0
        s.vx = Math.cos(a) * (0.12 + (i % 3) * 0.07)
        s.vy = 0.22 + (i % 4) * 0.09
        s.vz = Math.sin(a) * (0.12 + (i % 3) * 0.07)
        s.bounces = 0
      }
    }
    wasSnapped.current = brittleSnapped
  }, [brittleSnapped, splinters])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = useExplorer.getState()
    if (grabbing.current && !st.brittleSnapped && st.entered && !st.buildActive) {
      const prev = stress.current
      stress.current = Math.min(1, stress.current + dt / 1.15)
      // hairline warning ticks as the crack runs
      if (!ticked.current.half && stress.current > 0.5) {
        ticked.current.half = true
        leAudio.buildTick()
      }
      if (!ticked.current.late && stress.current > 0.82) {
        ticked.current.late = true
        leAudio.buildTick()
      }
      if (stress.current >= 1 && prev < 1) {
        st.snapBrittleSample()
        leAudio.buildTick()
      }
    } else if (!st.brittleSnapped) {
      stress.current = damp(stress.current, 0, 6, dt)
      // clear tick flags in place — a fresh object literal here would
      // allocate on every frame of the decay
      if (ticked.current.half || ticked.current.late) {
        ticked.current.half = false
        ticked.current.late = false
      }
    } else {
      // snapped: let the warning tint/jitter decay with the piece at rest
      stress.current = damp(stress.current, 0, 4, dt)
    }

    const s = stress.current
    // Visual bend: each half rotates a hair as the visitor forces it —
    // but non-ductile metal barely yields before it breaks.
    if (leftRef.current) leftRef.current.rotation.z = s * 0.1
    if (rightRef.current) rightRef.current.rotation.z = -s * 0.28

    // Pre-fracture warning: the center darkens and the rod trembles.
    const warn = Math.max(0, (s - 0.55) / 0.45)
    mat.color.lerpColors(baseColor, crackColor, warn)
    if (sampleRef.current) {
      const jitter = warn > 0 && !motionPref.reduced && quality > 0
        ? Math.sin(clock.elapsedTime * (quality === 2 ? 82 : 62)) * (quality === 2 ? 0.003 : 0.0015) * warn
        : 0
      sampleRef.current.position.x = jitter
    }

    // Snapped: stubs recoil, fragment falls and settles.
    if (st.brittleSnapped && !fall.current.done) {
      const f = fall.current
      f.vy -= 4.2 * dt
      f.y += f.vy * dt
      if (f.y <= 1.018) {
        f.y = 1.018
        const maxBounces = motionPref.reduced ? 0 : quality === 2 ? 2 : quality === 1 ? 1 : 0
        if (f.bounces < maxBounces && Math.abs(f.vy) > 0.15) {
          f.vy = -f.vy * (quality === 2 ? f.bounces === 0 ? 0.42 : 0.18 : 0.3)
          f.bounces++
        } else {
          f.done = true
          f.vy = 0
        }
      }
      if (quality === 2 && !motionPref.reduced) f.x += 0.018 * dt
      f.spin = damp(f.spin, quality === 2 ? 0.28 : 0.4, 2.4, dt)
      if (fragRef.current) {
        fragRef.current.position.x = f.x
        fragRef.current.position.y = f.y
        fragRef.current.rotation.z = f.spin
      }
    }

    if (splintersRef.current) {
      const showSplinters = st.brittleSnapped && splinterCount > 0 && !motionPref.reduced && splinterAge.current < 1.8
      splintersRef.current.visible = showSplinters
      if (showSplinters && !splintersDone.current) {
        splinterAge.current += dt
        for (let i = 0; i < splinterCount; i++) {
          const s = splinters[i]
          stepBallisticBody(s, dt, {
            gravity: 4.2,
            drag: 0.9,
            floorY: 1.057,
            restitution: 0.35,
            maxBounces: quality === 2 ? 2 : 1,
          })
          dummy.position.set(s.x, s.y, s.z)
          dummy.rotation.set(splinterAge.current * 10 + i, i * 1.1, splinterAge.current * 8)
          dummy.scale.setScalar(quality === 2 ? 0.0022 : 0.0018)
          dummy.updateMatrix()
          splintersRef.current.setMatrixAt(i, dummy.matrix)
        }
        splintersRef.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (!st.entered || st.buildActive || st.brittleSnapped) return
    st.hideHint()
    grabbing.current = true
  }

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (st.brittleSnapped) return
    setHover(true)
    setSceneCursor(e, 'pointer')
  }

  const onOut = (e: ThreeEvent<PointerEvent>) => {
    setHover(false)
    setSceneCursor(e, 'grab')
  }

  // Sample geometry: a straight rod clamped between two posts.
  // Halves bend around the center joint while under stress.
  const intact = !brittleSnapped
  const rodSegments = quality === 0 ? 6 : quality === 1 ? 8 : 12

  return (
    <group position={[-1.06, 0, 0.58]} rotation={[0, -0.42, 0]}>
      {/* wooden mount block */}
      <mesh position={[0, 1.03, 0]} material={wood} castShadow>
        <boxGeometry args={[0.26, 0.05, 0.1]} />
      </mesh>
      {/* clamp posts */}
      <mesh position={[-0.095, 1.09, 0]} material={brass}>
        <cylinderGeometry args={[0.008, 0.008, 0.1, quality === 2 ? 12 : 8]} />
      </mesh>
      <mesh position={[0.095, 1.09, 0]} material={brass}>
        <cylinderGeometry args={[0.008, 0.008, 0.1, quality === 2 ? 12 : 8]} />
      </mesh>
      {quality >= 1 && [-0.095, 0.095].map((cx) => (
        <mesh key={cx} position={[cx, 1.142, 0]} material={brass}>
          <cylinderGeometry args={[0.011, 0.011, 0.008, quality === 2 ? 12 : 8]} />
        </mesh>
      ))}

      {/* the sample */}
      <group
        ref={sampleRef}
        onPointerDown={onDown}
        onPointerOver={onOver}
        onPointerOut={onOut}
        userData={{ componentId: 'brittle-sample' }}
      >
        {/* Generous invisible hit zone — the tungsten rod itself is only
            ~2 px wide on screen at bench distance, impossible to aim for. */}
        <mesh position={[0, 1.125, 0]} visible={intact}>
          <boxGeometry args={[0.36, 0.16, 0.1]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {/* intact rod (both halves bend under stress) */}
        <group visible={intact}>
          <group ref={leftRef} position={[-0.09, 1.125, 0]}>
            <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
              <cylinderGeometry args={[0.0045, 0.0045, 0.09, rodSegments]} />
            </mesh>
          </group>
          <group ref={rightRef} position={[0.09, 1.125, 0]}>
            <mesh position={[-0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
              <cylinderGeometry args={[0.0045, 0.0045, 0.09, rodSegments]} />
            </mesh>
          </group>
          {hover && (
            <mesh position={[0, 1.19, 0]}>
              <sphereGeometry args={[0.006, quality === 2 ? 12 : quality === 1 ? 8 : 6, quality === 2 ? 10 : quality === 1 ? 8 : 6]} />
              <meshBasicMaterial color="#c98a2e" transparent opacity={0.7} />
            </mesh>
          )}
        </group>
        {/* snapped: stubs sag away from the middle, fragment falls */}
        <group visible={!intact}>
          <group position={[-0.09, 1.125, 0]} rotation={[0, 0, -0.5]}>
            <mesh position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat}>
              <cylinderGeometry args={[0.0045, 0.0045, 0.075, rodSegments]} />
            </mesh>
          </group>
          <group position={[0.09, 1.125, 0]} rotation={[0, 0, 0.62]}>
            <mesh position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat}>
              <cylinderGeometry args={[0.0045, 0.0045, 0.075, rodSegments]} />
            </mesh>
          </group>
          {/* fallen fragment — animated by the frame loop until it settles */}
          <mesh
            ref={fragRef}
            position={[0.03, 1.125, 0.02]}
            rotation={[0, 0.4, 1.57]}
            material={mat}
          >
            <cylinderGeometry args={[0.0045, 0.0045, 0.05, rodSegments]} />
          </mesh>
          {splinterCount > 0 && (
            <instancedMesh ref={splintersRef} args={[splinterGeo, mat, splinterCount]} visible={false} raycast={() => null} />
          )}
        </group>
      </group>
    </group>
  )
}
