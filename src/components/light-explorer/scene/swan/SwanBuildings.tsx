import { memo, useMemo } from 'react'
import { DoubleSide } from 'three'
import { LIT_PHIL, THEATRE_DEPTH, UNDERHILL_HOUSE as house, UNDERHILL_GLASS as glass, WORKROOM } from '@/data/swan-survey'
import { SWAN_VENUES } from '@/data/swan-era'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { block, Blocks, Floor, type Block } from '../delarue/LondonStreet'
import type { Point } from '../delarue/delarue-layout'
import { plasterTexture } from '../tungsten/period-textures'
import { SwanGrounds } from './SwanGrounds'
import { SEAT_BANKS, SEAT_ROWS, type Venue } from './swan-layout'
import { GAS_JETS, HALL_LAMPS } from './swan-simulation'

const stone = '#c3af92', trim = '#e4d5b7', mahogany = '#69422e', slate = '#535b64'
function wallSpan(a: Point, b: Point, y: number, h: number, thickness: number, color: string) {
  return block([(a.x + b.x) / 2, y, (a.z + b.z) / 2], [Math.hypot(b.x - a.x, b.z - a.z), h, thickness], color, -Math.atan2(b.z - a.z, b.x - a.x))
}
function windowFrame(parts: Block[], x: number, y: number, z: number, width: number, height: number) {
  parts.push(block([x, y, z], [width + 0.20, height + 0.20, 0.14], trim),
    block([x, y, z + 0.09], [width, height, 0.09], '#597472'),
    block([x, y, z + 0.16], [0.045, height, 0.055], trim),
    block([x, y, z + 0.16], [width, 0.06, 0.065], trim),
    block([x, y - height / 2 - 0.09, z], [width + 0.42, 0.13, 0.32], trim))
}
function pitchedRoof(x1: number, x2: number, z: number, span: number, eaves: number, rise: number) {
  const half = span / 2
  return <group position={[(x1 + x2) / 2, eaves, z]}>
    {[-1, 1].map(side => <group key={side} position-z={side * half / 2} position-y={rise / 2} rotation-x={side * Math.atan2(rise, half)}>
      <Piece at={[0, 0, 0]} size={[x2 - x1 + 0.45, 0.13, Math.hypot(half, rise) + 0.28]} color={slate} />
    </group>)}
    {[x1, x2].map(end => <mesh key={end} position-x={end - (x1 + x2) / 2}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array([0, 0, -half, 0, rise, 0, 0, 0, half]), 3]} /></bufferGeometry>
      <meshBasicMaterial color={stone} side={DoubleSide} />
    </mesh>)}
  </group>
}

function House() {
  const parts = useMemo(() => {
    const p: Block[] = []
    for (const [i, a] of house.entries()) {
      const b = house[(i + 1) % house.length]
      if (i === 0) {
        p.push(wallSpan(a, { x: 0.85, z: 0 }, 3.2, 6.4, 0.22, stone),
          wallSpan({ x: -0.85, z: 0 }, b, 3.2, 6.4, 0.22, stone), block([0, 4.48, 0], [1.71, 3.84, 0.22], stone))
      } else if (i === 12 || i === 13) {
        // The house opens into the conservatory below the upper masonry.
        p.push(wallSpan(a, b, 4.65, 3.5, 0.18, stone))
      } else p.push(wallSpan(a, b, 3.18, 6.36, 0.22, stone))
      p.push(wallSpan(a, b, 6.3, 0.21, 0.32, trim))
      for (const y of [0.32, 0.95, 1.58, 2.21, 2.84, 3.47, 4.10, 4.73, 5.36, 5.99]) p.push(block([a.x, y, a.z], [0.32, 0.19, 0.31], trim))
    }
    for (const x of [-2.52, 2.45]) for (const y of [1.55, 4.73]) windowFrame(p, x, y, 0.15, 1.10, 1.55)
    for (const x of [-5.7, -9.1, -12.6]) for (const y of [1.55, 4.73]) windowFrame(p, x, y, -1.94, 1.16, 1.50)
    p.push(block([-6.0, 7.15, -6.1], [1.0, 2.7, 0.74], '#987558'),
      block([-5.99, 8.52, -6.1], [1.16, 0.23, 0.86], trim))
    // Small north-return lobby windows and the open double door.
    for (const side of [-1, 1]) p.push(block([side * 0.88, 1.18, 0.45], [0.09, 2.36, 0.85], '#665441'),
      block([side * 0.88, 1.64, 0.46], [0.11, 0.84, 0.61], '#8caa9d'))
    return p
  }, [])
  return <>
    <Blocks blocks={parts} map={plasterTexture()} />
    {pitchedRoof(-13.4, 3.7, -3.14, 6.3, 6.3, 2.45)}
    {pitchedRoof(-15.95, 2.4, -8.7, 5.30, 6.3, 2.2)}
    {pitchedRoof(-12.05, 0.15, -13.66, 5.1, 6.3, 2.12)}
    <Floor outline={house} height={3.07} ceiling color="#daceb5" />
    <Plaque at={[0, 2.72, 0.18]} width={1.16} text="F R S" />
    <Conservatory />
  </>
}
function Conservatory() {
  const frames = useMemo(() => {
    const p: Block[] = []
    // Cross-hatching in the OS trace distinguishes the glazed L-shaped extension.
    for (let i = 2; i <= 6; i++) {
      const a = glass[i], b = glass[(i + 1) % glass.length], count = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.95)
      for (let j = 0; j <= count; j++) p.push(block([a.x + (b.x - a.x) * j / count, 1.65, a.z + (b.z - a.z) * j / count], [0.085, 3.3, 0.085], '#49685a'))
      p.push(wallSpan(a, b, 0.23, 0.46, 0.17, stone))
      for (const y of [0.51, 1.58, 3.12]) p.push(wallSpan(a, b, y, 0.085, 0.105, '#49685a'))
    }
    for (let x = 12.5; x <= 20.9; x += 0.93) p.push(block([-x, 3.16, -17.8], [0.065, 0.09, 3.95], '#526c5e'))
    return p
  }, [])
  return <group name="South-east conservatory"><Blocks blocks={frames} />
    {glass.slice(2, 7).map((a, n) => {
      const b = glass[n + 3]
      return <mesh key={n} position={[(a.x + b.x) / 2, 1.8, (a.z + b.z) / 2]} rotation-y={-Math.atan2(b.z - a.z, b.x - a.x)}>
        <planeGeometry args={[Math.hypot(a.x - b.x, a.z - b.z), 2.58]} /><meshStandardMaterial color="#bdd9ce" transparent opacity={0.21} depthWrite={false} side={DoubleSide} />
      </mesh>
    })}
    <mesh position={[-16.5, 3.15, -17.8]} rotation-x={Math.PI / 2}><planeGeometry args={[8.3, 4.0]} />
      <meshStandardMaterial color="#c8e2d6" transparent opacity={0.26} depthWrite={false} side={DoubleSide} />
    </mesh>
  </group>
}

