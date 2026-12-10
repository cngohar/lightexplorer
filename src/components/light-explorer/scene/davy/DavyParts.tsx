import { useEffect } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'

export type Vec = [number, number, number]
export function Piece({ at, size, color, metal = 0, glow = 0 }: { at: Vec; size: Vec; color: string; metal?: number; glow?: number }) {
  return <mesh position={at} scale={size}><boxGeometry />
    <meshStandardMaterial color={color} roughness={metal ? 0.39 : 0.79} metalness={metal} emissive={color} emissiveIntensity={glow} />
  </mesh>
}
export function Pin({ at, radius, height, color = '#b09759' }: { at: Vec; radius: number; height: number; color?: string }) {
  return <mesh position={at}><cylinderGeometry args={[radius, radius, height, 18]} /><meshStandardMaterial color={color} metalness={0.49} roughness={0.35} /></mesh>
}
export function inVisitorReach(e: ThreeEvent<MouseEvent>) {
  const eye = e.camera.userData.visitorEye
  return (eye ? eye.distanceTo(e.point) : e.distance) <= 3
}
export function Pick({ name, at, size, operate }: { name: string; at: Vec; size: Vec; operate: () => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!inVisitorReach(e) || e.delta > 5) return
    e.stopPropagation()
    operate()
  }
  useEffect(() => () => { canvas.style.cursor = '' }, [canvas])
  return <group position={at} onClick={click}
    onPointerOver={(e) => { if (inVisitorReach(e)) canvas.style.cursor = 'pointer' }}
    onPointerOut={() => { canvas.style.cursor = '' }}>
    <mesh name={name}><boxGeometry args={size} /><meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} /></mesh>
  </group>
}
