import {
  BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute,
  Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, PlaneGeometry, Quaternion, Shape, ShapeGeometry,
  TorusGeometry, Vector2, Vector3, type Material,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GALLERY_Y, R, RISE, STAIR, STAIRCASES, STREET_COACH, STREET_DOORS, STREET_FRONT, STREET_LAMPS, STREET_PLAN, THEATRE, streetHeight } from './davy-layout'

export type StreetFinish = 'brick' | 'flags' | 'setts' | 'paint' | 'iron' | 'sash' | 'light' | 'fanlight'
export type StreetMaterials = Record<StreetFinish, Material>
const PI = Math.PI
const limestone = '#a09a8b', sill = '#a8a399', iron = '#29302e', slate = '#4e5559'
const brickTints = ['#c1b9ab', '#c6af96', '#afa797', '#c4a38f', '#b2aa9d']
const doors = ['#22382e', '#343c40', '#3f3230', '#213b34']
const glass = '#ffdfa0'
const up = new Vector3(0, 1, 0)

function archBand() {
  const s = new Shape()
  s.absarc(0, 0, 1.23, 0, PI, false)
  s.absarc(0, 0, 1, PI, 0, true)
  s.closePath()
  return new ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 14 })
}
function fanPane() {
  const s = new Shape()
  s.absarc(0, 0, 1, 0, PI, false)
  s.closePath()
  return new ShapeGeometry(s, 16)
}
function turnedPost() {
  // One lathed casting per lamp, including the plinth, collars and tapered stem.
  const section = [[0.22, 0], [0.22, 0.09], [0.17, 0.13], [0.15, 0.21], [0.13, 0.8], [0.17, 0.84],
  [0.16, 0.91], [0.11, 0.98], [0.076, 1.04], [0.058, 2.84], [0.092, 2.87], [0.092, 2.94], [0.06, 2.99], [0.06, 3.15], [0.14, 3.24]]
  return new LatheGeometry(section.map(([r, h]) => new Vector2(r, h)), 12)
}

