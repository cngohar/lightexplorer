import { memo, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { BackSide, DoubleSide, Shape, TextureLoader } from 'three'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { block, Blocks, Floor, type Block } from '../delarue/LondonStreet'
import { groundGrainTexture, woodTexture } from '../tungsten/period-textures'
import type { CampusPoint } from '../campus/campus-position'
import { GROUND_FURNITURE, LAB, OPTICS, OUTLINE, PARTITIONS, SHELVES, STAIR } from './regulator-layout'

const white = '#ece6d5', trim = '#d6cbb6', walnut = '#654833', iron = '#525450'
const { width, depth, upper } = LAB
const triangle = new Shape()
triangle.moveTo(-width / 2, 0)
triangle.lineTo(width / 2, 0)
triangle.lineTo(0, 1.7)
triangle.closePath()

function WindowWall({ length, bays, entrance = false }: { length: number; bays: number; entrance?: boolean }) {
  const { walls, glass } = useMemo(() => {
    const walls: Block[] = [], glass: Block[] = []
    const pitch = length / bays
    for (const level of [0, 1]) for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * pitch - length / 2, y = level * upper
      const door = entrance && !level && i === Math.floor(bays / 2)
      const opening = door ? LAB.doorWidth : 1.23, sill = door ? 0 : 0.87, head = door ? 2.52 : 2.56
      const post = (pitch - opening) / 2
      for (const side of [-1, 1]) {
        walls.push(block([x + side * (opening + post) / 2, y + upper / 2, 0], [post, upper, 0.14], white))
        walls.push(block([x + side * opening / 2, y + (head + sill) / 2, 0.016], [0.08, head - sill, 0.20], trim))
      }
      walls.push(block([x, y + (upper + head) / 2, 0], [opening, upper - head, 0.14], white),
        block([x, y + head, 0.045], [opening + 0.21, 0.10, 0.27], trim))
      if (door) continue
      walls.push(block([x, y + sill / 2, 0], [opening, sill, 0.14], white),
        block([x, y + sill, 0.035], [opening + 0.19, 0.115, 0.26], trim),
        block([x, y + (head + sill) / 2, 0], [0.045, head - sill, 0.095], trim))
      for (const f of [1 / 3, 2 / 3]) walls.push(block([x, y + sill + (head - sill) * f, 0], [opening, 0.045, 0.095], trim))
      glass.push(block([x, y + (head + sill) / 2, -0.025], [opening, head - sill, 0.012], '#d0dcd7'))
    }
    return { walls, glass }
  }, [length, bays, entrance])
  return <><Blocks blocks={walls} />{glass.map((b, i) => <mesh key={i} position={b.at} scale={b.size}>
    <boxGeometry /><meshStandardMaterial color={b.color} transparent opacity={0.16} depthWrite={false} roughness={0.27} />
  </mesh>)}</>
}

function Shell() {
  const slope = Math.atan2(1.7, width / 2)
  return <group onClick={e => e.stopPropagation()} name="Menlo Park laboratory · 25 × 100 feet">
    <WindowWall length={width} bays={3} entrance />
    <group position-z={-depth} rotation-y={Math.PI}><WindowWall length={width} bays={3} /></group>
    {[-1, 1].map(side => <group key={side}>
      <group position={[side * width / 2, 0, -depth / 2]} rotation-y={side * Math.PI / 2}><WindowWall length={depth} bays={10} /></group>
      <Piece at={[side * width / 2, upper, -depth / 2]} size={[0.24, 0.14, depth + 0.1]} color={trim} />
      <mesh position={[side * width / 4, upper * 2 + 0.85, -depth / 2]} rotation-z={-side * slope}>
        <boxGeometry args={[Math.hypot(width / 2, 1.7) + 0.52, 0.16, depth + 0.85]} /><meshStandardMaterial color="#5c605a" roughness={0.91} />
      </mesh>
      <Piece at={[side * width / 2, upper * 2 - 0.02, -depth / 2]} size={[0.29, 0.20, depth + 0.5]} color={white} />
    </group>)}
    {[0, -depth].map(z => <mesh key={z} position={[0, upper * 2, z]}><shapeGeometry args={[triangle]} /><meshStandardMaterial color={white} side={DoubleSide} /></mesh>)}
    {[-7.7, -23.7].map(z => <group key={z}><Piece at={[0.59, 8.15, z]} size={[0.62, 1.7, 0.78]} color="#986e58" />
      <Piece at={[0.59, 9.02, z]} size={[0.75, 0.14, 0.89]} color="#795640" /></group>)}
    <Plaque text="MENLO PARK LABORATORY" at={[0, 2.87, 0.095]} width={2.1} />
    <group position={[-LAB.doorWidth / 2, 0, -0.1]} rotation-y={1.49}>
      <Piece at={[0.81, 1.24, 0]} size={[1.62, 2.48, 0.08]} color="#66604a" />
      {[0.56, 1.66].map(y => <Piece key={y} at={[0.81, y, 0.054]} size={[1.38, 0.93, 0.04]} color="#807659" />)}
    </group>
  </group>
}

