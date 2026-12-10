import { memo, useMemo } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Vector3 } from 'three'
import { Piece, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { block, Blocks, Floor, type Block } from '../delarue/LondonStreet'
import { plasterTexture } from '../tungsten/period-textures'
import { DEPTH, DOOR, FRONT, OPENING, OUTLINE, PASSAGE } from './demoleyns-layout'
import type { CampusPoint } from '../campus/campus-position'

const cream = '#ddcfb0', stone = '#c6b496', white = '#eee4cb', pine = '#46594e'
const wallHeight = 3.65

function sash(fabric: Block[], x: number, y: number, z: number, w: number, h: number, face = 1) {
  const front = z + face * 0.10
  fabric.push(
    block([x, y, z], [w + 0.2, h + 0.2, 0.14], stone),
    block([x, y, front], [w, h, 0.05], '#6c8585'),
    block([x, y - h / 2 - 0.09, front], [w + 0.35, 0.12, 0.28], white),
  )
  for (const i of [-1, 0, 1]) {
    fabric.push(block([x + i * w / 2, y, front + face * 0.04], [0.05, h, 0.045], white))
    fabric.push(block([x, y + i * h / 2, front + face * 0.04], [w, 0.055, 0.05], white))
  }
  for (const i of [-1, 1]) fabric.push(block([x, y + i * h / 4, front + face * 0.04], [w, 0.025, 0.04], white))
}

function makeFabric() {
  const masonry: Block[] = [], trim: Block[] = []
  const span = (a: number, b: number, z: number, color: string, thick: number) =>
    masonry.push(block([(a + b) / 2, wallHeight / 2, z], [b - a, wallHeight, thick], color))
  for (const z of [0, PASSAGE]) {
    span(-FRONT / 2, DOOR - OPENING / 2, z, z ? cream : stone, 0.18)
    span(DOOR + OPENING / 2, FRONT / 2, z, z ? cream : stone, 0.18)
    masonry.push(block([DOOR, 3.29, z], [OPENING, 0.72, 0.18], cream))
  }
  for (const x of [-FRONT / 2, FRONT / 2]) {
    masonry.push(block([x, wallHeight / 2, -DEPTH / 2], [0.24, wallHeight, DEPTH], cream))
    trim.push(block([x * 0.975, 0.48, -DEPTH / 2], [0.1, 0.94, DEPTH], pine),
      block([x * 0.962, 0.97, -DEPTH / 2], [0.075, 0.07, DEPTH], '#896e47'))
  }
  masonry.push(block([0, wallHeight / 2, -DEPTH], [FRONT, wallHeight, 0.22], cream))
  trim.push(block([0, 0.49, -DEPTH + 0.15], [FRONT, 0.96, 0.11], pine),
    block([0, 0.99, -DEPTH + 0.19], [FRONT, 0.085, 0.12], '#8e744c'))
  for (const x of [-3.3, -0.8, 2.9]) sash(trim, x, 2.22, -DEPTH + 0.18, 1.52, 1.83)
  for (const z of [PASSAGE - 0.12, -5.2, -8.4, -11.6]) trim.push(block([0, 3.45, z], [FRONT, 0.23, 0.17], '#796449'))
  const streetTrimStart = trim.length
  for (const dx of [-2, -1, 0, 1, 2]) {
    const x = dx * FRONT
    if (dx) masonry.push(block([x, 1.82, -0.1], [FRONT, 3.65, 0.35], cream),
      block([x + DOOR, 1.24, 0.15], [1.28, 2.48, 0.16], pine))
    masonry.push(block([x, 5.75, -0.095], [FRONT, 4.22, 0.38], dx % 2 ? '#d8c7a6' : cream))
    for (const y of [3.08, 3.56, 6.13, 7.67, 7.9]) trim.push(block([x, y, 0.18], [FRONT, y > 7.5 ? 0.17 : 0.1, 0.31], white))
    for (const off of [-3.3, 0, 3.3]) {
      sash(trim, x + off, 4.77, 0.15, 1.42, 1.91)
      sash(trim, x + off, 6.9, 0.15, 1.2, 1.13)
    }
    for (const off of [0.25, 3.35]) sash(trim, x + off, 1.63, 0.14, 1.62, 1.85)
    for (const side of [-1, 1]) {
      const jamb = x + DOOR + side * (OPENING / 2 + 0.10)
      trim.push(block([jamb, 1.37, 0.16], [0.21, 2.74, 0.31], white),
        block([jamb, 2.7, 0.17], [0.34, 0.16, 0.43], stone),
        block([jamb, 0.14, 0.18], [0.34, 0.28, 0.43], stone))
    }
    trim.push(block([x + DOOR, 2.92, 0.2], [OPENING + 0.56, 0.16, 0.45], white))
    for (const y of [0.35, 0.69, 1.03, 1.37, 1.71, 2.05, 2.39]) {
      for (const [a, b] of [[-FRONT / 2, DOOR - OPENING / 2 - 0.28], [DOOR + OPENING / 2 + 0.28, FRONT / 2]]) {
        trim.push(block([x + (a + b) / 2, y, 0.108], [b - a, 0.016, 0.025], '#b6a48a'))
      }
    }
    // Wrought-iron balcony outside each first-floor central sash.
    trim.push(block([x, 3.72, 0.53], [2.15, 0.10, 0.84], white), block([x, 4.38, 0.9], [2.12, 0.048, 0.045], '#353f38'))
    for (let j = -5; j <= 5; j++) trim.push(block([x + j * 0.19, 4.05, 0.9], [0.026, 0.66, 0.029], '#41473f'))
    trim.push(block([x + 3.3, 8.21, -0.55], [0.61, 0.77, 0.7], '#976e54'))
  }
  const facingTrim = trim.slice(streetTrimStart).map(b => block([-b.at[0], b.at[1], 14 - b.at[2]], b.size, b.color, Math.PI))
  trim.push(...facingTrim)
  masonry.push(block([0, 3.90, 14.02], [FRONT * 5, 7.8, 0.32], '#d9cab1'))
  for (const dx of [-2, -1, 0, 1, 2]) trim.push(block([dx * FRONT - DOOR, 1.23, 13.78], [1.3, 2.46, 0.14], pine))
  // Flagstones along the pavement, a kerb and a setted carriageway.
  for (let i = -22; i < 22; i++) {
    for (let j = 0; j < 3; j++) trim.push(block([i * 0.94 + j % 2 * 0.47, -0.045, 0.37 + j * 0.74],
      [0.926, 0.081, 0.727], ['#a99d89', '#b3a793', '#bbae98'][Math.abs(i + j) % 3]))
  }
  trim.push(block([0, -0.055, 2.26], [43, 0.1, 0.17], stone))
  for (let row = 0; row < 24; row++) {
    for (let i = -35; i < 35; i++) trim.push(block([i * 0.60 + row % 2 * 0.30, -0.099, 2.53 + row * 0.42], [0.586, 0.046, 0.403],
      ['#8d8375', '#8b8071', '#948878', '#9e9080'][Math.abs(i * 7 + row * 3) % 4]))
  }
  for (const y of [1.40, 1.96, 2.52]) {
    trim.push(block([5.06, y, -7.65], [0.42, 0.065, 2.65], '#806245'))
    for (let i = 0; i < 10; i++) {
      const h = 0.20 + ((i * 3) % 5) * 0.028
      trim.push(block([5.07, y + 0.033 + h / 2, -8.68 + i * 0.22], [0.18, h, 0.15],
        ['#695244', '#626953', '#8d6946', '#6b7b76'][i % 4]))
    }
  }
  return { masonry, trim }
}

export const CheltenhamWorkshop = memo(function CheltenhamWorkshop({ walk, enter }: {
  walk: (p: CampusPoint) => void; enter: () => void
}) {
  const { masonry, trim } = useMemo(() => makeFabric(), [])
  const floorClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return
    e.stopPropagation()
    walk(e.point)
  }
  return <group name="Cheltenham terrace and private workshop">
    <Blocks blocks={masonry} map={plasterTexture()} />
    <group onClick={floorClick}><Blocks blocks={trim} /></group>
    <mesh position={[0, -0.13, 6.5]} rotation-x={-Math.PI / 2} onClick={floorClick}>
      <planeGeometry args={[65, 14]} /><meshStandardMaterial color="#6f665a" />
    </mesh>
    <Floor outline={OUTLINE} color="#b4a48b" height={0.006} onWalk={walk} />
    <Floor outline={OUTLINE} color="#ede3ce" height={wallHeight} ceiling />
    <group position={[DOOR, 2.32, 0.18]} onClick={e => { if (e.delta < 5) { e.stopPropagation(); enter() } }}>
      <mesh><circleGeometry args={[0.98, 32, 0, Math.PI]} /><meshStandardMaterial color="#8fa5a0" side={DoubleSide} /></mesh>
      {[0, 1, 2, 3, 4, 5, 6].map(i => <group key={i} rotation-z={i * Math.PI / 6}>
        <Piece at={[0.49, 0, 0.035]} size={[0.98, 0.035, 0.036]} color={white} />
      </group>)}
    </group>
    <Plaque at={[DOOR + 2.05, 2.92, 0.32]} width={1.70} text="F. DE MOLEYNS" />
    <Plaque at={[DOOR, 2.55, PASSAGE + 0.13]} width={1.55} text="EXPERIMENTAL ROOM" />
    <Plaque at={[2.28, 2.19, PASSAGE - 0.13]} width={1.85} yaw={Math.PI} text="VOLTAIC BATTERIES" />
    {[-1, 1].map((s) => <group key={s} position={[DOOR + s * 1.42, 2.05, 0.24]}>
      <Piece at={[0, -0.16, 0.055]} size={[0.06, 0.12, 0.16]} color="#473e32" />
      <mesh><cylinderGeometry args={[0.118, 0.072, 0.25, 4]} /><meshStandardMaterial color="#ecdbb4" emissive="#ebaf5e" emissiveIntensity={0.14} /></mesh>
      <Pin at={[0, 0.15, 0]} radius={0.125} height={0.048} color="#564b3c" />
    </group>)}
  </group>
})