export function buildAlbemarleStreet(materials: StreetMaterials) {
  const group = new Group()
  group.name = 'Albemarle Street'
  const cube = new BoxGeometry(), cylinder = new CylinderGeometry(1, 1, 1, 12)
  const spike = new ConeGeometry(1, 1, 4), band = archBand(), fan = fanPane(), casting = turnedPost()
  const lantern = new CylinderGeometry(0.23, 0.145, 0.39, 4, 1, false, PI / 4)
  const cap = new ConeGeometry(1, 1, 4, 1, false, PI / 4)
  const triangle = new Shape()
  triangle.moveTo(-0.5, 0); triangle.lineTo(0, 1); triangle.lineTo(0.5, 0); triangle.closePath()
  const gable = new ExtrudeGeometry(triangle, { depth: 0.08, bevelEnabled: false }).rotateY(PI / 2)
  const windowPanes = Array.from({ length: 4 }, (_, i) => {
    const plane = new PlaneGeometry(1, 1).rotateY(PI)
    const uv = plane.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setXY(j, (i + 0.016 + uv.getX(j) * 0.968) / 4, 0.018 + uv.getY(j) * 0.964)
    return plane
  })

  // Small repeat pieces share geometry. Only masonry and paving need metre-scale UVs.
  const instances = new Map<BufferGeometry, Map<StreetFinish, { transforms: Matrix4[]; colors: Color[] }>>()
  const masonry = new Map<StreetFinish, BufferGeometry[]>()
  const frame = new Matrix4(), origin = new Vector3(), scale = new Vector3(), upright = new Quaternion()
  const setFrame = (x: number, z: number, yaw = 0) => frame.makeRotationY(yaw).setPosition(x, -RISE, z)
  const piece = (shape: BufferGeometry, finish: StreetFinish, tint: string, x: number, y: number, z: number,
    w = 1, h = 1, d = 1, rotation = upright) => {
    const transform = new Matrix4().compose(origin.set(x, y, z), rotation, scale.set(w, h, d)).premultiply(frame)
    if (finish === 'brick' || finish === 'setts' || finish === 'flags') {
      const g = shape.clone().applyMatrix4(transform)
      const p = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv')
      const color = new Color(tint), colors = new Float32Array(p.count * 3)
      const period = finish === 'brick' ? [1.5, 1.12] : finish === 'setts' ? [1.55, 1.16] : [3.8, 3.3]
      for (let i = 0; i < p.count; i++) {
        const flat = Math.abs(n.getY(i)) > 0.6
        const u = flat || Math.abs(n.getZ(i)) > 0.6 ? p.getX(i) : p.getZ(i)
        uv.setXY(i, u / period[0], (flat ? p.getZ(i) : p.getY(i)) / period[1])
        color.toArray(colors, i * 3)
      }
      g.setAttribute('color', new Float32BufferAttribute(colors, 3))
      if (!masonry.has(finish)) masonry.set(finish, [])
      masonry.get(finish)!.push(g)
    } else {
      if (!instances.has(shape)) instances.set(shape, new Map())
      const finishes = instances.get(shape)!
      if (!finishes.has(finish)) finishes.set(finish, { transforms: [], colors: [] })
      const batch = finishes.get(finish)!
      batch.transforms.push(transform)
      batch.colors.push(new Color(tint))
    }
  }
  const box = (c: string, x: number, y: number, z: number, w: number, h: number, d: number, finish: StreetFinish = 'paint') =>
    piece(cube, finish, c, x, y, z, w, h, d)
  const post = (c: string, x: number, y: number, z: number, r: number, h: number, finish: StreetFinish = 'iron') =>
    piece(cylinder, finish, c, x, y, z, r, h, r)
  const stick = (c: string, a: number[], b: number[], w: number, d: number, finish: StreetFinish = 'iron') => {
    const direction = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const length = direction.length()
    piece(cube, finish, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, length, d,
      new Quaternion().setFromUnitVectors(up, direction.normalize()))
  }
  const sash = (x: number, y: number, w: number, h: number, variant: number) => {
    box('#514d43', x, y, -0.035, w + 0.17, h + 0.18, 0.09)
    box('#9d9689', x, y, -0.089, w + 0.08, h + 0.11, 0.08)
    piece(windowPanes[variant % 4], 'sash', '#ffffff', x, y, -0.135, w, h, 1)
    box('#ac9f86', x, y, -0.149, w + 0.025, 0.038, 0.031)
    box(sill, x, y - h / 2 - 0.09, -0.11, w + 0.34, 0.13, 0.32)
    box('#645a4e', x, y - h / 2 - 0.177, -0.054, w + 0.21, 0.043, 0.15)
    box('#877361', x, y + h / 2 + 0.155, -0.033, w + 0.29, 0.17, 0.11)
  }
  const fanlight = (x: number, y: number, radius: number, lit: boolean) => {
    piece(band, 'paint', limestone, x, y, -0.205, radius, radius, 0.24)
    for (let i = 1; i < 13; i++) {
      const a = i * PI / 13, dx = Math.cos(a) * radius, dy = Math.sin(a) * radius
      stick('#777364', [x + dx, y + dy, -0.207], [x + dx * 1.23, y + dy * 1.23, -0.207], 0.013, 0.009, 'paint')
    }
    piece(fan, 'fanlight', lit ? '#ffe2a4' : '#887e68', x, y, -0.11, radius, radius, 1)
    for (let i = 1; i < 6; i++) {
      const a = i * PI / 6, dx = Math.cos(a) * radius, dy = Math.sin(a) * radius
      stick('#635e4d', [x + dx * 0.2, y + dy * 0.2, -0.15], [x + dx, y + dy, -0.15], 0.027, 0.035)
    }
    piece(band, 'paint', '#746d5b', x, y, -0.16, radius * 0.21, radius * 0.21, 0.04)
    box(sill, x, y - 0.035, -0.135, radius * 2 + 0.22, 0.105, 0.24)
  }
  const lanternHead = (x: number, y: number, z: number, size = 1) => {
    piece(lantern, 'light', glass, x, y, z, size, size, size)
    for (const dx of [-1, 1]) for (const dz of [-1, 1])
      stick(iron, [x + dx * 0.103 * size, y - 0.20 * size, z + dz * 0.103 * size], [x + dx * 0.165 * size, y + 0.20 * size, z + dz * 0.165 * size], 0.027 * size, 0.027 * size)
    box(iron, x, y - 0.2 * size, z, 0.245 * size, 0.05 * size, 0.245 * size, 'iron')
    box(iron, x, y + 0.2 * size, z, 0.37 * size, 0.055 * size, 0.37 * size, 'iron')
    piece(cap, 'iron', iron, x, y + 0.29 * size, z, 0.31 * size, 0.17 * size, 0.31 * size)
    post(iron, x, y + 0.414 * size, z, 0.034 * size, 0.095 * size)
  }
  const doorway = (x: number, w: number, index: number, working: boolean) => {
    const step = working ? 0 : 0.33, head = step + (working ? 2.34 : 2.12)
    for (const side of [-1, 1]) {
      box(limestone, x + side * (w / 2 + 0.085), head / 2, -0.09, 0.17, head, 0.25)
      box(sill, x + side * (w / 2 + 0.085), head - 0.12, -0.11, 0.25, 0.11, 0.30)
    }
    fanlight(x, head, w / 2, working || index % 3 !== 0)
    if (working) {
      const lx = x - w / 2 - 0.39
      box(iron, lx, 2.13, -0.27, 0.057, 0.055, 0.57, 'iron')
      lanternHead(lx, 2.37, -0.49, 0.9)
    } else {
      const c = doors[index % doors.length]
      box(c, x, step + 1.06, -0.054, w, 2.12, 0.12)
      for (const side of [-1, 1]) for (const py of [0.49, 1.41]) {
        box('#192c27', x + side * w * 0.232, step + py, -0.129, w * 0.39, py < 1 ? 0.65 : 0.97, 0.038)
        box(c, x + side * w * 0.232, step + py, -0.154, w * 0.325, py < 1 ? 0.56 : 0.86, 0.031)
      }
      box('#ae9165', x, step + 1.04, -0.16, 0.21, 0.06, 0.06, 'iron')
      for (let i = 0; i < 3; i++) box(limestone, x, (3 - i) * 0.055, -0.21 - i * 0.28, w + 0.24, (3 - i) * 0.11, 0.38)
    }
    box('#aea797', x, -0.065, -STREET_PLAN.area / 2, w + 0.28, 0.13, STREET_PLAN.area + 0.12, 'flags')
  }
  const railings = (a: number, b: number) => {
    const z = -STREET_PLAN.area, length = b - a
    if (length < 0.35) return
    box(limestone, (a + b) / 2, 0.04, z, length, 0.12, 0.19)
    for (const y of [0.26, 0.88]) box(iron, (a + b) / 2, y, z, length, 0.041, 0.047, 'iron')
    const n = Math.ceil(length / 0.20)
    for (let i = 0; i <= n; i++) {
      const x = a + i / n * length, pier = i === 0 || i === n || i % 12 === 0
      const h = pier ? 1.13 : 1.01, w = pier ? 0.052 : 0.027
      box(iron, x, h / 2, z, w, h, w, 'iron')
      piece(spike, 'iron', iron, x, h + 0.043, z, w * 1.03, pier ? 0.13 : 0.095, w * 1.03)
    }
    for (const x of [a, b]) box(iron, x, 0.88, z / 2, 0.045, 0.045, -z, 'iron')
  }
  const roof = (w: number, depth: number, h: number, tint: string) => {
    const ridge = 1.6, half = depth / 2, length = Math.hypot(half, ridge)
    for (const sign of [1, -1]) {
      const angle = -sign * Math.atan2(ridge, half)
      const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), angle)
      piece(cube, 'paint', slate, 0, h + ridge / 2, sign === 1 ? half / 2 : 1.5 * half, w + 0.06, 0.15, length, q)
      piece(gable, 'paint', '#645d54', sign * (w / 2 - 0.08), h, half, 1, ridge, depth)
    }
    box(tint, 0, h + 0.12, 0.04, w, 0.40, 0.22, 'brick')
    box('#827d72', 0, h + 0.32, -0.012, w + 0.15, 0.11, 0.36)
    const stacks = Math.ceil(w / 9)
    for (let i = 0; i < stacks; i++) {
      const x = -w / 2 + 0.43 + i * w / stacks, z = half + 0.45
      box(tint, x, h + 1.9, z, 0.58, 1.96, 1.32, 'brick')
      box('#827568', x, h + 2.86, z, 0.71, 0.14, 1.44)
      for (let j = -1; j <= 1; j++) {
        post('#946c54', x, h + 3.14, z + j * 0.4, 0.113, 0.45, 'paint')
        post('#895d47', x, h + 3.38, z + j * 0.4, 0.143, 0.09, 'paint')
      }
    }
  }
  const house = (w: number, index: number, depth: number, institution = false) => {
    const tint = brickTints[index % brickTints.length]
    const h = institution ? 10.8 : [10.15, 10.65, 10.45, 11.35, 10.3][index % 5]
    const bays = institution ? 11 : 3
    const bayX = (i: number) => -w / 2 + (i + 0.5) * w / bays
    const openings = institution ? Object.values(STREET_DOORS).map(d => ({ x: d.x - (15.65 - 13.4) / 2, width: d.width }))
      : [{ x: bayX(index % 2 === 0 ? 0 : 2), width: 1.17 }]
    // The front block has a real hollow ground floor for the two working entrances.
    if (institution) {
      let start = -w / 2
      for (const { x, width } of openings) {
        const stop = x - width / 2
        box(tint, (start + stop) / 2, RISE / 2, 0.14, stop - start, RISE, 0.28, 'brick')
        box(tint, x, (RISE + 2.34) / 2, 0.14, width, RISE - 2.34, 0.28, 'brick')
        start = x + width / 2
      }
      box(tint, (start + w / 2) / 2, RISE / 2, 0.14, w / 2 - start, RISE, 0.28, 'brick')
      // Infill above the inhabited rooms and carry the side and rear elevations to the roof.
      box(tint, 0, (h + RISE) / 2, depth / 2, w, h - RISE, depth, 'brick')
    } else {
      box(tint, 0, (h - 1.3) / 2, depth / 2, w - 0.008, h + 1.3, depth, 'brick')
    }
    box('#625e55', 0, -0.67, 0.09, w, 1.3, 0.20, 'brick')
    box('#a39986', 0, -0.98, -STREET_PLAN.area / 2, w, 0.14, STREET_PLAN.area, 'flags')
    const course = institution ? 3.99 : 3.72
    box(limestone, 0, course, -0.054, w, 0.145, 0.25)
    box('#787365', 0, course - 0.098, -0.045, w, 0.055, 0.185)
    box('#9c9586', 0, h - 0.24, -0.05, w, 0.11, 0.235)
    let a = -w / 2 + 0.04
    for (const [j, { x, width }] of openings.entries()) {
      railings(a, x - width / 2 - 0.15)
      doorway(x, width, index + j, institution)
      a = x + width / 2 + 0.15
    }
    railings(a, w / 2 - 0.04)
    for (let i = 0; i < bays; i++) {
      const x = bayX(i), v = (index * 7 + i * 3) % 11
      if (openings.every(d => Math.abs(d.x - x) > d.width / 2 + 0.78)) {
        sash(x, 1.86, 1.04, 1.92, v)
        box('#393e3d', x, -0.48, -0.037, 0.93, 0.56, 0.08)
        for (let j = -2; j <= 2; j++) box(iron, x + j * 0.16, -0.48, -0.096, 0.023, 0.55, 0.028, 'iron')
      }
      sash(x, course + 1.36, 1.10, 2.13, (v + 2) % 5)
      sash(x, h - 1.56, 1.00, 1.55, (v + 1) % 6)
    }
    const drain = w / 2 - 0.13
    post('#414440', drain, h / 2, -0.13, 0.053, h)
    for (const y of [1.0, 4.6, 8.5]) box(iron, drain, y, -0.11, 0.14, 0.075, 0.17, 'iron')
    roof(w, depth, h, tint)
  }

  const { blockEnd, curb, opposite } = STREET_PLAN
  const west = -13.4, east = 15.65
  const frontBlockDepth = STAIR.landing - STREET_FRONT
  setFrame((west + east) / 2, STREET_FRONT)
  house(east - west, 0, frontBlockDepth, true)
  const terrace = (start: number, end: number, z: number, yaw: number, seed: number) => {
    const count = Math.round((end - start) / 8.1), width = (end - start) / count
    for (let i = 0; i < count; i++) {
      setFrame(start + (i + 0.5) * width, z, yaw)
      house(width, i + seed, z === STREET_FRONT ? frontBlockDepth : 8.3)
    }
  }
  terrace(-blockEnd, west, STREET_FRONT, 0, 5)
  terrace(east, blockEnd, STREET_FRONT, 0, 3)
  terrace(-blockEnd, blockEnd, opposite, PI, 4)
  // Beyond the two junctions the cross streets provide a built horizon in both directions.
  for (const sign of [-1, 1]) for (let i = -2; i <= 2; i++) {
    setFrame(sign * (blockEnd + 9), (STREET_FRONT + opposite) / 2 + i * 8.2, sign * PI / 2)
    house(8.2, i + 4, 8.3)
  }

  setFrame(0, 0)
  const roadLength = 2 * (blockEnd + 10)
  box('#777779', 0, -1.43, (STREET_FRONT + opposite) / 2, roadLength, 0.24, 86, 'flags')
  for (const [z, sign] of [[STREET_FRONT, -1], [opposite, 1]]) {
    const pavement = curb - STREET_PLAN.area
    box('#b6b3aa', 0, -0.105, z + sign * (curb - pavement / 2), 2 * blockEnd, 0.21, pavement, 'flags')
    for (let i = -blockEnd; i < blockEnd; i += 1.2)
      box('#98978d', i + 0.59, -0.105, z + sign * (curb - 0.08), 1.187, 0.22, 0.23, 'flags')
  }
  const road0 = opposite + curb, road1 = STREET_FRONT - curb
  const sections = [road0, road0 + 0.38, road0 + 0.77, road0 + 1.15, road1 - 1.15, road1 - 0.77, road1 - 0.38, road1]
  const road = new BufferGeometry(), vertices: number[] = [], indices: number[] = []
  for (const [i, z] of sections.entries()) {
    const y = streetHeight(z) + RISE
    vertices.push(-roadLength / 2, y, z, roadLength / 2, y, z)
    if (i) indices.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1)
  }
  road.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  road.setAttribute('uv', new Float32BufferAttribute(new Float32Array(sections.length * 4), 2))
  road.setIndex(indices)
  road.computeVertexNormals()
  piece(road, 'setts', '#9ba1a5', 0, 0, 0)
  road.dispose()
  for (const { x, z } of STREET_LAMPS) {
    piece(casting, 'iron', iron, x, 0, z)
    lanternHead(x, 3.51, z, 1.42)
  }

  // A waiting town coach, with the iron tyres and timber spokes visible from either pavement.
  setFrame(STREET_COACH.x, STREET_COACH.z)
  const wheel = new TorusGeometry(1, 0.055, 6, 24)
  const cab = new Shape()
  cab.moveTo(-1.40, 1.12); cab.quadraticCurveTo(-1.31, 0.77, -0.83, 0.77)
  cab.lineTo(-0.06, 0.77); cab.quadraticCurveTo(0.29, 0.81, 0.35, 1.23)
  cab.lineTo(0.19, 2.06); cab.quadraticCurveTo(-0.47, 2.23, -1.29, 2.08); cab.closePath()
  piece(new ExtrudeGeometry(cab, { depth: 1.23, bevelEnabled: false }), 'paint', '#324139', 0, 0, -0.615)
  box('#2e2d29', -0.55, 2.12, 0, 1.77, 0.12, 1.34)
  box('#3d322a', -0.01, 0.70, 0, 2.80, 0.12, 0.88)
  box('#4b3830', 0.72, 1.20, 0, 0.57, 0.17, 1.13)
  box('#39332f', 0.41, 1.36, 0, 0.11, 0.33, 1.13)
  for (const sign of [-1, 1]) {
    const z = sign * 0.626
    for (const x of [-1.03, -0.46, 0.0]) {
      box('#625a48', x, 1.67, z, 0.41, 0.58, 0.045)
      box('#333e40', x, 1.69, z + sign * 0.028, 0.337, 0.46, 0.027)
    }
    box('#b59b6d', -0.54, 1.33, z + sign * 0.01, 1.59, 0.022, 0.025)
    box('#2b342f', -0.5, 1.05, z + sign * 0.018, 0.52, 0.43, 0.04)
    box('#857455', -0.32, 1.26, z + sign * 0.053, 0.094, 0.035, 0.03)
    box('#393631', -0.45, 0.54, sign * 0.76, 0.62, 0.06, 0.23)
    stick('#493a2a', [1.01, 0.73, sign * 0.47], [2.40, 0.50, sign * 0.49], 0.067, 0.062)
    lanternHead(0.3, 1.62, sign * 0.66, 0.43)
    for (const [x, r] of [[-1.12, 0.63], [1.01, 0.46]]) {
      const wz = sign * 0.79
      piece(wheel, 'iron', '#342f29', x, r, wz, r, r, 0.95)
      for (let i = 0; i < 7; i++) {
        const dx = Math.cos(i * PI / 7) * r, dy = Math.sin(i * PI / 7) * r
        stick('#6d553e', [x - dx, r - dy, wz], [x + dx, r + dy, wz], 0.037, 0.045, 'paint')
      }
      box('#5b4b3c', x, r, 0, 0.135, 0.135, 1.76)
    }
  }
  setFrame(0, 0)

  // The rear ranges surround the stepped plan from the sunk laboratory to the lantern.
  const rear = R + 0.7, front = -12.8, base = -RISE - 0.35
  const left = STAIRCASES[0].left - 0.24, right = east + 0.24
  const roofY = GALLERY_Y + 2 * RISE + 0.18
  for (const x of [left, right]) box('#afa99c', x, (roofY + base) / 2, (front + rear) / 2, 0.24, roofY - base, rear - front, 'brick')
  box('#afa99c', (left + right) / 2, (roofY + base) / 2, rear, right - left, roofY - base, 0.24, 'brick')
  box('#afa99c', (left + right) / 2, (roofY + 10.7) / 2, front - 0.15, right - left, roofY - 10.7, 0.20, 'brick')
  const well = THEATRE.lantern / 2 + 0.08, centreZ = 1.3
  for (const [a, b, c, d] of [[left, -well, front, rear], [well, right, front, rear], [-well, well, front, centreZ - well], [-well, well, centreZ + well, rear]]) {
    box(slate, (a + b) / 2, roofY, (c + d) / 2, b - a, 0.18, d - c)
  }
  box('#6f675a', (left + right) / 2, base, (front + rear) / 2, right - left, 0.22, rear - front)

  for (const [finish, geometries] of masonry) {
    const geometry = mergeGeometries(geometries)
    group.add(new Mesh(geometry, materials[finish]))
    geometries.forEach(g => g.dispose())
  }
  for (const [shape, finishes] of instances) for (const [finish, { transforms, colors }] of finishes) {
    const mesh = new InstancedMesh(shape, materials[finish], transforms.length)
    transforms.forEach((matrix, i) => { mesh.setMatrixAt(i, matrix); mesh.setColorAt(i, colors[i]) })
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  return group
}
