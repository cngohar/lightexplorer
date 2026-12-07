import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  Color,
  Float32BufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  StaticDrawUsage,
  type Vector2,
} from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { getMoteGeometry, liveAirStir, stepConvectionBody, type GasBody } from '@/lib/particle-physics'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

const fraction = (n: number) => n - Math.floor(n)

function moveStaticDust(
  positions: Float32BufferAttribute,
  colors: Float32BufferAttribute,
  count: number,
  length: number,
  radius: number,
) {
  for (let i = 0; i < count; i++) {
    const seed = fraction((i + 1) * 0.618034)
    const depth = 0.09 + fraction((i + 1) * 0.754878) * 0.9
    const time = fraction(i * 0.137)
    const angle = i * 2.399963
    const spread = Math.sqrt(seed) * depth * radius
    const brightness = Math.sin(time * Math.PI) * (1 - seed * 0.67) * (1.15 - depth * 0.6)
    const x = Math.cos(angle) * spread
    const y = Math.sin(angle) * spread + (time - 0.5) * radius * depth * 0.3
    positions.setXYZ(i, x, y, depth * length)
    colors.setXYZ(i, brightness, brightness, brightness)
  }
  positions.needsUpdate = colors.needsUpdate = true
}

function initBodies(count: number, length: number, radius: number): GasBody[] {
  return Array.from({ length: count }, (_, i) => {
    const seed = fraction((i + 1) * 0.618034)
    const depth = 0.09 + fraction((i + 1) * 0.754878) * 0.9
    const angle = i * 2.399963
    const spread = Math.sqrt(seed) * depth * radius
    return {
      x: Math.cos(angle) * spread,
      y: Math.sin(angle) * spread,
      z: depth * length,
      vx: 0,
      vy: 0,
      vz: 0,
    }
  })
}