export function LedgerDesk() {
  return <group name="Patent ledger and correspondence">
    <Piece at={[0, 0.039, 0.08]} size={[0.9, 0.078, 0.5]} color="#683f32" />
    <group position={[0, 0.082, 0.08]} rotation-x={-0.10}>
      {[-1, 1].map(s => <group key={s} position-x={s * 0.205} rotation-z={s * -0.05}>
        <Piece at={[0, 0.016, 0]} size={[0.397, 0.036, 0.465]} color="#e5d5b0" />
        {Array.from({ length: 10 }, (_, i) => <Piece key={i} at={[-0.015, 0.035, -0.14 + i * 0.029]}
          size={[0.24 + (i % 3) * 0.029, 0.002, 0.005]} color="#86775c" />)}
      </group>)}
    </group>
    <Pin at={[0.62, 0.06, -0.1]} height={0.12} radius={0.058} color="#303d39" />
    <group position={[0.65, 0.22, -0.1]} rotation-z={-0.36}><Pin at={[0, 0, 0]} height={0.30} radius={0.009} /></group>
    {['#455748', '#774f40', '#78603f'].map((color, i) => <Piece key={color} at={[-0.81, i * 0.055 + 0.03, -0.10 + i * 0.018]}
      size={[0.39, 0.053, 0.26]} color={color} />)}
  </group>
}

export function Cable({ points, color = '#302d27', radius = 0.015 }: { points: Vec[]; color?: string; radius?: number }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), [points])
  return <mesh><tubeGeometry args={[curve, 24, radius, 6, false]} /><meshStandardMaterial color={color} roughness={0.77} /></mesh>
}
