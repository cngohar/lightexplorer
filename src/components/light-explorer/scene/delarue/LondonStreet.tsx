import { memo, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  BufferGeometry,
  Float32BufferAttribute,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Color,
  DoubleSide,
  InstancedMesh,
  Object3D,
  Shape,
  Vector2,
  type Texture,
} from 'three'
import { useLoader, type ThreeEvent } from '@react-three/fiber'
import { brassTexture, plasterTexture, woodTexture } from '../tungsten/period-textures'
import { Plaque } from '../davy/DavyPlaque'
import { Piece } from '../davy/DavyParts'
import type { Point, Vec, Venue, Wall } from './delarue-layout'

export type Block = { at: Vec; size: Vec; color: string; yaw?: number; tilt?: number }
export const block = (at: Vec, size: Vec, color: string, yaw = 0, tilt = 0): Block => ({ at, size, color, yaw, tilt })
export function Blocks({ blocks, map }: { blocks: Block[]; map?: Texture }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!,
      obj = new Object3D(),
      color = new Color()
    blocks.forEach((b, index) => {
      obj.position.set(...b.at)
      obj.rotation.set(b.tilt ?? 0, b.yaw ?? 0, 0, 'YXZ')
      obj.scale.set(...b.size)
      obj.updateMatrix()
      mesh.setMatrixAt(index, obj.matrix)
      mesh.setColorAt(index, color.set(b.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [blocks])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, blocks.length]} receiveShadow>
      <boxGeometry />
      <meshStandardMaterial map={map} roughness={0.85} />
    </instancedMesh>
  )
}
function span(w: Wall, y: number, h: number, thickness: number, color: string) {
  const dx = w.b.x - w.a.x,
    dz = w.b.z - w.a.z
  return block(
    [(w.a.x + w.b.x) / 2, y, (w.a.z + w.b.z) / 2],
    [Math.hypot(dx, dz), h, thickness],
    color,
    -Math.atan2(dz, dx),
  )
}

export function Floor({
  outline,
  height,
  color,
  ceiling = false,
  onWalk,
}: {
  outline: Point[]
  height: number
  color: string
  ceiling?: boolean
  onWalk?: (p: Point) => void
}) {
  const shape = useMemo(() => {
    const path = new Shape(outline.map((p) => new Vector2(p.x, -p.z)))
    path.closePath()
    return path
  }, [outline])
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position-y={height}
      receiveShadow
      onClick={
        onWalk
          ? (e) => {
              if (e.delta <= 5) {
                e.stopPropagation()
                onWalk(e.point)
              }
            }
          : undefined
      }
    >
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial
        color={color}
        side={DoubleSide}
        map={ceiling ? plasterTexture() : woodTexture('#c1a285', '#987b5b')}
        roughness={0.89}
      />
    </mesh>
  )
}

