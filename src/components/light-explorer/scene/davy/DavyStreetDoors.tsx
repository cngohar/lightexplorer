import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group } from 'three'
import { RISE, STREET_DOORS, STREET_FRONT, type StreetDoor } from './davy-layout'
import type { WalkInput } from './DavyNavigation'
import { Plaque } from './DavyPlaque'

type DoorProps = { input: RefObject<WalkInput>; reduced: boolean }

function StreetDoorLeaf({ id, input, reduced }: DoorProps & { id: StreetDoor }) {
  const leaf = useRef<Group>(null)
  const { x, width } = STREET_DOORS[id]
  const w = width - 0.12
  useFrame((_, delta) => {
    const p = input.current.position
    const near = Math.abs(p.y + RISE) < 0.6 && Math.abs(p.x - x) < 1.5 && Math.abs(p.z - STREET_FRONT) < 2.7
    const angle = near ? -Math.PI * 0.49 : 0
    if (leaf.current) leaf.current.rotation.y += (angle - leaf.current.rotation.y) * (reduced ? 1 : 1 - Math.exp(-8 * delta))
  })
  return <group name={id === 'main' ? 'Main street door' : 'Gallery street door'} position={[x, -RISE, STREET_FRONT - 0.13]}>
    <group ref={leaf} position-x={-w / 2}>
      <mesh position={[w / 2, 1.16, 0]}><boxGeometry args={[w, 2.32, 0.08]} /><meshStandardMaterial color="#30483b" /></mesh>
      {[-1, 1].map((side) => <group key={side}>{[0.55, 1.56].map((height) => <group key={height}>
        <mesh position={[w * (0.5 + side * 0.228), height, -0.048]}><boxGeometry args={[w * 0.39, height < 1 ? 0.76 : 1.04, 0.035]} /><meshStandardMaterial color="#20372c" /></mesh>
        <mesh position={[w * (0.5 + side * 0.228), height, -0.067]}><boxGeometry args={[w * 0.32, height < 1 ? 0.67 : 0.94, 0.031]} /><meshStandardMaterial color="#405d49" /></mesh>
      </group>)}</group>)}
      <mesh position={[w - 0.14, 1.03, -0.095]}><sphereGeometry args={[0.055, 12, 8]} /><meshStandardMaterial color="#c8aa68" roughness={0.27} metalness={0.45} /></mesh>
    </group>
    <Plaque text={id === 'main' ? '21  ·  ROYAL INSTITUTION' : 'GALLERY ENTRANCE'} at={[0, 2.71, -0.145]} width={id === 'main' ? 2.15 : 1.69} yaw={Math.PI} />
  </group>
}

export function DavyStreetDoors(props: DoorProps) {
  return <>
    <StreetDoorLeaf id="main" {...props} />
    <StreetDoorLeaf id="gallery" {...props} />
    <Plaque text="Lecture theatre  ·  House stair to the left" at={[4.3, -RISE + 2.72, -12.89]} width={2.65} yaw={Math.PI} />
  </>
}