const rect = (x0: number, z0: number, x1: number, z1: number) =>
  [{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }]
const left = STAIR.x - STAIR.half, right = STAIR.x + STAIR.half
const upperFloor = [rect(-width / 2, 0, width / 2, STAIR.bottom), rect(-width / 2, STAIR.top, width / 2, -depth),
  rect(-width / 2, STAIR.bottom, left, STAIR.top), rect(right, STAIR.bottom, width / 2, STAIR.top)]
const stepCount = 20, stepDepth = (STAIR.bottom - STAIR.top) / stepCount
const steps: Block[] = []
for (let i = 0; i < stepCount; i++) {
  const y = upper * (i + 1) / stepCount, z = STAIR.bottom - (i + 0.5) * stepDepth
  steps.push(block([STAIR.x, y - upper / stepCount / 2, z], [STAIR.half * 2, upper / stepCount, stepDepth], i % 2 ? '#9b7d60' : '#987452'))
  if (i % 2 === 0) for (const x of [left, right]) steps.push(block([x, y + 0.46, z], [0.056, 0.94, 0.056], walnut))
}
for (const x of [left, right]) steps.push(block([x, upper / 2 + 0.98, (STAIR.top + STAIR.bottom) / 2],
  [0.085, 0.088, Math.hypot(upper, STAIR.bottom - STAIR.top)], walnut, 0, Math.atan2(upper, STAIR.bottom - STAIR.top)))

function Furnishings({ october }: { october: boolean }) {
  const { desk, books, models, lathe } = GROUND_FURNITURE
  const blocks = useMemo(() => {
    const b: Block[] = []
    for (const z of PARTITIONS) for (const side of [-1, 1]) {
      const span = width / 2 - 0.95
      b.push(block([side * (0.95 + span / 2), upper / 2, z], [span, upper, 0.13], '#d4c6ab'),
        block([side * (0.95 + span / 2), 0.63, z], [span, 1.26, 0.145], '#9d805c'))
    }
    b.push(block([desk.x, 0.78, desk.z], [desk.width, 0.10, desk.depth], walnut),
      block([desk.x - 0.55, 0.37, desk.z], [0.54, 0.74, 0.8], walnut), block([desk.x + 0.65, 0.37, desk.z], [0.11, 0.74, 0.8], walnut),
      block([desk.x + 0.15, 0.84, desk.z], [0.44, 0.025, 0.33], '#efe3bd'))
    for (let row = 0; row < 4; row++) {
      const y = 0.38 + row * 0.45
      b.push(block([books.x, y, books.z], [books.width, 0.065, books.depth], walnut))
      for (let j = 0; j < 22; j++) b.push(block([books.x - 0.02, y + 0.19, books.z - 1.69 + j * 0.155],
        [0.34, 0.26 + 0.045 * (j % 3), 0.12], ['#704e3f', '#697064', '#a07d52', '#585961'][(j + row) % 4]))
    }
    for (const z of [models.z - 1.03, models.z + 1.03]) {
      b.push(block([models.x, 0.49, z], [1.3, 0.98, 1.62], walnut),
        block([models.x, 1.57, z], [1.36, 0.06, 1.68], walnut))
      for (const sx of [-0.63, 0.63]) for (const sz of [-0.8, 0.8]) b.push(block([models.x + sx, 1.27, z + sz], [0.04, 0.56, 0.04], '#ab9569'))
    }
    b.push(block([lathe.x, 0.87, lathe.z], [october ? 1.55 : 0.86, 0.18, 2.4], october ? walnut : iron))
    for (const dz of [-0.87, 0.87]) b.push(block([lathe.x, 0.47, lathe.z + dz], [0.72, 0.85, 0.3], '#454c48'))
    b.push(block([OPTICS.x, upper + 0.83, OPTICS.z], [OPTICS.width, 0.10, OPTICS.depth], walnut))
    for (const dx of [-0.87, 0.87]) for (const dz of [-0.3, 0.3]) b.push(block([OPTICS.x + dx, upper + 0.4, OPTICS.z + dz], [0.09, 0.8, 0.09], walnut))
    for (const y of [0.94, 1.53, 2.09]) {
      b.push(block([SHELVES.x, upper + y, SHELVES.z], [0.49, 0.07, SHELVES.depth], walnut))
      for (let j = 0; j < 15; j++) {
        const z = SHELVES.z - 2.95 + j * 0.41, color = ['#837654', '#6c857b', '#9a7150'][j % 3]
        b.push(block([SHELVES.x, upper + y + 0.16, z], [0.17, 0.24, 0.14], color),
          block([SHELVES.x, upper + y + 0.31, z], [0.09, 0.065, 0.09], walnut),
          block([SHELVES.x - 0.09, upper + y + 0.17, z], [0.012, 0.10, 0.1], '#d8ccb0'))
      }
    }
    return b
  }, [desk, books, models, lathe, october])
  return <group onClick={e => e.stopPropagation()}><Blocks blocks={blocks} />
    <group position={[OPTICS.x, upper + 0.88, OPTICS.z]} name="Microscope and spectroscope">
      <group position-x={-0.48}><Pin at={[0, 0.029, 0]} radius={0.13} height={0.058} color={iron} />
        <Pin at={[-0.06, 0.23, 0]} radius={0.026} height={0.39} /><Piece at={[0.01, 0.18, 0]} size={[0.18, 0.018, 0.14]} color={iron} />
        <group position={[0.026, 0.36, 0]} rotation-z={-0.19}><Pin at={[0, 0, 0]} radius={0.029} height={0.24} />
          <Pin at={[0, 0.14, 0]} radius={0.024} height={0.044} color={iron} /></group></group>
      <group position-x={0.42}><Pin at={[0, 0.085, 0]} radius={0.034} height={0.17} />
        <Pin at={[0, 0.18, 0]} radius={0.15} height={0.024} color={iron} />
        {[0.17, 2.33].map(angle => <group key={angle} rotation-y={angle}>
          <group position={[0.18, 0.23, 0]} rotation-z={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.036} height={0.24} /></group></group>)}</group>
    </group>
    {[models.z - 1.03, models.z + 1.03].map(z => <group key={z}>
      <mesh position={[models.x, 1.27, z]}><boxGeometry args={[1.28, 0.53, 1.62]} /><meshStandardMaterial color="#b2c9ba" transparent opacity={0.17} depthWrite={false} /></mesh>
      <Pin at={[models.x, 1.14, z]} radius={0.18} height={0.30} /></group>)}
    {october ? <group name="Rear experimental bay">
      <Piece at={[lathe.x, 0.98, lathe.z + 0.42]} size={[0.67, 0.04, 0.46]} color="#ddcfac" />
      {[-0.38, -0.08, 0.22].map(dx => <Pin key={dx} at={[lathe.x + dx, 1.12, lathe.z - 0.41]} radius={0.09} height={0.32} color="#778b81" />)}
    </group> : <group position={[lathe.x, 1.2, lathe.z]} rotation-x={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.12} height={1.92} color={iron} />
      <Pin at={[0, -0.65, 0]} radius={0.34} height={0.12} color="#67533e" /></group>}
  </group>
}