function Workroom({ venue }: { venue: Venue }) {
  const blocks = useMemo(() => {
    const p: Block[] = []
    for (const { a, b } of venue.walls) {
      p.push(wallSpan(a, b, 1.85, 3.7, 0.15, '#bfa98d'), wallSpan(a, b, 0.41, 0.82, 0.20, '#80674d'))
    }
    for (const z of [-1.1, -3.95, -6.8]) p.push(block([0, 3.53, z], [WORKROOM.width, 0.23, 0.17], '#594735'))
    for (const x of [-2.85, -0.85, 1.15]) windowFrame(p, x, 2.38, -WORKROOM.depth + 0.12, 1.35, 1.66)
    for (const y of [1.1, 1.85]) p.push(block([-3.92, y, -5.7], [0.43, 0.085, 4.0], mahogany))
    p.push(block([-2.45, 0.63, -8.45], [1.52, 1.26, 0.9], '#9a755c'),
      block([-2.45, 1.31, -8.45], [1.65, 0.14, 1.0], '#4b4237'),
      block([-2.45, 2.55, -8.71], [0.57, 2.30, 0.43], '#8b6852'))
    return p
  }, [venue])
  return <><Blocks blocks={blocks} map={plasterTexture()} />
    <Floor outline={venue.outline} height={3.67} ceiling color="#cbbca4" />
    {[0, 1, 2, 3, 4, 5].map(i => <group key={i} position={[-3.85, 2.04, -4.1 - 0.57 * i]}>
      <mesh scale={[0.105, 0.14, 0.105]}><sphereGeometry args={[1, 14, 9]} /><meshStandardMaterial color="#8baea5" transparent opacity={0.65} /></mesh>
      <Pin at={[0, 0.145, 0]} radius={0.028} height={0.1} color="#b3c9ba" />
    </group>)}
    <Plaque at={[1.25, 2.32, -WORKROOM.depth + 0.36]} width={1.95} text="GLASS & VACUUM APPARATUS" />
  </>
}
function Portico() {
  return <group name="Ionic portico">
    <Piece at={[0, 5.45, 0.97]} size={[8.25, 0.67, 2.57]} color={trim} />
    <Piece at={[0, 5.82, 0.97]} size={[8.55, 0.17, 2.81]} color="#d2c4a8" />
    {[-3.28, -1.89, 1.89, 3.28].map(x => <group key={x} position={[x, 0, 1.59]}>
      <Piece at={[0, 0.15, 0]} size={[0.79, 0.3, 0.79]} color={trim} />
      <mesh position-y={2.68}><cylinderGeometry args={[0.255, 0.326, 4.78, 24]} /><meshStandardMaterial color="#d8cbb1" /></mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const angle = i * Math.PI / 7
        return <mesh key={i} position={[Math.sin(angle) * 0.272, 2.68, Math.cos(angle) * 0.272]}><cylinderGeometry args={[0.024, 0.041, 4.59, 6]} /><meshStandardMaterial color="#c3b294" /></mesh>
      })}
      <Piece at={[0, 5.02, 0]} size={[0.78, 0.23, 0.73]} color={trim} />
      {[-0.285, 0.285].map(off => <mesh key={off} position={[off, 4.92, 0.30]}><torusGeometry args={[0.113, 0.041, 8, 16]} />
        <meshStandardMaterial color="#c0ab89" /></mesh>)}
    </group>)}
    <Plaque at={[0, 5.42, 2.27]} width={4.38} text="LITERARY & PHILOSOPHICAL SOCIETY" />
    {[0, 1, 2].map(i => <Piece key={i} at={[0, -0.10 + i * 0.045, 2.52 - i * 0.34]} size={[8.2 - i * 0.25, 0.21, 1.07]} color={trim} />)}
  </group>
}
function Theatre({ venue }: { venue: Venue }) {
  const parts = useMemo(() => {
    const p: Block[] = []
    for (const { a, b } of venue.walls) p.push(wallSpan(a, b, 4.6, 9.2, 0.28, stone),
      wallSpan(a, b, 0.7, 1.4, 0.34, '#8c785f'), wallSpan(a, b, 9.19, 0.23, 0.49, trim))
    p.push(block([0, 6.48, 0], [3.1, 5.5, 0.28], stone))
    for (const x of [-6.1, -4.25, 4.25, 6.1]) for (const y of [2.2, 6.95]) windowFrame(p, x, y, 0.16, 1.2, 2.05)
    for (const { x, width } of SEAT_BANKS) for (const { z, height } of SEAT_ROWS) {
      p.push(block([x, height / 2, z], [width + 0.13, height, 1.18], '#8e7861'),
        block([x, height + 0.44, z], [width, 0.095, 0.48], mahogany),
        block([x, height + 0.75, z + 0.23], [width, 0.47, 0.075], '#71523d'))
      for (const dx of [-0.4, 0, 0.4]) p.push(block([x + dx * width, height + 0.22, z], [0.085, 0.45, 0.34], '#483c32'))
    }
    for (const z of [-2, -6, -10, -14, -18, -22, -26, -30]) {
      p.push(block([0, 6.75, z], [LIT_PHIL.width, 0.34, 0.27], trim))
      for (const side of [-1, 1]) p.push(block([side * (LIT_PHIL.width / 2 - 0.25), 3.5, z], [0.28, 7.0, 0.47], '#c5af8d'))
    }
    return p
  }, [venue])
  return <><Blocks blocks={parts} map={plasterTexture()} /><Portico />
    <Floor outline={venue.outline} height={7.0} ceiling color="#eadcc2" />
    <Plaque at={[0, 3.1, -THEATRE_DEPTH + 0.17]} width={4.0} text="LECTURE THEATRE" />
  </>
}
export function HallLights({ gas, electric }: { gas: boolean; electric: boolean }) {
  const fittings = useMemo(() => {
    const p: Block[] = []
    for (let row = 0; row < 5; row++) {
      const z = -6.5 - 4.15 * row
      p.push(block([0, 5.63, z], [LIT_PHIL.width - 1.1, 0.06, 0.06], '#9e8355'))
      for (const side of [-1, 1]) p.push(block([side * 4.4, 6.26, z], [0.045, 1.28, 0.045], '#6c6251'))
    }
    return p
  }, [])
  const flames = useMemo(() => Array.from({ length: GAS_JETS }, (_, i) =>
    block([((i % 14) - 6.5) * 1.07, 5.72, -6.5 - Math.floor(i / 14) * 4.15], [0.044, gas ? 0.17 : 0.06, 0.044], gas ? '#ffbf67' : '#806d52')), [gas])
  return <group name="October 1880 hall lighting"><Blocks blocks={fittings} />
    <group name="70 gas jets"><Blocks blocks={flames} /></group>
    {Array.from({ length: HALL_LAMPS }, (_, i) => <group key={i} name="Swan hall lamp" position={[(i % 4 - 1.5) * 3.0, 5.17, -6.5 - Math.floor(i / 4) * 4.15]}>
      <Pin at={[0, 0.25, 0]} radius={0.014} height={0.43} color="#635847" />
      <mesh scale={[0.066, 0.095, 0.066]}><sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={electric ? '#ffefbd' : '#c3c5af'} emissive="#ffc872" emissiveIntensity={electric ? 2.6 : 0} transparent opacity={electric ? 0.98 : 0.52} /></mesh>
    </group>)}
    {(gas || electric) && <pointLight position={[0, 4.9, -18]} intensity={electric ? 76 : 37} distance={28} color={electric ? '#ffddb0' : '#ffb76f'} />}
  </group>
}

export const SwanBuildings = memo(function SwanBuildings({ venue, walk }: { venue: Venue; walk: (p: Point) => void }) {
  const interior = venue.id === 'rock-ferry', home = venue.id === 'underhill'
  return <group name={SWAN_VENUES[venue.id].name}>
    {!interior && <SwanGrounds home={home} walk={walk} />}
    <Floor outline={venue.outline} height={0.005} color={interior ? '#aa8b66' : home ? '#c6aa82' : '#c9b797'} onWalk={walk} />
    {home ? <House /> : interior ? <Workroom venue={venue} /> : <Theatre venue={venue} />}
  </group>
})
