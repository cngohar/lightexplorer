'use client'

import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  TubeGeometry,
  Vector3,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type PointLight,
} from 'three'
import { liveSim } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { useQualityAtLeast, useQualityRank } from '@/lib/explorer-quality'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'

const BODY = 1.48
const RADIUS = 0.044
const COIL_EDGE = 0.019
const WALL_EDGE = 0.037
const TUNGSTEN_VAPOR = new Color('#ffcf78')
const HALOGENATED_TUNGSTEN = new Color('#d88ef0')

const AXIAL_COIL = new TubeGeometry(
  new CatmullRomCurve3(
    Array.from({ length: 181 }, (_, i) => {
      const t = i / 180
      return new Vector3(
        -0.54 + t * 1.08,
        Math.cos(t * Math.PI * 34) * 0.014,
        Math.sin(t * Math.PI * 34) * 0.014,
      )
    }),
  ),
  180,
  0.0028,
  5,
)

const PARTICLE_SEEDS = [
  { x: -0.38, phase: 0.2, angle: 0.4 },
  { x: -0.2, phase: 1.5, angle: 2.1 },
  { x: -0.04, phase: 2.8, angle: 4.0 },
  { x: 0.14, phase: 0.9, angle: 5.2 },
  { x: 0.3, phase: 3.6, angle: 1.3 },
  { x: 0.44, phase: 4.9, angle: 3.3 },
]

export function HalogenEndCap({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.046, 0.046, 0.11, 20]} />
        <meshStandardMaterial color="#e5d7b8" roughness={0.62} />
      </mesh>
      <mesh position-x={Math.sign(position[0]) * 0.056} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.022, 0.022, 0.02, 16]} />
        <meshStandardMaterial color="#b08d57" metalness={0.65} roughness={0.35} />
      </mesh>
    </group>
  )
}

