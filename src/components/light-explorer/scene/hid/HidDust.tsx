import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  DynamicDrawUsage,
  Float32BufferAttribute,
  StaticDrawUsage,
  type Color,
  type Vector2,
} from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

const fraction = (n: number) => n - Math.floor(n)

function moveDust(
  positions: Float32BufferAttribute,
  colors: Float32BufferAttribute,
  seconds: number,
  count: number,
  length: number,
  radius: number,
  pointer: Vector2 | null = null,
  curlStrength = 0.11,
) {
  for (let i = 0; i < count; i++) {
    const seed = fraction((i + 1) * 0.618034)
    const depth = 0.09 + fraction((i + 1) * 0.754878) * 0.90
    const time = fraction(seconds * (0.09 + 0.18 * seed) + i * 0.137)
    const angle = i * 2.399963 + seconds * (seed - 0.5) * 0.55
    const spread = Math.sqrt(seed) * depth * radius
    const brightness = Math.sin(time * Math.PI) * (1 - seed * 0.67) * (1.15 - depth * 0.6)
    const x = Math.cos(angle) * spread
    const y = Math.sin(angle) * spread + (time - 0.5) * radius * depth * 0.3
    const cursorX = pointer ? pointer.x * radius * 0.42 : 0
    const cursorY = pointer ? pointer.y * radius * 0.28 : 0
    const curl = pointer ? Math.max(0, 1 - Math.hypot(x - cursorX, y - cursorY) / (radius * 0.26)) * curlStrength : 0
    positions.setXYZ(i, x - Math.sin(angle) * curl, y + Math.cos(angle) * curl, depth * length)
    colors.setXYZ(i, brightness, brightness, brightness)
  }
  positions.needsUpdate = colors.needsUpdate = true
}

/** Airborne dust catches a little light in a volume aimed along local +Z. */
export function HidDust({ name, length, radius, size, color, opacity, reducedMotion, interactive = false }: {
  name: string; length: number; radius: number; size: number; color: Color; opacity: number; reducedMotion: boolean; interactive?: boolean
}) {
  const pointer = useThree((state) => state.pointer)
  const time = useRef(0)
  const quality = useQualityRank()
  const count = quality === 0 ? 12 : quality === 1 ? 36 : 72
  useEffect(() => { time.current = 0 }, [quality])
  const [positions, colors] = useMemo(() => {
    const usage = quality === 0 ? StaticDrawUsage : DynamicDrawUsage
    const positions = new Float32BufferAttribute(count * 3, 3).setUsage(usage)
    const colors = new Float32BufferAttribute(count * 3, 3).setUsage(usage)
    moveDust(positions, colors, 0, count, length, radius)
    return [positions, colors]
  }, [count, length, quality, radius])
  const disc = useMemo(() => makeSoftDiscTexture(), [])
  useFrame((_, delta) => {
    if (quality === 0 || reducedMotion || motionPref.reduced) return
    time.current += Math.min(delta, 0.06)
    moveDust(positions, colors, time.current, count, length, radius, interactive ? pointer : null, quality === 2 ? 0.15 : 0.11)
  })
  return <points name={name} raycast={() => null} frustumCulled={false}>
    <bufferGeometry>
      <primitive attach="attributes-position" object={positions} />
      <primitive attach="attributes-color" object={colors} />
    </bufferGeometry>
    <pointsMaterial size={size * (quality === 2 ? 0.82 : 1)} color={color} map={disc} opacity={opacity} transparent vertexColors
      blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
  </points>
}
