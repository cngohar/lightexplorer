import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useLoader, useThree, type ThreeEvent } from '@react-three/fiber'
import { CanvasTexture, Color, EquirectangularReflectionMapping, InstancedMesh, Object3D, RepeatWrapping, Shape, SRGBColorSpace, TextureLoader, Vector2, type Texture } from 'three'
import type { Vec } from '../davy/DavyParts'
import { plasterTexture } from '../tungsten/period-textures'
import { Plaque } from '../davy/DavyPlaque'
import { DOOR_HALF, FRONT_BAYS, FRONT_LEFT, FRONT_RIGHT, OUTER_WALLS, OUTLINE, REAR_WALLS, SCREEN_WALLS, STAIR_BANKS, STREET_EDGE, type Point, type Wall } from './lindsay-layout'

type Block = { at: Vec; size: Vec; color: string; yaw?: number; tilt?: number }
const block = (at: Vec, size: Vec, color: string, yaw = 0, tilt = 0): Block => ({ at, size, color, yaw, tilt })
function span(w: Wall, h: number, y: number, tint: string, depth = w.thickness) {
  const dx = w.b.x - w.a.x, dz = w.b.z - w.a.z
  return block([(w.a.x + w.b.x) / 2, y, (w.a.z + w.b.z) / 2], [Math.hypot(dx, dz), h, depth], tint, -Math.atan2(dz, dx))
}
function Blocks({ parts, map }: { parts: Block[]; map?: Texture }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!, obj = new Object3D(), c = new Color()
    parts.forEach((p, i) => {
      obj.position.set(...p.at)
      obj.rotation.set(0, p.yaw ?? 0, p.tilt ?? 0, 'YXZ')
      obj.scale.set(...p.size)
      obj.updateMatrix()
      mesh.setMatrixAt(i, obj.matrix)
      mesh.setColorAt(i, c.set(p.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [parts])
  return <instancedMesh ref={ref} args={[undefined, undefined, parts.length]} receiveShadow castShadow>
    <boxGeometry /><meshStandardMaterial map={map} roughness={0.91} />
  </instancedMesh>
}

const ASHLAR = ['#b9ac94', '#baaf99', '#c0b39c', '#b5ab98', '#c3b7a1', '#b4a998']
const STONE = '#c7baa3', MOLD = '#d7cab0', REVEAL = '#746d60'
const SILL = 4.17, HEAD = 6.41, CORNICE = 7.15, SPRING = 2.03
const frontWidth = FRONT_RIGHT - FRONT_LEFT

function fabric() {
  const masonry: Block[] = [], joinery: Block[] = [], section: Block[] = []
  // Heights are display section cuts. The surviving lower elevation supplies
  // the doorcase, five bays and classical order; the 1892 roof is excluded.
  const add = (x: number, y: number, z: number, w: number, h: number, d: number, c = STONE) =>
    masonry.push(block([x, y, z], [w, h, d], c))
  const mould = (y: number, h: number, depth: number, color: string) => add(0, y, 0.07, frontWidth + 0.16, h, depth, color)
  for (const wall of OUTER_WALLS) {
    section.push(span(wall, CORNICE, CORNICE / 2, '#d6cebc'))
    section.push(span(wall, 0.18, 0.09, '#948773', wall.thickness + 0.09))
    section.push(span(wall, 0.13, CORNICE, '#b6a790', wall.thickness + 0.08))
  }
  for (const wall of [...SCREEN_WALLS, ...REAR_WALLS]) {
    const cut = SCREEN_WALLS.includes(wall) ? 2.85 : 2.12
    section.push(span(wall, cut, cut / 2, '#d2c7ac'), span(wall, 0.09, cut, '#867964', wall.thickness + 0.055))
    section.push(span(wall, 0.15, 0.075, '#9d9078', wall.thickness + 0.055))
  }
  // Horizontal ashlar courses are interrupted by both the pedestrian opening
  // and the window apertures. Window glazing is separate from the stone.
  for (let row = 0; row < 18; row++) {
    const y0 = row * 0.4, y = y0 + 0.2
    const open: number[][] = []
    if (y0 < 3.2) open.push([-DOOR_HALF - 0.30, DOOR_HALF + 0.30])
    if (y > SILL && y < HEAD) {
      for (const [i, x] of FRONT_BAYS.entries()) {
        const half = i === 2 ? 1.78 : 0.94
        open.push([x - half, x + half])
      }
    }
    let cursor = FRONT_LEFT
    const course = (lo: number, hi: number) => {
      let x = lo, i = 0
      while (x < hi - 0.015) {
        const length = Math.min(hi - x, i === 0 && row % 2 ? 0.57 : 1.08 + ((row * 11 + i * 3) % 5) * 0.042)
        add(x + length / 2, y, 0, Math.max(0.012, length - 0.012), 0.389, 0.48, ASHLAR[(row * 3 + i * 7) % ASHLAR.length])
        x += length; i++
      }
    }
    for (const [lo, hi] of open) { course(cursor, lo); cursor = hi }
    course(cursor, FRONT_RIGHT)
  }
  mould(3.63, 0.22, 0.81, MOLD); mould(3.46, 0.10, 0.66, REVEAL)
  mould(CORNICE, 0.2, 0.88, MOLD); mould(CORNICE - 0.19, 0.12, 0.70, STONE)
  mould(CORNICE + 0.15, 0.09, 0.96, STONE)
  FRONT_BAYS.forEach((x, i) => {
    const wide = i === 2, w = wide ? 3.56 : 1.88, mid = (HEAD + SILL) / 2
    add(x, SILL - 0.075, 0.01, w + 0.38, 0.15, 0.78, MOLD)
    add(x, HEAD + 0.075, 0.025, w + 0.40, 0.15, 0.74, MOLD)
    for (const sign of [-1, 1]) add(x + sign * (w / 2 + 0.05), mid, 0.04, 0.14, HEAD - SILL, 0.60, STONE)
    const divisions = wide ? 3 : 2
    for (let j = 0; j <= divisions; j++) {
      const bx = x + w * (j / divisions - 0.5)
      joinery.push(block([bx, mid, 0.02], [wide && j > 0 && j < 3 ? 0.14 : 0.05, HEAD - SILL, 0.10], wide ? '#d6cbb0' : '#ddd2b8'))
    }
    for (const y of [SILL + 0.02, mid, HEAD - 0.02]) joinery.push(block([x, y, 0.02], [w, 0.055, 0.09], '#d6cbb6'))
  })
  // Paired pilasters beside the central bay and fluted shafts in the order
  // described by the listing. No guessed hotel storeys or shop interiors.
  for (const x of [-10.22, -6.76, -2.60, -2.13, 2.13, 2.60, 7.03, 10.32]) {
    add(x, 3.87, 0.30, 0.49, 0.26, 0.22, STONE)
    add(x, 5.23, 0.255, 0.33, 2.61, 0.18)
    for (const dx of [-0.10,0,0.10]) add(x + dx, 5.25, 0.351, 0.026, 2.48, 0.018, '#a2957e')
    add(x, 6.62, 0.28, 0.53, 0.14, 0.28, MOLD)
  }
  for (const s of [-1, 1]) {
    add(s * (DOOR_HALF + 0.15), SPRING / 2, 0.015, 0.30, SPRING, 0.75, STONE)
    add(s * (DOOR_HALF + 0.15), SPRING, 0.05, 0.39, 0.10, 0.80, MOLD)
  }
  for (const b of STAIR_BANKS) {
    const dx = b.end.x - b.start.x, dz = b.end.z - b.start.z
    const angle = Math.atan2(dx, dz)
    section.push(block([(b.start.x + b.end.x) / 2, 0.015, (b.start.z + b.end.z) / 2], [b.width, 0.029, Math.hypot(dx, dz)], '#857f71', angle))
    for (let i = 0; i <= b.lines; i++) {
      section.push(block([b.start.x + dx * i / b.lines, 0.04, b.start.z + dz * i / b.lines], [b.width, 0.045, 0.035], '#d1c5a9', angle))
    }
  }
  return { masonry, joinery, section }
}
// Street lines and side-property divisions are read from the same 1857–58
// sheet. Adjoining elevations are cropped at the exhibit's section line. The
// three-bay sash ranges across Union Street also appear in HES LB25586–92.
function streetFrontages() {
  const parts: Block[] = []
  function range(lo: number, hi: number, z: number, facing: number, count: number, tint: string) {
    const step = (hi - lo) / count, x = (lo + hi) / 2
    const box = (cx: number, y: number, distance: number, w: number, h: number, depth: number, color: string) =>
      parts.push(block([cx, y, z + facing * distance], [w, h, depth], color))
    box(x, CORNICE / 2, -0.25, hi - lo, CORNICE, 0.5, tint)
    box(x, 0.17, 0.08, hi - lo, 0.34, 0.18, '#948979')
    box(x, 3.48, 0.11, hi - lo, 0.22, 0.25, '#c6bcaa')
    box(x, CORNICE, 0.12, hi - lo, 0.19, 0.30, '#c3b9a8')
    for (let i = 0; i < count; i++) {
      const cx = lo + (i + 0.5) * step, w = step * 0.49
      box(cx, 5.26, 0.028, w, 2.05, 0.06, '#576562')
      box(cx, 4.19, 0.13, w + 0.30, 0.15, 0.28, '#c8bdab')
      box(cx, 6.38, 0.11, w + 0.30, 0.17, 0.25, '#bcb29e')
      box(cx, 5.26, 0.078, w, 0.045, 0.05, '#c5c2af')
      box(cx, 5.26, 0.078, 0.045, 2.03, 0.05, '#c5c2af')
      for (const side of [-1, 1]) box(cx + side * (w / 2 + 0.055), 5.26, 0.07, 0.11, 2.18, 0.14, '#b4a897')
      const door = i === Math.floor(count / 2)
      const opening = door ? 1.10 : step * 0.70
      box(cx, door ? 1.38 : 1.73, 0.035, opening, door ? 2.76 : 2.06, 0.08, door ? '#555650' : '#63716d')
      box(cx, 2.84, 0.10, opening + 0.22, 0.14, 0.22, '#9c907c')
      if (!door) {
        box(cx, 1.70, 0.09, 0.055, 2.02, 0.06, '#a29783')
        box(cx, 0.65, 0.10, opening + 0.20, 0.16, 0.23, '#ab9f89')
      }
    }
  }
  range(FRONT_RIGHT, 34.6, 0, 1, 7, '#a99f90')
  range(-29.2, FRONT_LEFT, 0, 1, 6, '#aa9b86')
  range(-44.5, -29.2, 0, 1, 5, '#ac9f8b')
  for (const [a, b] of [[-43,-29],[-29,-16.7],[-16.7,-5.3],[-5.3,5.9],[5.9,20.25],[20.25,34.2]]) range(a,b,16.75,-1,3,'#b4a895')
  return parts
}
const STREET_FRONTAGES = streetFrontages()
const FABRIC = fabric()

function archStone(a: number, b: number, inner: number, outer: number) {
  const s = new Shape()
  s.absarc(0, 0, outer, a, b, false)
  s.absarc(0, 0, inner, b, a, true)
  s.closePath()
  return s
}
const ARCH = Array.from({ length: 13 }, (_, i) => archStone(i * Math.PI / 13 + 0.006, (i + 1) * Math.PI / 13 - 0.006, DOOR_HALF, DOOR_HALF + (i === 6 ? 0.42 : 0.30)))
const SPANDREL = new Shape()
SPANDREL.moveTo(-1.29, SPRING); SPANDREL.absarc(0, SPRING, 1.29, Math.PI, 0, true)
SPANDREL.lineTo(1.29, 3.21); SPANDREL.lineTo(-1.29, 3.21); SPANDREL.closePath()
const FAN = archStone(0, Math.PI, 1.75, 1.88)
const FLOOR_SHAPE = new Shape(OUTLINE.map(p => new Vector2(p.x, -p.z)))

function floorGrain() {
  const c = document.createElement('canvas')
  c.width = 768; c.height = 384
  const g = c.getContext('2d')!
  g.fillStyle = '#7f735e'; g.fillRect(0, 0, c.width, c.height)
  for (let j = 0; j < 12; j++) {
    const y = j * 32
    g.fillStyle = ['#a9997e', '#af9e83', '#a29277', '#ab9b81', '#b2a187'][j % 5]
    g.fillRect(0, y, 768, 30)
    g.fillStyle = '#897962'
    g.fillRect((j * 253) % 768, y, 2, 30)
    for (let i = 0; i < 10; i++) {
      const x = (j * 121 + 83 * i) % 768
      g.fillStyle = 'rgba(80,61,40,0.12)'
      g.fillRect(x, y + ((i * 13) % 28), 23 + i * 12, 0.9)
    }
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(0.25, 0.5); t.colorSpace = SRGBColorSpace
  return t
}

function windowGlass(night: boolean) {
  return <meshStandardMaterial color={night ? '#635948' : '#729698'} emissive={night ? '#30291e' : '#849c9b'} emissiveIntensity={0.23} roughness={0.29} side={2} transparent opacity={0.47} />
}
const floorClick = (walk: (p: Point) => void) => (e: ThreeEvent<MouseEvent>) => {
  e.stopPropagation()
  if (e.delta <= 5) walk({ x: e.point.x, z: e.point.z })
}
export const ThistleHall = memo(function ThistleHall({ night, low, walk }: { night: boolean; low: boolean; walk: (p: Point) => void }) {
  const [setts, flags, sky] = useLoader(TextureLoader, ['/davy/street/setts.webp', '/davy/street/flags.webp', '/davy/street/sky.webp'])
  const scene = useThree(s => s.scene)
  const floor = useMemo(() => floorGrain(), [])
  const finish = plasterTexture(35)
  const [road, paving] = useMemo(() => [setts, flags].map((src, i) => {
    const t = src.clone(); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(i ? 14 : 18, i ? 1.4 : 4.5)
    t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true
    return t
  }), [flags, setts])
  useEffect(() => () => { floor.dispose(); road.dispose(); paving.dispose() }, [floor, road, paving])
  useLayoutEffect(() => {
    const before = scene.background, intensity = scene.backgroundIntensity
    sky.mapping = EquirectangularReflectionMapping; sky.colorSpace = SRGBColorSpace
    scene.background = sky; scene.backgroundIntensity = night ? 0.10 : 0.68
    return () => { scene.background = before; scene.backgroundIntensity = intensity }
  }, [scene, sky, night])
  return <group name="Thistle Hall · OS survey">
    <hemisphereLight args={[night ? '#a3acbf' : '#f7ede0', night ? '#625342' : '#a99a83', night ? 0.67 : 1.43]} />
    <directionalLight position={[-9, 17, 14]} color={night ? '#c2ccdf' : '#fff0d5'} intensity={night ? 0.42 : 2.15} castShadow={!low}
      shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-normalBias={0.035} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <group onClick={floorClick(walk)}>
      <mesh name="Union Street carriageway" position={[0, -0.075, 8.5]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[90, 13]} /><meshStandardMaterial map={road} color="#aaa697" roughness={0.91} /></mesh>
      <mesh name="Union Street footway" position={[0, -0.014, STREET_EDGE / 2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[90, STREET_EDGE + 0.08]} /><meshStandardMaterial map={paving} color="#bab4a5" /></mesh>
      <mesh position={[0, -0.014, 15.75]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[90, 3.6]} /><meshStandardMaterial map={paving} color="#bab4a5" /></mesh>
      <mesh name="Walkable surveyed hall floor" rotation-x={-Math.PI / 2} receiveShadow>
        <shapeGeometry args={[FLOOR_SHAPE]} /><meshStandardMaterial map={floor} /></mesh>
    </group>
    <group onClick={e => e.stopPropagation()}>
      <Blocks parts={STREET_FRONTAGES} map={finish} /><Blocks parts={FABRIC.section} map={finish} /><Blocks parts={FABRIC.masonry} map={finish} /><Blocks parts={FABRIC.joinery} />
      {ARCH.map((s, i) => <mesh key={i} position={[0, SPRING, -0.353]} castShadow><extrudeGeometry args={[s, { depth: 0.72, bevelEnabled: false }]} /><meshStandardMaterial color={i === 6 ? MOLD : ASHLAR[i % ASHLAR.length]} /></mesh>)}
      <mesh position-z={-0.235}><extrudeGeometry args={[SPANDREL, { depth: 0.47, bevelEnabled: false }]} /><meshStandardMaterial color={STONE} /></mesh>
      {FRONT_BAYS.map((x, i) => <mesh key={x} position={[x, (SILL + HEAD) / 2, -0.013]}><planeGeometry args={[i === 2 ? 3.56 : 1.88, HEAD - SILL]} />{windowGlass(night)}</mesh>)}
      <mesh position={[0, HEAD - 0.02, 0.25]} scale={[1, 0.32, 1]}>
        <extrudeGeometry args={[FAN, { depth: 0.18, bevelEnabled: false }]} /><meshStandardMaterial color={MOLD} /></mesh>
      <Plaque text="THISTLE HALL" width={3.36} at={[0, 3.88, 0.44]} />
      <Plaque text="UNION STREET" width={1.49} at={[-9.30, 2.48, 0.249]} />
    </group>
  </group>
})
