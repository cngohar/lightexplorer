import { memo, useEffect, useMemo } from 'react'
import { DoubleSide, RepeatWrapping, Shape } from 'three'
import type { CampusPoint } from '../campus/campus-position'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Blocks, Floor, block, type Block } from '../delarue/LondonStreet'
import type { Obstacle } from '../delarue/delarue-layout'
import { RegulatorBuilding } from '../regulator/RegulatorBuilding'
import { brickTexture, groundGrainTexture, woodTexture } from '../tungsten/period-textures'
import { BRICK, GLASS, GLASS_OUTLINE, RACK, STOVE, TREES } from './cotton-layout'

const timber = '#a47d52', cream = '#eadab7', slate = '#555954'
const { width, depth, eaves, doorWidth } = GLASS
const wing = (width - doorWidth) / 2
const gable = new Shape()
gable.moveTo(-width / 2, 0); gable.lineTo(width / 2, 0); gable.lineTo(0, 1.8); gable.closePath()
const planks: Block[] = []
for (let row = 0; row < 18; row++) {
  const h = eaves / 18, y = (row + 0.5) * h
  const color = row % 3 ? timber : '#ad8960'
  planks.push(block([0, y, -depth], [width, h * 0.99, 0.115], color))
  for (const side of [-1, 1]) {
    planks.push(block([side * width / 2, y, -depth / 2], [0.115, h * 0.99, depth], color))
    if (y < 2.5) planks.push(block([side * (width - wing) / 2, y, 0], [wing, h * 0.99, 0.12], color))
  }
  if (y >= 2.5) planks.push(block([0, y, 0], [width, h * 0.99, 0.13], color))
}
function Sash({ x, y, z = 0.09, size = 1 }: { x: number; y: number; z?: number; size?: number }) {
  return <group position={[x, y, z]} scale={size}>
    <Piece at={[0, 0, 0]} size={[1.15, 1.42, 0.09]} color={cream} />
    <Piece at={[0, 0, 0.05]} size={[0.99, 1.26, 0.025]} color="#708480" />
    <Piece at={[0, 0, 0.071]} size={[0.047, 1.31, 0.029]} color={cream} />
    {[-0.21, 0.21].map(h => <Piece key={h} at={[0, h, 0.071]} size={[1.02, 0.047, 0.029]} color={cream} />)}
    <Piece at={[0, -0.72, 0]} size={[1.25, 0.075, 0.2]} color={cream} />
  </group>
}

