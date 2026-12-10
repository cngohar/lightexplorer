import { memo, useEffect, useMemo } from 'react'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Path, Shape } from 'three'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Glow } from '../voltaic/VoltaicParts'
import { ArcBench, LectureBattery } from './DeLaRueArcBench'
import { HALL_FRONT, MARYLEBONE_LAYOUT as venue, STAGE_Z, TIERS } from './delarue-marylebone-layout'
import { block, Blocks, Brass, Worktable, type Block } from './LondonStreet'
import { LECTURE, type LectureStage } from './delarue-simulation'

function tierFabric() {
  const seating: Block[] = []
  TIERS.forEach((bank) => {
    const back = bank.facing === 'stage' || bank.facing === 'pit' || bank.facing === 'apse'
    const n = bank.rows,
      direction = bank.facing === 'east' || bank.facing === 'apse' ? -1 : 1
    const span = back ? bank.depth : bank.width,
      pitch = span / n
    for (let row = 0; row < n; row++) {
      const offset = (row + 0.5) * pitch - span / 2,
        h = bank.facing === 'pit' ? 0.05 : 0.1 + row * 0.24
      const x = bank.x + (back ? 0 : direction * offset),
        z = bank.z + (back ? direction * offset : 0)
      seating.push(
        block([x, h / 2, z], [back ? bank.width : pitch, h, back ? pitch : bank.depth], '#927353'),
        block(
          [x, h + 0.28, z],
          [back ? bank.width : pitch * 0.8, 0.075, back ? pitch * 0.68 : bank.depth - 0.06],
          '#6e503a',
        ),
        block(
          [x + (back ? 0 : direction * pitch * 0.37), h + 0.52, z + (back ? direction * pitch * 0.31 : 0)],
          [back ? bank.width : 0.05, 0.27, back ? 0.05 : bank.depth - 0.08],
          '#765a40',
        ),
      )
      // Fine stops at the seat divisions keep the pitch legible along each continuous bench.
      const length = back ? bank.width : bank.depth
      for (let seat = 1; seat < bank.placesPerRow; seat++) {
        const along = length * (seat / bank.placesPerRow - 0.5)
        seating.push(
          block(
            [x + (back ? along : 0), h + 0.32, z + (back ? 0 : along)],
            [back ? 0.012 : pitch * 0.78, 0.012, back ? pitch * 0.62 : 0.012],
            '#594534',
          ),
        )
      }
    }
  })
  return seating
}

function Gasolier({ x, z, lit }: { x: number; z: number; lit: boolean }) {
  return (
    <group position={[x, 4.08, z]} name="Two-branch gasolier">
      <Brass at={[0, 1.52, 0]} radius={0.021} height={3.04} />
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.023, 0.023, 1.85, 12]} />
        <meshStandardMaterial color="#9d855a" metalness={0.5} />
      </mesh>
      {[-0.88, 0.88].map((side) => (
        <group key={side} position-x={side}>
          <Brass at={[0, 0.095, 0]} radius={0.026} height={0.19} />
          <mesh position-y={0.24}>
            <coneGeometry args={[0.052, 0.145, 12]} />
            <meshStandardMaterial
              color={lit ? '#ffdf99' : '#6c6252'}
              emissive="#ffc47b"
              emissiveIntensity={lit ? 2.4 : 0}
            />
          </mesh>
          {lit && <Glow at={[0, 0.24, 0]} width={0.32} height={0.33} color="#ffd18b" opacity={0.6} />}
        </group>
      ))}
      {lit && <pointLight position-y={0.35} color="#ffcf8d" intensity={37} distance={22} />}
    </group>
  )
}