type Walk = (p: CampusPoint) => void
const aprilTrees = [[-13, -3], [16, -11], [18, -24], [-16, -18], [-9, -36], [5, -41], [22, 6], [-22, 10]]
export const RegulatorBuilding = memo(function RegulatorBuilding({ walk, october = false, trees = aprilTrees }: { walk: Walk; october?: boolean; trees?: number[][] }) {
  const sky = useLoader(TextureLoader, '/davy/street/sky.webp')
  return <>
    <mesh raycast={() => null}><sphereGeometry args={[90, 32, 16]} /><meshBasicMaterial side={BackSide} map={sky} color="#faf1dd" toneMapped={false} /></mesh>
    <group onClick={e => { if (e.delta <= 5) { e.stopPropagation(); walk({ x: e.point.x, z: e.point.z, level: 0 }) } }}>
      <mesh position-y={-0.052} rotation-x={-Math.PI / 2}><planeGeometry args={[155, 140]} /><meshStandardMaterial color="#96a07d" map={groundGrainTexture()} /></mesh>
      <mesh position={[0, -0.035, 9]} rotation-x={-Math.PI / 2}><planeGeometry args={[3.6, 18.5]} /><meshStandardMaterial color="#c8b690" map={groundGrainTexture()} /></mesh>
    </group>
    <group name="Yard trees">{trees.map(([x, z], i) =>
      <group key={x} position={[x, 0, z]}><Pin at={[0, 2.1, 0]} radius={0.23} height={4.2} color="#76624d" />
        <mesh position={[0, 5.3, 0]} scale={[2.6, 3.7, 2.4]} rotation-y={i}><icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={i % 2 ? '#7a825b' : '#64785e'} roughness={0.97} /></mesh></group>)}</group>
    <Shell /><Furnishings october={october} />
    <Floor outline={OUTLINE} color="#c6ad89" height={0} onWalk={p => walk({ x: p.x, z: p.z, level: 0 })} />
    {upperFloor.map((outline, i) => <Floor key={i} outline={outline} color="#c3aa86" height={upper} onWalk={p => walk({ x: p.x, z: p.z, level: 1 })} />)}
    <group onClick={e => { if (e.delta <= 5) { e.stopPropagation(); walk({ x: STAIR.x, z: e.point.z, level: Number(e.point.z < (STAIR.top + STAIR.bottom) / 2) }) } }}>
      <Blocks blocks={steps} map={woodTexture('#bd9874', '#967553')} />
    </group>
  </>
})