function streetFabric(v: Venue) {
  const stone: Block[] = [],
    joinery: Block[] = [],
    brickFaces: Block[] = []
  const mary = v.id === 'marylebone-1836',
    half = v.frontage / 2
  for (const w of v.walls.slice(2)) {
    stone.push(span(w, w.height / 2, w.height, 0.22, w.internal ? '#cfc7af' : mary ? '#c5baa8' : '#c7b79d'))
    joinery.push(
      span(w, 0.59, 1.17, 0.256, mary ? '#786e5b' : '#6e7468'),
      span(w, 1.19, 0.065, 0.28, '#a39277'),
      span(w, 0.095, 0.19, 0.29, '#524d41'),
    )
  }
  function sash(x: number, y: number, z: number, w: number, h: number, face = 1) {
    const f = face
    joinery.push(
      block([x, y, z], [w, h, 0.08], '#374d4f'),
      block([x, y, z + f * 0.052], [w - 0.11, h - 0.13, 0.025], '#91a7a7'),
    )
    for (const sign of [-1, 1])
      joinery.push(
        block([x + (sign * w) / 2, y, z + f * 0.095], [0.088, h + 0.09, 0.13], '#d6c7a8'),
        block([x, y + (sign * h) / 2, z + f * 0.075], [w + 0.13, 0.09, 0.18], '#dac9a7'),
      )
    for (const k of [-1, 0, 1])
      joinery.push(
        block([x + (k * w) / 4, y, z + f * 0.08], [0.035, h, 0.055], '#e0d4bd'),
        block([x, y + (k * h) / 4, z + f * 0.08], [w, k === 0 ? 0.065 : 0.034, 0.06], '#d5c7ad'),
      )
    stone.push(block([x, y - h / 2 - 0.095, z + f * 0.08], [w + 0.32, 0.12, 0.36], '#b3a58d'))
  }
  const facade = mary ? '#ad967e' : '#9c8265',
    cornice = mary ? 7.6 : 6.8
  // Wall bands end at the real apertures in the reconstructed street elevation.
  const bays = mary ? [-3.0, 3.0] : [-1.47]
  const upper = mary ? [-3, 0, 3] : [-1.58, 1.52]
  const openings = [
    { x: v.door, width: v.doorWidth, low: 0, high: 2.5 },
    ...bays.map((x) => ({ x, width: 1.5, low: 0.9, high: 2.45 })),
    ...upper.map((x) => ({ x, width: 1.24, low: 4.08, high: 5.9 })),
  ]
  const levels = [...new Set([0, cornice, ...openings.flatMap((o) => [o.low, o.high])])].sort((a, b) => a - b)
  levels.slice(1).forEach((hi, i) => {
    const lo = levels[i],
      mid = (hi + lo) / 2
    const segment = (a: number, b: number) => {
      if (b <= a) return
      const piece = block([(a + b) / 2, mid, 0], [b - a, hi - lo, 0.32], facade)
      stone.push(piece)
      brickFaces.push(piece)
    }
    let x = -half
    for (const o of openings.filter((o) => mid > o.low && mid < o.high).sort((a, b) => a.x - b.x)) {
      segment(x, o.x - o.width / 2)
      x = o.x + o.width / 2
    }
    segment(x, half)
  })
  for (const o of openings.slice(1)) sash(o.x, (o.low + o.high) / 2, 0.055, o.width, o.high - o.low)
  for (const side of [-1, 1])
    joinery.push(block([v.door + side * (v.doorWidth / 2 + 0.1), 1.27, 0.17], [0.17, 2.54, 0.26], '#363f39'))
  joinery.push(block([v.door, 2.56, 0.18], [v.doorWidth + 0.54, 0.16, 0.4], '#c0ad8d'))
  for (const [level, h, d] of [
    [0.18, 0.36, 0.32],
    [3.31, 0.18, 0.48],
    [cornice - 0.23, 0.13, 0.49],
    [cornice, 0.2, 0.64],
  ]) {
    if (level > 0.5) stone.push(block([0, level, 0], [v.frontage + 0.12, h, d], '#cdbb9e'))
  }
  for (const f of [-1, 1]) {
    // Blue Anchor Alley interrupts the terrace immediately south of the numbered house.
    const alley = !mary && f < 0 ? 2.5 : 0
    for (let i = 0; i < 4; i++) {
      const w = 5.5,
        x = f * (half + alley + w * (i + 0.5)),
        h = 6.8 + ((i + 1) % 3) * 0.46
      stone.push(
        block([x, h / 2, -3.2], [w - 0.03, h, 6.5], ['#ad9476', '#938373', '#ac967d'][i % 3]),
        block([x, h + 0.06, -0.28], [w + 0.09, 0.21, 0.88], '#c8b89c'),
        block([x + 1.6, h + 0.57, -2.9], [0.56, 1.18, 0.62], '#8b7360'),
      )
      brickFaces.push(block([x, h / 2, -3.2], [w - 0.03, h, 6.5], '#cabda5'))
      for (const wy of [1.65, 4.7]) for (const off of [-1.2, 1.2]) sash(x + off, wy, 0.11, 0.91, 1.62)
    }
  }
  // Pavement line on the OS is later than the reconstructed Bunhill street width.
  for (const z of [0.71, v.streetWidth - 0.71]) {
    for (let i = -15; i <= 15; i++)
      stone.push(block([i * 1.32, 0.018, z], [1.3, 0.095, 1.42], i % 3 ? '#beb5a4' : '#b0a997'))
  }
  stone.push(block([0, 0.038, 0], [v.doorWidth, 0.1, 0.55], '#b6a88f'))
  if (mary) {
    const z = v.streetWidth + 0.22
    stone.push(block([0, 3.75, z + 2], [48, 7.5, 4], '#a68e76'))
    for (let i = -8; i <= 8; i++) for (const y of [1.65, 4.85]) sash(i * 2.65, y, z - 0.08, 1.13, 1.8, -1)
  } else
    stone.push(
      block([0, 1.28, v.streetWidth + 0.2], [48, 2.56, 0.4], '#978971'),
      block([0, 2.59, v.streetWidth + 0.2], [48, 0.15, 0.52], '#b1a28c'),
    )
  return { stone, joinery, brickFaces }
}