function BrickBuilding({ footprint: f, floors, name }: { footprint: Obstacle; floors: number; name: string }) {
  const height = floors * 2.75, front = f.depth / 2
  const brick = useMemo(() => {
    const t = brickTexture().clone()
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(f.width / 1.55, height / 0.55)
    t.needsUpdate = true
    return t
  }, [f.width, height])
  useEffect(() => () => brick.dispose(), [brick])
  return <group name={name} position={[f.x, 0, f.z]} onClick={e => e.stopPropagation()}>
    <mesh position-y={height / 2}><boxGeometry args={[f.width, height, f.depth]} />
      <meshStandardMaterial map={brick} color="#e2cbc0" /></mesh>
    <Piece at={[0, height, 0]} size={[f.width + 0.36, 0.22, f.depth + 0.36]} color={slate} />
    {Array.from({ length: floors }, (_, i) => [-0.33, 0, 0.33].map(frac =>
      i || frac ? <Sash key={i + ',' + frac} x={f.width * frac} y={1.53 + i * 2.75} z={front + 0.055} /> :
        <Piece key="door" at={[0, 1.08, front + 0.055]} size={[1.13, 2.16, 0.11]} color="#554b3d" />))}
    <Plaque at={[0, 2.44, front + 0.095]} width={2.25} text={name} />
  </group>
}
export const CottonSite = memo(function CottonSite({ walk }: { walk: (p: CampusPoint) => void }) {
  return <>
    <RegulatorBuilding walk={walk} october trees={TREES} />
    <mesh position={[GLASS.x / 2, -0.027, 2.6]} rotation-x={-Math.PI / 2} raycast={() => null}>
      <planeGeometry args={[GLASS.x + 2.2, 2.5]} /><meshStandardMaterial color="#c7b38c" map={groundGrainTexture()} /></mesh>
    <mesh position={[GLASS.x, -0.028, 1.2]} rotation-x={-Math.PI / 2} raycast={() => null}>
      <planeGeometry args={[2.2, 2.6]} /><meshStandardMaterial color="#c7b38c" map={groundGrainTexture()} /></mesh>
    <BrickBuilding footprint={BRICK.office} floors={2} name="OFFICE AND LIBRARY" />
    <BrickBuilding footprint={BRICK.shop} floors={1} name="MACHINE SHOP" />
    <group name="Wooden Glass House with attic quarters" position-x={GLASS.x} onClick={e => e.stopPropagation()}>
      <Blocks blocks={planks} map={woodTexture('#e9d5b3', '#b7a080')} />
      {[-1, 1].map(side => <group key={side}>
        <Sash x={side * 2.08} y={1.54} />
        <Piece at={[side * doorWidth / 2, 1.25, 0.06]} size={[0.11, 2.5, 0.17]} color={cream} />
        <mesh position={[side * width / 4, eaves + 0.9, -depth / 2]} rotation-z={-side * Math.atan2(1.8, width / 2)}>
          <boxGeometry args={[Math.hypot(1.8, width / 2) + 0.34, 0.14, depth + 0.56]} /><meshStandardMaterial color={slate} /></mesh>
        <Piece at={[side * (width / 2 - 0.06), eaves, -depth / 2]} size={[0.17, 0.15, depth + 0.30]} color={cream} />
      </group>)}
      {[0, -depth].map(z => <mesh key={z} position={[0, eaves, z]}><shapeGeometry args={[gable]} /><meshStandardMaterial color={timber} side={DoubleSide} /></mesh>)}
      <Sash x={0} y={eaves + 0.69} size={0.64} />
      <Piece at={[0, eaves - 0.06, -depth / 2]} size={[width - 0.1, 0.12, depth]} color="#a38b68" />
      <Plaque at={[0, 2.76, 0.09]} width={1.95} text="GLASS HOUSE" />
    </group>
    <Floor outline={GLASS_OUTLINE} height={0.002} color="#c3a784" onWalk={p => walk({ x: p.x, z: p.z, level: 0 })} />
    <group name="Stove and brick chimney" position={[STOVE.x, 0, STOVE.z]} onClick={e => e.stopPropagation()}>
      <mesh position={[0, 2.6, -0.20]}><boxGeometry args={[0.47, 5.2, 0.46]} /><meshStandardMaterial map={brickTexture()} /></mesh>
      <Piece at={[0, 5.22, -0.20]} size={[0.57, 0.13, 0.58]} color="#835c48" />
      <Piece at={[0, 0.58, 0]} size={[0.76, 0.93, 0.78]} color="#454842" />
      <Piece at={[0, 0.59, 0.4]} size={[0.42, 0.33, 0.03]} color="#302e27" />
    </group>
    <group name="Blown globe rack" position={[RACK.x, 0, RACK.z]} onClick={e => e.stopPropagation()}>
      {[-1.54, 1.54].map(z => <Piece key={z} at={[0, 0.96, z]} size={[0.49, 1.92, 0.11]} color="#775b40" />)}
      {[0.77, 1.39].map(y => <group key={y}><Piece at={[0, y, 0]} size={[0.52, 0.08, 3.25]} color="#916d49" />
        {[-1.16, -0.58, 0, 0.58, 1.16].map(z => <group key={z}><Pin at={[0, y + 0.09, z]} radius={0.057} height={0.12} color="#90aaa2" />
          <mesh position={[0, y + 0.26, z]} scale={[0.14, 0.19, 0.14]}><sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#bed6cb" transparent opacity={0.39} depthWrite={false} roughness={0.2} /></mesh></group>)}</group>)}
    </group>
  </>
})