function LowDust({
  name,
  length,
  radius,
  size,
  color,
  opacity,
}: {
  name: string
  length: number
  radius: number
  size: number
  color: Color
  opacity: number
}) {
  const count = 12
  const [positions, colors] = useMemo(() => {
    const pos = new Float32BufferAttribute(count * 3, 3).setUsage(StaticDrawUsage)
    const col = new Float32BufferAttribute(count * 3, 3).setUsage(StaticDrawUsage)
    moveStaticDust(pos, col, count, length, radius)
    return [pos, col]
  }, [length, radius])
  const disc = useMemo(() => makeSoftDiscTexture(), [])

  return (
    <points name={name} raycast={() => null} frustumCulled={false}>
      <bufferGeometry>
        <primitive attach="attributes-position" object={positions} />
        <primitive attach="attributes-color" object={colors} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        color={color}
        map={disc}
        opacity={opacity}
        transparent
        vertexColors
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}

function InstancedDust({
  name,
  length,
  radius,
  size,
  color,
  opacity,
  reducedMotion,
  interactive,
  quality,
}: {
  name: string
  length: number
  radius: number
  size: number
  color: Color
  opacity: number
  reducedMotion: boolean
  interactive: boolean
  quality: 1 | 2
}) {
  const pointer = useThree((state) => state.pointer)
  const count = quality === 2 ? 72 : 36
  const meshRef = useRef<InstancedMesh>(null)
  const time = useRef(0)
  const prevPointer = useRef({ x: 0, y: 0, speed: 0 })
  const dummy = useMemo(() => new Object3D(), [])
  const tint = useMemo(() => new Color(), [])
  const bodies = useMemo(() => initBodies(count, length, radius), [count, length, radius])
  const geo = useMemo(() => getMoteGeometry(quality), [quality])
  const mat = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    mat.opacity = opacity
  }, [mat, opacity])

  useEffect(() => () => mat.dispose(), [mat])

  const updateInstances = (
    t: number,
    dt: number,
    ptr: Vector2 | null,
    ptrSpeed: number,
    gust: number,
  ) => {
    const mesh = meshRef.current
    if (!mesh) return
    const moteScale = size * (quality === 2 ? 0.011 : 0.014)
    const minY = -radius * 0.92
    const maxY = radius * 0.92
    const ptrX = ptr ? ptr.x * radius * 0.55 : 0
    const ptrY = ptr ? ptr.y * radius * 0.42 : 0
    const ptrZ = length * 0.45
    const ptrForce = ptr ? (quality === 2 ? 2.4 : 1.4) + ptrSpeed * 3.2 + gust * 4.5 : gust * 3.5

    for (let i = 0; i < count; i++) {
      const b = bodies[i]
      const seed = fraction((i + 1) * 0.618034)
      const depthNorm = Math.max(0.08, Math.min(1, b.z / Math.max(0.1, length)))

      if (dt > 0) {
        if (quality === 2) {
          // High tier: genuine 3D convection + curl + pointer vortex physics
          stepConvectionBody(b, dt, t, seed, {
            heat: 0.38 + seed * 0.25,
            minY,
            maxY,
            maxRadius: radius * 0.95,
            buoyancy: 0.22,
            drag: 2.2,
            swirl: 0.14,
            pointerX: ptrX,
            pointerY: ptrY,
            pointerZ: ptrZ,
            pointerStrength: ptrForce,
          })
          // Subtle Z-drift cycling inside beam volume
          b.z += Math.sin(t * 0.45 + seed * 9) * 0.03 * dt
          if (b.z < length * 0.06) b.z = length * 0.06
          if (b.z > length * 0.98) b.z = length * 0.98
        } else {
          // Medium tier: lightweight buoyancy + pointer curl
          const speed = 0.09 + 0.14 * seed
          const angle = i * 2.399963 + t * (seed - 0.5) * 0.48
          const spread = Math.sqrt(seed) * depthNorm * radius
          let x = Math.cos(angle) * spread
          let y = Math.sin(angle) * spread + ((fraction(t * speed + seed) - 0.5) * radius * 0.35)
          if (ptr) {
            const dist = Math.hypot(x - ptrX, y - ptrY)
            const curl = Math.max(0, 1 - dist / (radius * 0.34)) * (0.14 + gust * 0.2)
            x -= Math.sin(angle) * curl
            y += Math.cos(angle) * curl
          }
          b.x = x
          b.y = y
        }
      }

      const shimmer = 0.48 + 0.52 * Math.sin(t * (1.2 + seed * 1.4) + i * 1.7)
      const fade = shimmer * (1 - seed * 0.45) * (1.1 - depthNorm * 0.45)
      const s = moteScale * (0.65 + 0.6 * seed) * (0.85 + 0.25 * shimmer)

      dummy.position.set(b.x, b.y, b.z)
      dummy.rotation.set(t * (0.4 + seed) + i, t * (0.3 + seed * 0.8) + i * 0.7, i * 0.4)
      dummy.scale.set(s, s * (quality === 2 ? 1.25 : 1), s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      tint.copy(color).multiplyScalar(Math.max(0.15, fade))
      mesh.setColorAt(i, tint)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }

  useEffect(() => {
    updateInstances(0, 0, null, 0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, length, radius, size, color, quality])

  useFrame((_, rawDt) => {
    if (reducedMotion || motionPref.reduced) return
    const dt = Math.min(rawDt, 0.06)
    time.current += dt

    let ptrSpeed = 0
    if (interactive) {
      const dx = pointer.x - prevPointer.current.x
      const dy = pointer.y - prevPointer.current.y
      const instSpeed = dt > 0 ? Math.min(3, Math.hypot(dx, dy) / dt) : 0
      prevPointer.current.x = pointer.x
      prevPointer.current.y = pointer.y
      prevPointer.current.speed = prevPointer.current.speed * 0.85 + instSpeed * 0.15
      ptrSpeed = prevPointer.current.speed
    }

    const sinceStir = performance.now() * 0.001 - liveAirStir.at
    const gust = sinceStir >= 0 && sinceStir < 1.1 ? (1 - sinceStir / 1.1) * liveAirStir.strength : 0

    updateInstances(time.current, dt, interactive ? pointer : null, ptrSpeed, gust)
  })

  return (
    <instancedMesh
      ref={meshRef}
      name={name}
      args={[geo, mat, count]}
      raycast={() => null}
      frustumCulled={false}
    />
  )
}

/** Airborne dust catches light in a volume aimed along local +Z, scaled by quality tier. */
export function HidDust({
  name,
  length,
  radius,
  size,
  color,
  opacity,
  reducedMotion,
  interactive = false,
}: {
  name: string
  length: number
  radius: number
  size: number
  color: Color
  opacity: number
  reducedMotion: boolean
  interactive?: boolean
}) {
  const quality = useQualityRank()
  if (quality === 0) {
    return <LowDust name={name} length={length} radius={radius} size={size} color={color} opacity={opacity} />
  }
  return (
    <InstancedDust
      name={name}
      length={length}
      radius={radius}
      size={size}
      color={color}
      opacity={opacity}
      reducedMotion={reducedMotion}
      interactive={interactive}
      quality={quality}
    />
  )
}
