import { memo, useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three'
import { Plaque } from '../davy/DavyPlaque'
import { Piece, Pin } from '../davy/DavyParts'
import { block, Blocks, Floor, type Block } from '../delarue/LondonStreet'
import { plasterTexture, woodTexture } from '../tungsten/period-textures'
import type { Point } from '../delarue/delarue-layout'
import type { Venue } from './geissler-layout'

function windowBay(parts: Block[], x: number, y: number, z: number, w: number, h: number, palace: boolean) {
  const frame = palace ? '#ded5b7' : '#9a8064'
  parts.push(block([x, y, z], [w + 0.18, h + 0.18, 0.14], frame),
    block([x, y, z + 0.09], [w, h, 0.09], '#586a68'),
    block([x, y - h / 2 - 0.10, z + 0.05], [w + 0.42, 0.13, 0.35], frame),
    block([x, y, z + 0.16], [0.055, h, 0.05], frame))
  for (const d of [-0.23, 0.20]) parts.push(block([x, y + d * h, z + 0.16], [w, 0.052, 0.05], frame))
}
function roof(parts: Block[], x: number, z: number, w: number, d: number, eaves: number, palette: string) {
  const rise = d * 0.38
  const pitch = Math.atan2(rise, d / 2)
  for (const side of [-1, 1]) parts.push(block([x, eaves + rise / 2, z + side * d / 4],
    [w + 0.36, 0.16, Math.hypot(d / 2, rise) + 0.3], palette, 0, side * pitch))
}
function masonry(v: Venue) {
  const palace = v.id === 'bonn-cabinet', half = v.front / 2, h = v.height
  const wall = palace ? '#d7b675' : '#bfad8c', trim = palace ? '#e8d9b9' : '#8b7760'
  const parts: Block[] = []
  for (const edge of v.walls) {
    const { a, b } = edge
    const length = Math.hypot(b.x - a.x, b.z - a.z), yaw = -Math.atan2(b.z - a.z, b.x - a.x)
    const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2
    parts.push(block([x, h / 2, z], [length, h, 0.23], edge.internal ? '#d7cdb3' : wall, yaw),
      block([x, 0.23, z], [length, 0.46, 0.29], palace ? '#958977' : '#796650', yaw),
      block([x, h - 0.16, z], [length + 0.05, 0.20, 0.34], trim, yaw))
  }
  for (const z of [0, v.vestibule]) {
    const lintel = palace ? 3.15 : 2.55
    parts.push(block([v.door, (h + lintel) / 2, z], [v.doorWidth + 0.08, h - lintel, 0.3], wall),
      block([v.door, lintel + 0.03, z], [v.doorWidth + 0.46, 0.18, 0.53], trim))
    for (const side of [-1, 1]) parts.push(block([v.door + side * (v.doorWidth / 2 + 0.08), lintel / 2, z],
      [0.15, lintel, 0.42], trim))
  }
  const upper = palace ? 9.2 : 6.95
  parts.push(block([0, (upper + h) / 2, -v.depth / 2], [v.front, upper - h, v.depth + 0.1], wall),
    block([0, h, 0.02], [v.front + 0.2, 0.2, 0.55], trim),
    block([0, upper, -0.06], [v.front + 0.4, 0.21, 0.65], trim))
  roof(parts, 0, -v.depth / 2, v.front, v.depth, upper, '#515661')
  const bays = palace ? [-6.3, -3.3, 0, 3.3, 6.3] : [-3.1, -0.8, 2.3]
  for (const x of bays) {
    if (x !== v.door) windowBay(parts, x, palace ? 2.25 : 1.67, 0.16, palace ? 1.63 : 1.28, palace ? 2.2 : 1.54, palace)
    windowBay(parts, x, (upper + h) / 2, 0.16, palace ? 1.48 : 1.12, palace ? 2.0 : 1.57, palace)
  }
  for (const side of [-1, 1]) {
    if (palace) {
      const wing = half + 7.8
      parts.push(block([side * wing, 4.58, -4.55], [15.65, 9.16, 9.2], wall),
        block([side * wing, 4.95, 0.12], [15.68, 0.20, 0.48], trim))
      roof(parts, side * wing, -4.55, 15.65, 9.2, 9.16, '#536069')
      for (let i = 0; i < 5; i++) for (const y of [2.15, 7.0]) windowBay(parts, side * (half + 1.55 + 3.12 * i), y, 0.13, 1.45, 2.08, true)
      for (const x of [1.6, 7.72]) parts.push(block([side * x, 4.4, 0.29], [0.43, 8.8, 0.33], trim),
        block([side * x, 8.75, 0.32], [0.72, 0.5, 0.51], trim))
    } else {
      for (let i = 0; i < 3; i++) {
        const x = side * (half + 2.65 + i * 5.3), eaves = 6.1 + (i % 2) * 0.8
        parts.push(block([x, eaves / 2, -3.4], [5.28, eaves, 6.83], ['#c0b394', '#c39e80', '#a9ab97'][i]),
          block([x, eaves + 1.2, -4.4], [0.58, 2.65, 0.62], '#81664f'))
        roof(parts, x, -3.4, 5.3, 6.88, eaves, '#62646b')
        for (const off of [-1.22, 1.22]) for (const y of [1.6, eaves - 1.5]) windowBay(parts, x + off, y, 0.13, 1.1, 1.42, false)
      }
    }
  }
  // Interior fittings live on the same side of the walls as the benches.
  for (const side of [-1, 1]) parts.push(block([side * (half - 0.16), 0.65, -(v.depth - v.vestibule) / 2],
    [0.14, 1.3, v.depth + v.vestibule], palace ? '#787b65' : '#896b51'))
  if (!palace) {
    for (const z of [-4.2, -8, -11.75]) parts.push(block([0, h - 0.23, z], [v.front - 0.1, 0.29, 0.19], '#6e533c'))
    parts.push(block([-3.4, 0.56, -10.8], [1.55, 1.12, 1.3], '#97775d'),
      block([-3.4, 1.16, -10.9], [1.6, 0.13, 1.22], '#51483c'),
      block([-3.4, 2.55, -11.15], [0.75, 2.52, 0.8], '#a28771'))
    for (const y of [1.48, 2.15]) parts.push(block([0.9, y, -v.depth + 0.27], [4.8, 0.09, 0.44], '#715b43'))
  }
  return parts
}

function CabinetWindows({ venue, closed }: { venue: Venue; closed: boolean }) {
  return <group position-z={-venue.depth + 0.18}>
    {[-4.6, 0, 4.6].map(x => <group key={x} position={[x, 2.75, 0]}>
      <Piece at={[0, 0, 0]} size={[2.05, 2.8, 0.12]} color="#718c8b" glow={closed ? 0 : 0.5} />
      {[-1, 1].map(side => <group key={side} position={[side * 1.06, 0, 0.14]} rotation-y={closed ? 0 : side * 2.44}>
        <Piece at={[-side * 0.53, 0, 0]} size={[1.06, 2.84, 0.1]} color="#6c6651" />
        {[-0.97, 0, 0.97].map(y => <Piece key={y} at={[-side * 0.53, y, 0.075]} size={[1.01, 0.09, 0.07]} color="#857961" />)}
      </group>)}
      {!closed && <><Piece at={[0, 0, 0.08]} size={[0.06, 2.81, 0.08]} color="#d1c5a7" /><Piece at={[0, 0, 0.09]} size={[2.05, 0.06, 0.09]} color="#d1c5a7" /></>}
    </group>)}
  </group>
}
export const BonnBuildings = memo(function BonnBuildings({ venue: v, closed, walk, portal }: {
  venue: Venue; closed: boolean; walk: (p: Point) => void; portal: () => void
}) {
  const palace = v.id === 'bonn-cabinet'
  const parts = useMemo(() => masonry(v), [v])
  const paving = useLoader(TextureLoader, '/davy/street/setts.webp')
  const street = useMemo(() => {
    const tex = paving.clone()
    tex.colorSpace = SRGBColorSpace
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(30, v.streetWidth / 2)
    tex.needsUpdate = true
    return tex
  }, [paving, v.streetWidth])
  useEffect(() => () => street.dispose(), [street])
  const gate = v.stops.find(s => s.id === 'portal')!
  return <group name={v.name}>
    <Blocks blocks={parts} map={plasterTexture()} />
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.012, v.streetWidth / 2]} receiveShadow
      onClick={e => { if (e.delta <= 5) { e.stopPropagation(); walk(e.point) } }}>
      <planeGeometry args={[65, v.streetWidth + 0.1]} /><meshStandardMaterial map={street} color={palace ? '#c9bda9' : '#b4a897'} roughness={0.93} />
    </mesh>
    <Floor outline={v.outline} height={0} color={palace ? '#bdae94' : '#b49273'} onWalk={walk} />
    <Floor outline={v.outline} height={v.height - 0.03} ceiling color="#d8cbb2" />
    <Plaque at={[v.door, palace ? 3.85 : 2.98, 0.24]} width={palace ? 4.6 : 3.3} text={palace ? 'PHYSIKALISCHES KABINETT' : 'H. GEISSLER  ·  INSTRUMENTE'} />
    {palace ? <CabinetWindows venue={v} closed={closed} /> : <>
      <group position={[-3.4, 1.24, -10.6]}><Pin at={[0, 0, 0]} radius={0.20} height={0.075} color="#4c4236" />
        <mesh position-y={0.09}><coneGeometry args={[0.055, 0.18, 12]} /><meshBasicMaterial color="#e2ab5c" /></mesh></group>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-1.1 + (i % 5) * 0.84, (i < 5 ? 1.48 : 2.15) + 0.2, -v.depth + 0.28]}>
        <sphereGeometry args={[0.14, 12, 8]} /><meshStandardMaterial color="#8aaca3" transparent opacity={0.62} /></mesh>)}
    </>}
    <group position={[gate.eye.x, 0, gate.eye.z - 1.45]} onClick={e => { if (e.delta <= 5) { e.stopPropagation(); portal() } }}>
      <mesh position-y={0.8}><boxGeometry args={[0.12, 1.6, 0.12]} /><meshStandardMaterial map={woodTexture()} /></mesh>
      <Piece at={[0, 1.5, 0]} size={[1.7, 0.32, 0.1]} color="#786447" />
      <Plaque at={[0, 1.5, 0.06]} width={1.64} text={palace ? 'Zur Instrumentenwerkstatt  →' : 'Zum Physikalischen Kabinett  →'} />
      <mesh name="Street passage sign" position={[0, 1.5, 0.06]}>
        <boxGeometry args={[1.9, 1.04, 0.14]} /><meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  </group>
})