// The CC0 brickwork and setts already shipped with the Royal Institution chapter
// are material samples. Positions and window apertures come from this venue alone.
const STREET_MAPS = ['brick', 'setts'].map((name) => '/davy/street/' + name + '.webp')
function StreetSurfaces({
  parts,
  width,
  walk,
}: {
  parts: Block[]
  width: number
  walk: (e: ThreeEvent<MouseEvent>) => void
}) {
  const maps = useLoader(TextureLoader, STREET_MAPS)
  const textures = useMemo(
    () =>
      maps.map((map) => {
        const copy = map.clone()
        copy.wrapS = copy.wrapT = RepeatWrapping
        copy.colorSpace = SRGBColorSpace
        copy.needsUpdate = true
        return copy
      }),
    [maps],
  )
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])
  const brick = useMemo(() => {
    const xyz: number[] = [],
      uv: number[] = []
    for (const {
      at: [x, y, z],
      size: [w, h, d],
    } of parts) {
      const l = x - w / 2,
        r = x + w / 2,
        b = y - h / 2,
        t = y + h / 2,
        f = z + d / 2 + 0.005
      for (const [xx, yy] of [
        [l, b],
        [r, b],
        [r, t],
        [l, b],
        [r, t],
        [l, t],
      ]) {
        xyz.push(xx, yy, f)
        uv.push(xx / 2.35, yy / 1.45)
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geometry.computeVertexNormals()
    return geometry
  }, [parts])
  useEffect(() => () => brick.dispose(), [brick])
  useEffect(() => {
    textures[1].repeat.set(24, width / 2.15)
  }, [textures, width])
  return (
    <>
      <mesh geometry={brick}>
        <meshStandardMaterial map={textures[0]} color="#e1d0b9" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.013, width / 2]} rotation-x={-Math.PI / 2} onClick={walk} receiveShadow>
        <planeGeometry args={[64, width + 0.25]} />
        <meshStandardMaterial map={textures[1]} roughness={0.9} />
      </mesh>
    </>
  )
}

export const LondonStreet = memo(function LondonStreet({
  venue,
  walk,
  enter,
}: {
  venue: Venue
  walk: (p: Point) => void
  enter: () => void
}) {
  const parts = useMemo(() => streetFabric(venue), [venue])
  const onGround = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta < 6) {
      e.stopPropagation()
      walk(e.point)
    }
  }
  return (
    <group>
      <StreetSurfaces parts={parts.brickFaces} width={venue.streetWidth} walk={onGround} />
      <group onClick={onGround}>
        <Blocks blocks={parts.stone} map={plasterTexture(23)} />
      </group>
      <Blocks blocks={parts.joinery} />
      <Floor outline={venue.outline} height={0.024} color="#ccb9a0" onWalk={walk} />
      <group
        onClick={(e) => {
          if (e.delta < 5) {
            e.stopPropagation()
            enter()
          }
        }}
      >
        <Piece at={[0, 2.99, 0.2]} size={[venue.frontage - 0.36, 0.55, 0.13]} color="#263d39" />
        <Plaque
          text={venue.id === 'bunhill-row' ? '110  ·  THOMAS DE LA RUE & CO.' : '17  ·  MARYLEBONE INSTITUTION'}
          width={venue.frontage - 0.7}
          at={[0, 3, 0.273]}
        />
      </group>
    </group>
  )
})

export function Worktable({
  fixture,
  children,
  select,
}: {
  fixture: { x: number; z: number; width: number; depth: number }
  children: ReactNode
  select: () => void
}) {
  const { x, z, width, depth } = fixture
  const wood = woodTexture('#aa825d', '#805f42')
  return (
    <group
      position={[x, 0, z]}
      onClick={(event) => {
        if (event.delta <= 5) {
          event.stopPropagation()
          select()
        }
      }}
    >
      <mesh position-y={0.82}>
        <boxGeometry args={[width, 0.075, depth]} />
        <meshStandardMaterial map={wood} />
      </mesh>
      <Piece at={[0, 0.72, 0]} size={[width - 0.1, 0.14, depth - 0.12]} color="#65523e" />
      {[-1, 1].flatMap((i) =>
        [-1, 1].map((j) => (
          <mesh key={i + ',' + j} position={[i * (width / 2 - 0.095), 0.39, j * (depth / 2 - 0.09)]}>
            <boxGeometry args={[0.085, 0.78, 0.085]} />
            <meshStandardMaterial map={wood} />
          </mesh>
        )),
      )}
      <group position-y={0.86}>{children}</group>
    </group>
  )
}

export function Brass({ at, radius, height }: { at: Vec; radius: number; height: number }) {
  return (
    <mesh position={at}>
      <cylinderGeometry args={[radius, radius, height, 16]} />
      <meshStandardMaterial map={brassTexture()} metalness={0.48} roughness={0.34} />
    </mesh>
  )
}