export function HalogenSupports() {
  return (
    <group>
      {[-0.36, 0, 0.36].map((x, idx) => (
        <group key={x} position-x={x}>
          <mesh rotation-x={idx % 2 === 0 ? 0 : Math.PI / 2}>
            <torusGeometry args={[0.024, 0.0022, 6, 18]} />
            <meshStandardMaterial color="#9c9890" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position-y={idx % 2 === 0 ? -0.032 : 0.032}>
            <cylinderGeometry args={[0.002, 0.002, 0.022, 6]} />
            <meshStandardMaterial color="#9c9890" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function QuartzlineTube({
  mounted = false,
  capped = false,
  iodine = false,
  exhaustOpen = false,
  cutaway = false,
  lit = false,
  live = false,
  ramp,
}: {
  mounted?: boolean
  capped?: boolean
  iodine?: boolean
  exhaustOpen?: boolean
  cutaway?: boolean
  lit?: boolean
  live?: boolean
  ramp?: RefObject<number>
}) {
  const coilMat = useRef<MeshStandardMaterial>(null)
  const filmMat = useRef<MeshStandardMaterial>(null)
  const light = useRef<PointLight>(null)
  const particles = useRef<(Group | null)[]>([])
  const particleCores = useRef<(Mesh | null)[]>([])
  const particleLigandsA = useRef<(Mesh | null)[]>([])
  const particleLigandsB = useRef<(Mesh | null)[]>([])
  const deposits = useRef<(Mesh | null)[]>([])
  const cycleTime = useRef(0)
  const hoverStir = useRef(0)

  const cycleVisible = cutaway && iodine && (live || lit)
  const seeds = useMemo(() => PARTICLE_SEEDS, [])
  const quality = useQualityRank()
  const medium = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const particleCount = high ? seeds.length : medium ? 3 : 0
  const shellSegments = high ? 44 : medium ? 28 : 20

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.06)
    const heat = live ? liveSim.heat : lit ? MathUtils.smoothstep(ramp?.current ?? 1, 0.42, 0.92) * 1.06 : 0
    const blackening = live ? liveSim.blackening : 0
    const [r, g, b] = glowColorAt(heat)
    hoverStir.current = MathUtils.damp(hoverStir.current, 0, 3.5, dt)

    if (coilMat.current) {
      coilMat.current.emissive.setRGB(r, g, b)
      coilMat.current.emissiveIntensity = heat > 0.02 ? heat * 4.2 : 0
    }
    if (filmMat.current) {
      filmMat.current.opacity = iodine ? 0 : blackening * 0.62
    }
    if (light.current) {
      light.current.color.setRGB(r, g, b)
      const level = live ? liveSim.brightness : heat > 0.05 ? heat : 0
      light.current.intensity = level * 6.5 * (1 - 0.35 * blackening)
    }
    if (iodine && heat > 0.15) {
      if (medium && !motionPref.reduced) cycleTime.current += dt * (0.035 + heat * 0.085 + hoverStir.current * 0.09)
    } else {
      cycleTime.current = 0
    }
    if (cycleVisible && medium && heat > 0.15) {
      const t = clock.elapsedTime
      particles.current.forEach((grp, idx) => {
        if (!grp) return
        const s = seeds[idx]
        const cycle = (cycleTime.current + s.phase / (Math.PI * 2)) % 1
        const radial = cycle < 0.28
          ? MathUtils.lerp(COIL_EDGE, WALL_EDGE, MathUtils.smoothstep(cycle, 0, 0.28))
          : cycle < 0.46
            ? WALL_EDGE
            : MathUtils.lerp(WALL_EDGE, COIL_EDGE, MathUtils.smoothstep(cycle, 0.46, 0.86))
        const compound = MathUtils.smoothstep(cycle, 0.28, 0.46) * (1 - MathUtils.smoothstep(cycle, 0.86, 0.98))
        const core = particleCores.current[idx]
        if (core) {
          const material = core.material as MeshBasicMaterial
          material.color.copy(TUNGSTEN_VAPOR).lerp(HALOGENATED_TUNGSTEN, compound)
        }
        const ligA = particleLigandsA.current[idx]
        const ligB = particleLigandsB.current[idx]
        if (ligA && ligB) {
          const showLigands = high && compound > 0.06
          ligA.visible = showLigands
          ligB.visible = showLigands
          if (showLigands) {
            const sep = 0.0042 + (1 - compound) * 0.0045
            ligA.position.set(sep, 0, 0)
            ligB.position.set(-sep, 0, 0)
            ligA.scale.setScalar(compound)
            ligB.scale.setScalar(compound)
          }
        }
        const swirl = high && !motionPref.reduced ? Math.sin(t * 2.2 + s.phase) * 0.025 + hoverStir.current * 0.03 * Math.sin(t * 9 + idx) : 0
        grp.visible = true
        grp.position.set(s.x + swirl, Math.cos(s.angle + swirl * 3) * radial, Math.sin(s.angle + swirl * 3) * radial)
        if (high && !motionPref.reduced) {
          grp.rotation.set(t * 2.4 + idx, t * 1.9 + s.phase, idx)
        }
      })
    } else {
      particles.current.forEach((grp) => {
        if (grp) grp.visible = false
      })
    }
    if (medium && cutaway && !iodine && heat > 0.15 && blackening > 0.03 && !motionPref.reduced) {
      const t = clock.elapsedTime
      deposits.current.forEach((mesh, idx) => {
        if (!mesh) return
        const s = seeds[idx]
        const phase = (t * 0.24 + s.phase / (Math.PI * 2)) % 1
        const radius = 0.014 + phase * 0.021
        mesh.visible = phase < 0.98
        mesh.position.set(s.x, Math.cos(s.angle) * radius, Math.sin(s.angle) * radius)
        mesh.rotation.set(t * 1.8 + idx, t * 1.4, idx)
        mesh.scale.setScalar(phase > 0.86 ? (0.98 - phase) / 0.12 : 1)
      })
    } else {
      deposits.current.forEach((mesh) => {
        if (mesh) mesh.visible = false
      })
    }
  })

  return (
    <group
      name="GE Quartzline 500T3Q/CL"
      position-y={RADIUS + 0.02}
      onPointerMove={() => {
        if (quality > 0 && !motionPref.reduced) hoverStir.current = Math.min(1, hoverStir.current + 0.25)
      }}
      onPointerDown={() => {
        if (quality > 0 && !motionPref.reduced) hoverStir.current = 1
      }}
    >
      {/* Axial C-8 coiled tungsten filament */}
      <mesh geometry={AXIAL_COIL}>
        <meshStandardMaterial ref={coilMat} color="#5e5954" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Internal refractory lead-ins */}
      {[-1, 1].map((side) => (
        <mesh key={side} position-x={side * 0.64} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.003, 0.003, 0.22, 8]} />
          <meshStandardMaterial color="#a8a59e" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {mounted && <HalogenSupports />}

      {/* Compact T-3 fused-quartz envelope */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry
          args={[RADIUS, RADIUS, BODY, shellSegments, 1, true, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2]}
        />
        <meshPhysicalMaterial
          color="#eef5f3"
          transparent
          opacity={0.34}
          roughness={0.12}
          metalness={0.1}
          clearcoat={0.9}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Wall darkening layer (visible when running without iodine) */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry
          args={[
            RADIUS * 0.96,
            RADIUS * 0.96,
            BODY * 0.98,
            shellSegments,
            1,
            true,
            cutaway ? Math.PI / 2 : 0,
            cutaway ? Math.PI : Math.PI * 2,
          ]}
        />
        <meshStandardMaterial
          ref={filmMat}
          color="#2c241c"
          transparent
          opacity={0}
          roughness={0.85}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Cutaway regenerative iodine-tungsten cycle 3D molecular clusters */}
      {seeds.slice(0, particleCount).map((s, idx) => (
        <group
          key={s.x}
          visible={false}
          ref={(g) => {
            particles.current[idx] = g
          }}
        >
          <mesh
            ref={(m) => {
              particleCores.current[idx] = m
            }}
          >
            <octahedronGeometry args={[0.0046, 0]} />
            <meshBasicMaterial color="#ffcf78" />
          </mesh>
          {high && (
            <>
              <mesh
                ref={(m) => {
                  particleLigandsA.current[idx] = m
                }}
                visible={false}
              >
                <sphereGeometry args={[0.0026, 8, 6]} />
                <meshBasicMaterial color="#d88ef0" />
              </mesh>
              <mesh
                ref={(m) => {
                  particleLigandsB.current[idx] = m
                }}
                visible={false}
              >
                <sphereGeometry args={[0.0026, 8, 6]} />
                <meshBasicMaterial color="#d88ef0" />
              </mesh>
            </>
          )}
        </group>
      ))}
      {/* Simulated tungsten deposits drift from the hot coil to bare quartz. */}
      {seeds.slice(0, particleCount).map((s, idx) => (
        <mesh
          key={`deposit-${s.x}`}
          visible={false}
          ref={(m) => {
            deposits.current[idx] = m
          }}
        >
          <octahedronGeometry args={[0.0036, 0]} />
          <meshBasicMaterial color="#c3beb7" />
        </mesh>
      ))}

      {/* End press seals + molybdenum foil tabs (Medium/High) */}
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * (BODY / 2 + 0.045)}>
          <mesh>
            <boxGeometry args={[0.095, 0.056, 0.022]} />
            <meshPhysicalMaterial color="#dce8e4" transparent opacity={0.62} roughness={0.18} />
          </mesh>
          {medium && (
            <mesh>
              <boxGeometry args={[0.048, 0.018, 0.0025]} />
              <meshStandardMaterial color="#a6a399" metalness={0.85} roughness={0.25} />
            </mesh>
          )}
        </group>
      ))}

      {/* Exhaust / dosing tubulation */}
      {exhaustOpen && (
        <mesh position={[0, RADIUS + 0.055, 0]}>
          <cylinderGeometry args={[0.009, 0.011, 0.11, 10]} />
          <meshStandardMaterial color="#cfe2dc" transparent opacity={0.72} />
        </mesh>
      )}

      {/* Recessed single-contact end caps */}
      {capped && [-1, 1].map((side) => <HalogenEndCap key={side} position={[side * (BODY / 2 + 0.13), 0, 0]} />)}

      {(lit || live) && <pointLight ref={light} position={[0, 0.18, 0.16]} intensity={0} distance={4.4} />}
    </group>
  )
}

export function HalogenFixture() {
  const quality = useQualityRank()
  const metalTex = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  return (
    <group position-y={-0.015}>
      <mesh position={[0, -0.02, -0.03]}>
        <boxGeometry args={[1.95, 0.04, 0.24]} />
        <meshStandardMaterial color="#464d4b" metalness={0.4} roughness={0.5} bumpMap={metalTex} bumpScale={0.0025} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.91, 0.048, 0]}>
          <boxGeometry args={[0.08, 0.11, 0.12]} />
          <meshStandardMaterial color="#d8ccb0" roughness={0.68} />
        </mesh>
      ))}
      <mesh position={[0, 0.025, -0.105]}>
        <boxGeometry args={[1.64, 0.09, 0.04]} />
        <meshStandardMaterial color="#8c9290" metalness={0.7} roughness={0.28} bumpMap={metalTex} bumpScale={0.002} />
      </mesh>
    </group>
  )
}
