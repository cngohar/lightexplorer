import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, DynamicDrawUsage, Float32BufferAttribute, type Color, type Vector2 } from 'three'
import { motionPref } from '@/lib/motion-preference'
import { makeSoftDiscTexture } from '@/lib/scene-textures'

const COUNT = 36
const fraction = (n: number) => n - Math.floor(n)

function moveDust(positions: Float32BufferAttribute, colors: Float32BufferAttribute, seconds: number, length: number, radius: number, pointer: Vector2 | null = null) {
  for (let i = 0; i < COUNT; i++) {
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
    const curl = pointer ? Math.max(0, 1 - Math.hypot(x - cursorX, y - cursorY) / (radius * 0.26)) * 0.11 : 0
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
  const [positions, colors] = useMemo(() => {
    const positions = new Float32BufferAttribute(COUNT * 3, 3).setUsage(DynamicDrawUsage)
    const colors = new Float32BufferAttribute(COUNT * 3, 3).setUsage(DynamicDrawUsage)
    moveDust(positions, colors, 0, length, radius)
    return [positions, colors]
  }, [length, radius])
  const disc = useMemo(() => makeSoftDiscTexture(), [])
  useFrame((_, delta) => {
    if (reducedMotion || motionPref.reduced) return
    time.current += Math.min(delta, 0.06)
    moveDust(positions, colors, time.current, length, radius, interactive ? pointer : null)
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
