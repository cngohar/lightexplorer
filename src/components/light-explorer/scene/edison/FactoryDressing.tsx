'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, InstancedMesh, Object3D, PointLight } from 'three'
import { makePlankGrainTexture } from '@/lib/scene-textures'

const OAK = ['#77563d', '#806147', '#936e4d', '#73533e', '#86664b', '#806047']
const BOARD_COLUMNS = 24
const ROWS_PER_COLUMN = 3

export function FactoryFloorboards() {
  const boards = useRef<InstancedMesh>(null)
  const grain = useMemo(() => makePlankGrainTexture(), [])

  useLayoutEffect(() => {
    const mesh = boards.current
    if (!mesh) return
    const board = new Object3D()
    const tint = new Color()
    let index = 0
    for (let column = 0; column < BOARD_COLUMNS; column++) {
      const stagger = (column % 4) * 0.63
      const ends = [-6, -3.05 + stagger, 1.35 + stagger * 0.64, 6]
      for (let row = 0; row < ROWS_PER_COLUMN; row++) {
        const length = ends[row + 1] - ends[row]
        board.position.set(-5.75 + column * 0.5, -0.026, ends[row] + length / 2)
        board.scale.set(0.493, 0.052, length - 0.017)
        board.updateMatrix()
        mesh.setMatrixAt(index, board.matrix)
        mesh.setColorAt(index, tint.set(OAK[(column + row * 3) % OAK.length]))
        index++
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  return (
    <instancedMesh ref={boards} args={[undefined, undefined, BOARD_COLUMNS * ROWS_PER_COLUMN]}>
      <boxGeometry />
      <meshStandardMaterial map={grain} roughness={0.9} />
    </instancedMesh>
  )
}

function OilLamp({ position, intensity, reducedMotion, electric }: {
  position: [number, number, number]; intensity: number; reducedMotion: boolean; electric: boolean
}) {
  const light = useRef<PointLight>(null)
  useFrame(({ clock }) => {
    if (!light.current) return
    const flicker = reducedMotion || electric ? 0 : Math.sin(clock.elapsedTime * 10 + position[2]) * 0.025
    light.current.intensity = intensity * (1 + flicker)
  })
  return (
    <group position={position}>
      <mesh position-y={0.99}>
        <cylinderGeometry args={[0.012, 0.012, 1.62, 5]} />
        <meshStandardMaterial color="#4c3b28" />
      </mesh>
      <mesh position-y={0.16}>
        <cylinderGeometry args={[0.095, 0.3, 0.112, 16, 1, true]} />
        <meshStandardMaterial color="#403c30" roughness={0.78} side={2} />
      </mesh>
      {electric ? <mesh position-y={-0.012} scale={[0.11, 0.15, 0.11]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#f4deac" emissive="#ffca7f" emissiveIntensity={0.83} />
      </mesh> : <mesh position-y={-0.025}>
        <cylinderGeometry args={[0.087, 0.126, 0.21, 14]} />
        <meshStandardMaterial color="#ffd39b" emissive="#e58b38" emissiveIntensity={0.68} transparent opacity={0.66} />
      </mesh>}
      {!electric && <mesh position-y={-0.145}>
        <cylinderGeometry args={[0.125, 0.102, 0.064, 12]} />
        <meshStandardMaterial color="#6c5334" roughness={0.73} metalness={0.37} />
      </mesh>}
      <pointLight ref={light} position-y={-0.08} color="#ffd6a0" intensity={intensity} distance={8} />
    </group>
  )
}

export function FactoryLighting({ night, reducedMotion, electric }: { night: boolean; reducedMotion: boolean; electric: boolean }) {
  return (
    <>
      <OilLamp position={[-0.58, 3.18, -3.35]} intensity={night ? 17 : 6.6} reducedMotion={reducedMotion} electric={electric} />
      <OilLamp position={[0.74, 3.26, 2.8]} intensity={night ? 21 : 7.7} reducedMotion={reducedMotion} electric={electric} />
    </>
  )
}
