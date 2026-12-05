import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, DynamicDrawUsage, Float32BufferAttribute, type Color } from 'three'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

const COUNT = 36
const fraction = (n: number) => n - Math.floor(n)

function moveDust(positions: Float32BufferAttribute, colors: Float32BufferAttribute, seconds: number, length: number, radius: number) {
  for (let i = 0; i < COUNT; i++) {
    const seed = fraction((i + 1) * 0.618034)
    const depth = 0.09 + fraction((i + 1) * 0.754878) * 0.90
    const time = fraction(seconds * (0.09 + 0.18 * seed) + i * 0.137)
    const angle = i * 2.399963 + seconds * (seed - 0.5) * 0.55
    const spread = Math.sqrt(seed) * depth * radius
    const brightness = Math.sin(time * Math.PI) * (1 - seed * 0.67) * (1.15 - depth * 0.6)
    positions.setXYZ(i, Math.cos(angle) * spread, Math.sin(angle) * spread + (time - 0.5) * radius * depth * 0.3, depth * length)
    colors.setXYZ(i, brightness, brightness, brightness)
  }
  positions.needsUpdate = colors.needsUpdate = true
}

/** Airborne dust catches a little light in a volume aimed along local +Z. */
export function HidDust({ name, length, radius, size, color, opacity, reducedMotion }: {
  name: string; length: number; radius: number; size: number; color: Color; opacity: number; reducedMotion: boolean
}) {
  const time = useRef(0)
  const [positions, colors] = useMemo(() => {
    const positions = new Float32BufferAttribute(COUNT * 3, 3).setUsage(DynamicDrawUsage)
    const colors = new Float32BufferAttribute(COUNT * 3, 3).setUsage(DynamicDrawUsage)
    moveDust(positions, colors, 0, length, radius)
    return [positions, colors]
  }, [length, radius])
  const disc = useMemo(() => makeSoftDiscTexture(), [])
  useFrame((_, delta) => {
    if (reducedMotion) return
    time.current += Math.min(delta, 0.06)
    moveDust(positions, colors, time.current, length, radius)
  })
  return <points name={name} raycast={() => null} frustumCulled={false}>
    <bufferGeometry>
      <primitive attach="attributes-position" object={positions} />
      <primitive attach="attributes-color" object={colors} />
    </bufferGeometry>
    <pointsMaterial size={size} color={color} map={disc} opacity={opacity} transparent vertexColors
      blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
  </points>
}