const TheatreFabric = memo(function TheatreFabric() {
  const seats = useMemo(() => tierFabric(), [])
  const arch = useMemo(() => {
    const s = new Shape()
    s.moveTo(-3.2, 0)
    s.lineTo(-3.2, 5.78)
    s.lineTo(3.2, 5.78)
    s.lineTo(3.2, 0)
    s.lineTo(2.52, 0)
    s.lineTo(2.52, 2.64)
    s.absarc(0, 2.64, 2.52, 0, Math.PI, false)
    s.lineTo(-2.52, 0)
    s.closePath()
    return s
  }, [])
  const fan = useMemo(() => {
    const s = new Shape()
    s.moveTo(-1.5, 0)
    s.absarc(0, 0, 1.5, Math.PI, 0, true)
    s.closePath()
    return s
  }, [])
  const archBorder = useMemo(() => {
    const s = new Shape()
    s.absarc(0, 0, 2.72, 0, Math.PI, false)
    const hole = new Path()
    hole.absarc(0, 0, 2.52, Math.PI, 0, true)
    s.lineTo(-2.52, 0)
    for (const p of hole.getPoints(32)) s.lineTo(p.x, p.y)
    s.closePath()
    return s
  }, [])
  const cove = useMemo(() => {
    // Each sloping plaster panel shares both hip edges with its neighbours.
    const eaves = [[-4.95, 6.24, HALL_FRONT], [5, 6.24, HALL_FRONT], [5, 6.24, -37.14], [-4.95, 6.24, -37.14]]
    const lantern = [[-1.7, 7.58, -18.38], [1.7, 7.58, -18.38], [1.7, 7.58, -27.02], [-1.7, 7.58, -27.02]]
    const points: number[] = []
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      points.push(...eaves[i], ...eaves[j], ...lantern[j], ...eaves[i], ...lantern[j], ...lantern[i])
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
    geometry.computeVertexNormals()
    return geometry
  }, [])
  useEffect(() => () => cove.dispose(), [cove])
  const skylightBars = useMemo(() => {
    const parts: Block[] = []
    for (let i = 0; i <= 5; i++) parts.push(block([0, 7.58, -26.99 + i * 1.72], [3.5, 0.085, 0.073], '#665e50'))
    for (const x of [-1.7, -0.56, 0.56, 1.7]) parts.push(block([x, 7.58, -22.69], [0.065, 0.09, 8.68], '#726859'))
    return parts
  }, [])
  const decoration = useMemo(() => {
    const parts: Block[] = []
    for (const s of [-1, 1]) {
      const x = s * 2.89
      for (const [y, w, h, d, c] of [
        [0.29, 0.96, 0.56, 0.91, '#958574'],
        [0.68, 0.9, 0.19, 0.82, '#d2c4a9'],
        [3.01, 0.62, 4.48, 0.63, '#c5b89e'],
        [5.39, 0.84, 0.28, 0.83, '#c9bca3'],
        [5.65, 1.02, 0.22, 0.9, '#e0d3ba'],
      ] as const) {
        parts.push(block([x, y, STAGE_Z - 1.5], [w, h, d], c))
      }
      for (const f of [-0.21, -0.105, 0, 0.105, 0.21])
        parts.push(block([x + f, 3.03, STAGE_Z - 1.17], [0.036, 4.39, 0.06], '#ddd0b8'))
      // Carved leaves spread above the flutes at the Corinthian capitals.
      for (let j = 0; j < 5; j++)
        parts.push(
          block([x + (j - 2) * 0.145, 5.29 + (j % 2) * 0.07, STAGE_Z - 1.07], [0.095, 0.34, 0.12], '#ddcdb0', 0, -0.29),
        )
    }
    for (const [y, w, h] of [
      [5.82, 6.62, 0.16],
      [6.02, 6.84, 0.24],
      [6.23, 7.12, 0.13],
    ])
      parts.push(block([0, y, STAGE_Z - 1.51], [w, h, 0.92], '#d1c2a7'))
    for (const side of [-1, 1]) {
      const x = side * 3.94, z = STAGE_Z - 1.6
      // The gallery bays open beside the proscenium, below the oculus in the right-hand bay.
      parts.push(
        block([x, 1.1, z], [1.53, 2.2, 0.45], '#c5b8a2'),
        block([x, 5.04, z], [1.53, 2.42, 0.45], '#c5b8a2'),
        block([x - 0.66, 3.01, z], [0.21, 1.66, 0.45], '#c5b8a2'),
        block([x + 0.66, 3.01, z], [0.21, 1.66, 0.45], '#c5b8a2'),
        block([x, 3.03, z - 0.39], [1.32, 1.75, 0.14], '#746e5f'),
        block([x, 2.23, z + 0.04], [1.48, 0.11, 0.56], '#ccbea6'),
      )
    }
    return parts
  }, [])
  return (
    <>
      <Blocks blocks={seats} />
      <Blocks blocks={decoration} />
      <mesh geometry={cove}>
        <meshStandardMaterial color="#d6cbb8" side={DoubleSide} />
      </mesh>
      <Blocks blocks={skylightBars} />
      <Piece at={[7.54, 6.25, -29.68]} size={[5.43, 0.13, 14.94]} color="#d3c6b1" />
      <mesh position={[0, 7.63, -22.7]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3.43, 8.72]} />
        <meshStandardMaterial color="#bbcdd0" side={DoubleSide} transparent opacity={0.64} />
      </mesh>
      <mesh position={[0, 0, STAGE_Z - 3.4]}>
        <extrudeGeometry args={[arch, { depth: 2.22, bevelEnabled: false, curveSegments: 30 }]} />
        <meshStandardMaterial color="#cabca2" />
      </mesh>
      <mesh position={[0, 2.64, STAGE_Z - 1.155]}>
        <shapeGeometry args={[archBorder]} />
        <meshStandardMaterial color="#d8cbb7" side={DoubleSide} />
      </mesh>
      <mesh position={[0, 2.63, STAGE_Z - 3.54]}>
        <shapeGeometry args={[fan]} />
        <meshStandardMaterial color="#b0c0ba" side={DoubleSide} />
      </mesh>
      <Piece at={[0, 2.62, STAGE_Z - 3.49]} size={[3.16, 0.085, 0.08]} color="#796d5b" />
      {[-2, -1, 0, 1, 2].map((i) => (
        <group key={i} position={[0, 2.64, STAGE_Z - 3.48]} rotation-z={(i * Math.PI) / 6}>
          <Piece at={[0, 0.74, 0]} size={[0.036, 1.48, 0.05]} color="#776e5b" />
        </group>
      ))}
      <group position={[3.95, 4.65, STAGE_Z - 1.36]}>
        <mesh>
          <circleGeometry args={[0.38, 24]} />
          <meshStandardMaterial color="#bac6bc" />
        </mesh>
        <mesh>
          <torusGeometry args={[0.38, 0.045, 8, 32]} />
          <meshStandardMaterial color="#968870" />
        </mesh>
      </group>
      {/* Rooms documented in the townhouse. Their positions within it are reconstructed. */}
      <Piece at={[0, 3.55, -6.36]} size={[venue.frontage - 0.32, 0.15, 12.63]} color="#d3c9b8" />
      {[
        ['LIBRARY', -2.56, -5.4],
        ['READING ROOM', 2.75, -6.25],
        ['CHESS ROOM', 2.75, -11.5],
      ].map(([label, x, z]) => (
        <Plaque key={label} text={String(label)} at={[Number(x), 1.75, Number(z)]} width={1.24} />
      ))}
      <Plaque text="Library · Reading room · Chess room" width={1.68} at={[-2.68, 1.93, HALL_FRONT + 0.13]} />
      <Plaque
        text="Gallery and ceiling heights · Reconstructed assumption"
        width={2.45}
        at={[-2.66, 2.4, HALL_FRONT + 0.13]}
      />
    </>
  )
})

export function DeLaRueMaryleboneTheatre({ stage, select }: { stage: LectureStage; select: () => void }) {
  return (
    <group name="Marylebone Institution · Baynes 1835 amphitheatre">
      <TheatreFabric />
      <Gasolier x={-2.23} z={-23.7} lit={LECTURE[stage].gas} />
      <Gasolier x={2.23} z={-23.7} lit={LECTURE[stage].gas} />
      <Worktable fixture={venue.obstacles[TIERS.length]} select={select}>
        <ArcBench stage={stage} />
      </Worktable>
      <Worktable fixture={venue.obstacles[TIERS.length + 1]} select={select}>
        <LectureBattery />
      </Worktable>
      <Piece at={[2.55, 0.12, STAGE_Z]} size={[3.45, 0.022, 0.024]} color="#7b6046" />
      <Pin at={[0, 0.07, STAGE_Z + 0.17]} radius={0.047} height={0.14} color="#856d4d" />
    </group>
  )
}
