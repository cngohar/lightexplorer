import { memo, useEffect, useMemo } from 'react'
import { BoxGeometry, BufferGeometry, CylinderGeometry, DataTexture, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Matrix4, Path, RepeatWrapping, Shape, ShapeGeometry, SRGBColorSpace } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { AISLES, APRON, BOOKCASES, COLUMNS, FURNACES, GALLERY_INNER, GALLERY_Y, MODEL_TABLES, PASSAGE_INNER, PIT_INNER, R, RISE, ROOMS, ROW, STAIR, STAIRCASES, STREET_DOORS, STREET_FRONT, TABLES, THEATRE, WORK_TABLES, aisleHeight, elevation, type Room } from './davy-layout'

const GREEN = '#34574b', CUSHION = '#476b58', OAK = '#73513b', WALNUT = '#513b30'
const PLASTER = '#daccae', TRIM = '#f0dfba', STONE = '#a69884', BRASS = '#b49154'
const GLASS = '#d5e9ec'
const rad = Math.PI

// Merge immobile architecture by finish once. Hundreds of seat, furnace and
// joinery pieces then cost one draw call per finish at every quality setting.
function buildHouse() {
  const parts = new Map<string, BufferGeometry[]>()
  const boxShape = new BoxGeometry().toNonIndexed()
  const roundShape = new CylinderGeometry(1, 1, 1, 20).toNonIndexed()
  const matrix = new Matrix4()
  const add = (color: string, shape: BufferGeometry) => {
    shape.deleteAttribute('uv')
    if (!parts.has(color)) parts.set(color, [])
    parts.get(color)!.push(shape)
  }
  const solid = (shape: BufferGeometry, color: string, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) => {
    matrix.makeScale(w, h, d).premultiply(new Matrix4().makeRotationY(angle)).setPosition(x, y, z)
    add(color, shape.clone().applyMatrix4(matrix))
  }
  const box = (c: string, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) => solid(boxShape, c, x, y, z, w, h, d, angle)
  const post = (c: string, x: number, y: number, z: number, r: number, h: number) => solid(roundShape, c, x, y, z, r, h, r)
  const ring = (c: string, inner: number, outer: number, lo: number, hi: number, a = 0, b = rad, centerZ = 0) => {
    const vertices: number[] = []
    const point = (r: number, y: number, t: number) => [r * Math.cos(t), y, centerZ + r * Math.sin(t)]
    const face = (p: number[], q: number[], r: number[], s: number[]) => vertices.push(...p, ...q, ...r, ...p, ...r, ...s)
    const n = Math.max(1, Math.ceil((b - a) * 20))
    for (let i = 0; i < n; i++) {
      const t = a + (b - a) * i / n, u = a + (b - a) * (i + 1) / n
      const p = point(inner, hi, t), q = point(inner, hi, u), r = point(outer, hi, u), s = point(outer, hi, t)
      const P = point(inner, lo, t), Q = point(inner, lo, u), B = point(outer, lo, u), S = point(outer, lo, t)
      face(p, q, r, s); face(P, S, B, Q); face(P, Q, q, p); face(S, s, r, B)
      if (i === 0) face(P, p, s, S)
      if (i === n - 1) face(Q, B, r, q)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    g.computeVertexNormals()
    add(c, g)
  }
  const table = (x: number, y: number, z: number, w: number, d: number, cloth = false) => {
    box(WALNUT, x, y + 0.88, z, w, 0.13, d)
    box(cloth ? GREEN : OAK, x, y + 0.96, z, w + 0.07, 0.05, d + 0.07)
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const px = x + a * (w / 2 - 0.13), pz = z + b * (d / 2 - 0.11)
      post(WALNUT, px, y + 0.42, pz, 0.055, 0.84)
      post(OAK, px, y + 0.67, pz, 0.075, 0.19)
    }
  }
  const wall = (x: number, z: number, length: number, y: number, depthAxis: boolean, height: number) => {
    const strip = (c: string, mid: number, h: number, depth: number) =>
      box(c, x, y + mid, z, depthAxis ? depth : length, h, depthAxis ? length : depth)
    strip(PLASTER, height / 2, height, 0.10)
    strip('#7b6851', 0.49, 0.98, 0.13)
    strip(WALNUT, 0.10, 0.2, 0.17)
    strip(OAK, 0.99, 0.085, 0.17)
    strip(TRIM, height - 0.16, 0.19, 0.2)
    const bays = Math.floor(length / 1.04)
    for (let i = 1; i < bays; i++) {
      const offset = length * (i / bays - 0.5)
      box(OAK, x + (depthAxis ? 0 : offset), y + 0.52, z + (depthAxis ? offset : 0), depthAxis ? 0.15 : 0.045, 0.79, depthAxis ? 0.045 : 0.15)
    }
  }
  const roomShell = (r: Room) => {
    const y = elevation(r.level), w = r.x1 - r.x0, d = r.z1 - r.z0
    box(r.level === -2 ? STONE : '#94795a', (r.x0 + r.x1) / 2, y - 0.08, (r.z0 + r.z1) / 2, w, 0.15, d)
    box(PLASTER, (r.x0 + r.x1) / 2, y + RISE - 0.075, (r.z0 + r.z1) / 2, w, 0.09, d)
    // Plank seams run the length of the room, independent of frame rate.
    for (let x = r.x0 + 0.45; x < r.x1; x += r.level === -2 ? 1.05 : 0.47)
      box(r.level === -2 ? '#8c8173' : '#856e52', x, y + 0.001, (r.z0 + r.z1) / 2, 0.012, 0.008, d)
    for (const side of ['x0', 'x1', 'z0', 'z1'] as const) {
      const vertical = side[0] === 'x'
      const segment = (a: number, b: number) => {
        if (b <= a) return
        const mid = (a + b) / 2
        wall(vertical ? r[side] : mid, vertical ? mid : r[side], b - a, y, vertical, RISE - 0.1)
      }
      let start = vertical ? r.z0 : r.x0
      for (const entry of r.doors.filter((it) => it.side === side).sort((a, b) => a.at - b.at)) {
        segment(start, entry.at - entry.width / 2)
        const x = vertical ? r[side] : entry.at, z = vertical ? entry.at : r[side]
        box(PLASTER, x, y + 3.27, z, vertical ? 0.12 : entry.width, 1.78, vertical ? entry.width : 0.12)
        box(OAK, x, y + 2.38, z, vertical ? 0.21 : entry.width + 0.16, 0.13, vertical ? entry.width + 0.16 : 0.21)
        for (const sign of [-1, 1]) box(OAK, x + (vertical ? 0 : sign * entry.width / 2), y + 1.17, z + (vertical ? sign * entry.width / 2 : 0), vertical ? 0.19 : 0.09, 2.34, vertical ? 0.09 : 0.19)
        start = entry.at + entry.width / 2
      }
      segment(start, vertical ? r.z1 : r.x1)
    }
  }
  ROOMS.forEach(roomShell)
  for (const t of Object.values(TABLES)) table(t.x, t.level * RISE, t.z, t.w, t.d, t.level === -1)

  // The pit, rectangular platform and gallery occupy their recorded footprint.
  ring(GREEN, 0, R, -0.15, 0)
  box(GREEN, 0, -0.075, -APRON / 2, 2 * R, 0.15, APRON)
  const roomHeight = 9.15
  ring(PLASTER, R, R + 0.13, 0, roomHeight, 0.145, rad)
  ring(PLASTER, R, R + 0.13, 2.4, GALLERY_Y, 0, 0.145)
  ring(PLASTER, R, R + 0.13, GALLERY_Y + 2.4, roomHeight, 0, 0.145)
  for (const [depth, drop, height] of [[0.11, 0.40, 0.12], [0.18, 0.28, 0.12], [0.27, 0.16, 0.16]]) {
    ring(TRIM, R - depth, R, roomHeight - drop, roomHeight - drop + height)
  }
  // Shallow bays articulate the curved plaster wall above the original gallery.
  for (let i = 1; i < 15; i++) {
    const a = i * rad / 15
    const x = (R - 0.045) * Math.cos(a), z = (R - 0.045) * Math.sin(a)
    box(TRIM, x, GALLERY_Y + 1.67, z, 0.23, 2.55, 0.1, rad / 2 - a)
    box('#c4ae8c', x, roomHeight - 0.53, z, 0.36, 0.16, 0.22, rad / 2 - a)
  }
  for (const side of [-1, 1]) wall(side * R, -APRON / 2, APRON, 0, true, roomHeight)
  const backDoor = 2.65, doorHalf = 0.825
  for (const [a, b] of [[-R, backDoor - doorHalf], [backDoor + doorHalf, R]]) wall((a + b) / 2, -APRON, b - a, 0, false, roomHeight)
  box(PLASTER, backDoor, (roomHeight + 2.4) / 2, -APRON, doorHalf * 2, roomHeight - 2.4, 0.12)
  box('#201e1b', 0, 0.78, -APRON + 0.12, 1.6, 1.56, 0.23)
  for (const sign of [-1, 1]) box(STONE, sign * 0.9, 0.91, -APRON + 0.18, 0.25, 1.82, 0.4)
  box(STONE, 0, 1.85, -APRON + 0.18, 2.25, 0.22, 0.52)
  box('#503d30', 0, 0.13, -APRON + 0.36, 1.7, 0.26, 0.64)

  const banks = (radius: number, draw: (a: number, b: number) => void, continuous = false) => {
    let start = 0.15
    if (!continuous) {
      for (const angle of AISLES) {
        draw(start, angle - 0.49 / radius)
        start = angle + 0.49 / radius
      }
    }
    draw(start, rad - 0.15)
  }
  for (let i = 0; i < THEATRE.pitRows; i++) {
    const r = PIT_INNER + i * ROW, y = (i + 1) * 0.32
    banks(r, (a, b) => {
      if (r < PASSAGE_INNER) ring('#42594a', r, Math.min(r + ROW, PASSAGE_INNER), 0, y - 0.01, a, b)
      ring(GREEN, r, r + ROW, y - 0.32, y, a, b)
      ring('#85937a', r - 0.015, r + 0.055, y - 0.029, y + 0.012, a, b)
      ring('#394b3f', r + 0.19, r + 0.44, y, y + 0.26, a, b)
      ring(WALNUT, r + 0.14, r + 0.47, y + 0.25, y + 0.31, a, b)
      ring(CUSHION, r + 0.12, r + 0.49, y + 0.30, y + 0.37, a, b)
      for (let t = a + 0.72 / r; t < b - 0.05; t += 1.44 / r)
        ring('#3f604e', r + 0.119, r + 0.491, y + 0.305, y + 0.372, t, t + 0.012 / r)
    }, r > PASSAGE_INNER + 0.25)
  }
  for (const a of AISLES) for (let r = PIT_INNER; r < R - 1.7; r += 0.24)
    ring('#677157', r, r + 0.24, -0.01, Math.max(0.012, aisleHeight(r + 0.12)), a - 0.48 / r, a + 0.48 / r)
  // The four radial stairs pass through arched doorways under the upper tiers.
  const portal = new Shape()
  portal.absarc(0, 2.03, 0.65, 0, rad, false)
  portal.lineTo(-0.65, 0)
  portal.lineTo(-0.52, 0)
  portal.lineTo(-0.52, 2.03)
  portal.absarc(0, 2.03, 0.52, rad, 0, true)
  portal.lineTo(0.52, 0)
  portal.lineTo(0.65, 0)
  portal.closePath()
  for (const a of AISLES) {
    const arch = new ExtrudeGeometry(portal, { depth: 0.19, bevelEnabled: false, curveSegments: 12 })
    add('#bea98c', arch.rotateY(rad / 2 - a).translate(PASSAGE_INNER * Math.cos(a), 0, PASSAGE_INNER * Math.sin(a)))
  }
  ring('#66503d', GALLERY_INNER, R, GALLERY_Y - 0.29, GALLERY_Y)
  ring(TRIM, GALLERY_INNER - 0.065, GALLERY_INNER + 0.02, GALLERY_Y - 0.29, GALLERY_Y - 0.20)
  ring(OAK, GALLERY_INNER - 0.04, GALLERY_INNER + 0.08, GALLERY_Y - 0.09, GALLERY_Y + 0.23)
  ring('#ab8f65', GALLERY_INNER - 0.06, GALLERY_INNER + 0.07, GALLERY_Y + 0.20, GALLERY_Y + 0.25)
  for (let i = 0; i < THEATRE.galleryRows; i++) {
    const r = GALLERY_INNER + 0.83 + i * 0.66, y = GALLERY_Y + (i + 1) * 0.26
    banks(r, (a, b) => {
      ring(GREEN, r, r + 0.65, GALLERY_Y, y, a, b)
      ring('#394b3f', r + 0.22, r + 0.45, y, y + 0.26, a, b)
      ring(CUSHION, r + 0.16, r + 0.52, y + 0.25, y + 0.34, a, b)
    })
  }
  ring(OAK, GALLERY_INNER - 0.08, GALLERY_INNER + 0.065, GALLERY_Y + 0.91, GALLERY_Y + 1.0)
  for (let i = 0; i <= 72; i++) {
    const a = i / 72 * rad, x = GALLERY_INNER * Math.cos(a), z = GALLERY_INNER * Math.sin(a)
    post(OAK, x, GALLERY_Y + 0.57, z, 0.026, 0.69)
    post(OAK, x, GALLERY_Y + 0.47, z, 0.043, 0.16)
    if (i % 12 === 0) {
      post('#72614b', x, GALLERY_Y / 2, z, 0.092, GALLERY_Y)
      post(TRIM, x, GALLERY_Y - 0.36, z, 0.17, 0.17)
    }
  }
  // The original flat ceiling is pierced by the glazed lantern.
  const ceiling = new Shape()
  ceiling.moveTo(-R, APRON); ceiling.lineTo(R, APRON); ceiling.lineTo(R, 0)
  ceiling.absarc(0, 0, R, 0, -rad, true); ceiling.closePath()
  const lightwell = new Path()
  lightwell.absarc(0, -1.3, THEATRE.lantern / 2, 0, 2 * rad, false)
  ceiling.holes.push(lightwell)
  add('#e8dcc3', new ShapeGeometry(ceiling, 64).toNonIndexed().rotateX(-rad / 2).translate(0, roomHeight, 0))
  const lr = THEATRE.lantern / 2
  ring(TRIM, lr - 0.035, lr + 0.20, roomHeight - 0.08, roomHeight + 0.06, 0, 2 * rad, 1.3)
  ring('#b5a181', lr + 0.22, lr + 0.29, roomHeight - 0.04, roomHeight, 0, 2 * rad, 1.3)
  ring(GLASS, lr + 0.03, lr + 0.065, roomHeight + 0.05, roomHeight + 1.03, 0, 2 * rad, 1.3)
  post(GLASS, 0, roomHeight + 1.05, 1.3, lr, 0.09)
  ring(TRIM, lr - 0.04, lr + 0.06, roomHeight + 0.45, roomHeight + 0.49, 0, 2 * rad, 1.3)
  for (let i = 0; i < 24; i++) {
    const a = i * rad / 12
    box(TRIM, lr * Math.cos(a), roomHeight + 0.55, 1.3 + lr * Math.sin(a), 0.07, 1.1, 0.09)
    if (i % 2 === 0) box('#b6ae98', 0.5 * lr * Math.cos(a), roomHeight + 0.996, 1.3 + 0.5 * lr * Math.sin(a), lr, 0.05, 0.04, -a)
  }
  for (const [x, z] of [[-5.8, -4.43], [5.8, -4.43]]) {
    box(BRASS, x, 2, z + 0.08, 0.65, 0.07, 0.17)
    for (const dx of [-0.23, 0.23]) {
      post(TRIM, x + dx, 2.19, z + 0.10, 0.033, 0.32)
      post('#ffcf76', x + dx, 2.39, z + 0.10, 0.024, 0.10)
    }
  }

  for (const st of STAIRCASES) {
    const { width, landing, start, end, turn, steps } = STAIR
    const length = (end - start) / steps
    for (let level: number = st.bottom; level <= st.top; level++) {
      const base = elevation(level)
      box(STONE, st.left + width, base - 0.09, (start + landing) / 2, 2 * width, 0.18, start - landing)
      if (level === st.top) continue
      const height = elevation(level + 1) - base, rise = height / (2 * steps)
      box(STONE, st.left + width, base + height / 2 - 0.09, (end + turn) / 2, 2 * width, 0.18, turn - end)
      for (let i = 0; i < steps; i++) for (const flight of [0, 1]) {
        const z = start + (i + 0.5) * length
        const y = base + (flight === 0 ? i + 1 : 2 * steps - i) * rise
        box(STONE, st.left + (flight + 0.5) * width, y - rise / 2, z, width, rise, length + 0.012)
        if (i % 2 === 0) post(WALNUT, st.left + (flight === 0 ? 0.12 : 2 * width - 0.12), y + 0.45, z, 0.035, 0.9)
      }
      const midY = base + height / 2
      for (const x of [st.left, st.left + 2 * width]) wall(x, (start + turn) / 2, turn - start, base, true, height)
      wall(st.left + width, turn, 2 * width, base, false, height)
      box(TRIM, st.left + width, midY + 1.35, turn - 0.08, 1.0, 1.25, 0.06)
    }
  }
  // An interpreted Georgian street elevation before Vulliamy's 1837 front.
  const front = STREET_FRONT, brick = '#957361', streetY = -RISE
  const x0 = -13.4, x1 = 15.65, mid = (x0 + x1) / 2
  box('#83817a', 0, streetY - 0.15, -29.6, 96, 0.26, 13)
  box('#aaa294', 0, streetY - 0.075, front - 1.68, 96, 0.15, 3.4)
  box('#bdb3a2', 0, streetY - 0.056, front - 3.4, 96, 0.13, 0.17)
  for (let x = -40; x < 40; x += 1.15) {
    box('#8e897c', x, streetY + 0.001, front - 1.72, 0.014, 0.006, 3.33)
  }
  for (let i = 1; i < 4; i++) box('#8e897c', 0, streetY + 0.001, front - i * 0.85, 96, 0.006, 0.014)
  const streetWall = (a: number, b: number) => {
    box(brick, (a + b) / 2, streetY + 2.12, front, b - a, 4.24, 0.24)
    box(STONE, (a + b) / 2, streetY + 0.22, front - 0.04, b - a, 0.44, 0.33)
  }
  let edge = x0
  for (const { x, width } of Object.values(STREET_DOORS)) {
    streetWall(edge, x - width / 2)
    edge = x + width / 2
    box(brick, x, streetY + 3.35, front, width, 1.78, 0.24)
    box('#baa98b', x, streetY + 2.7, front - 0.11, width + 0.50, 0.48, 0.25)
    box(TRIM, x, streetY + 2.99, front - 0.11, width + 0.68, 0.12, 0.46)
    for (const side of [-1, 1]) {
      const px = x + side * (width / 2 + 0.075)
      box(STONE, px, streetY + 1.23, front - 0.125, 0.18, 2.47, 0.27)
      box(TRIM, px, streetY + 2.39, front - 0.14, 0.30, 0.14, 0.34)
    }
    box(STONE, x, streetY + 0.018, front - 0.22, width + 0.19, 0.035, 0.5)
    // Oil lantern fixed beside the door.
    const lx = x - width / 2 - 0.45
    box('#484236', lx, streetY + 2.33, front - 0.30, 0.055, 0.055, 0.48)
    box('#544b3c', lx, streetY + 2.52, front - 0.49, 0.22, 0.36, 0.20)
    box('#e2c58f', lx, streetY + 2.51, front - 0.59, 0.17, 0.25, 0.025)
    box('#544b3c', lx, streetY + 2.74, front - 0.49, 0.28, 0.085, 0.26)
  }
  streetWall(edge, x1)
  box(brick, mid, 2.6, front, x1 - x0, 5.2, 0.24)
  for (const h of [-0.12, 2.88, 5.15]) box(STONE, mid, h, front - 0.04, x1 - x0, 0.13, 0.38)
  box(TRIM, mid, 5.32, front, x1 - x0 + 0.35, 0.22, 0.66)
  const sash = (x: number, y: number, z: number, h: number) => {
    box('#665c4b', x, y, z - 0.13, 1.18, h + 0.18, 0.11)
    box('#84979b', x, y, z - 0.20, 1.06, h, 0.06)
    for (const dx of [-0.53, -0.18, 0.18, 0.53]) box(TRIM, x + dx, y, z - 0.25, 0.035, h + 0.06, 0.03)
    for (let i = -2; i <= 2; i++) box(TRIM, x, y + i * h / 4, z - 0.25, 1.1, i === 0 ? 0.055 : 0.035, 0.03)
    box(STONE, x, y - h / 2 - 0.08, z - 0.16, 1.34, 0.11, 0.30)
    box('#b99e84', x, y + h / 2 + 0.14, z - 0.075, 1.35, 0.19, 0.19)
  }
  for (let i = 0; i < 12; i++) {
    const x = x0 + 1.33 + i * 2.39
    if (Object.values(STREET_DOORS).every((door) => Math.abs(x - door.x) > door.width / 2 + 0.78)) sash(x, streetY + 1.95, front, 1.80)
    sash(x, 1.51, front, 1.8)
    sash(x, 4.13, front, 1.23)
  }
  const roof = boxShape.clone().scale(x1 - x0 + 0.2, 0.16, 5.1).rotateX(-0.34).translate(mid, 6.19, front + 2.46)
  add('#5a6060', roof)
  for (const x of [-11.4, -3.8, 6.2, 13.7]) {
    box(brick, x, 7.09, front + 3.15, 0.81, 2.27, 0.62)
    box('#86664e', x, 8.21, front + 3.15, 0.94, 0.14, 0.73)
    for (const dx of [-0.19, 0.19]) post('#a47a60', x + dx, 8.47, front + 3.15, 0.12, 0.47)
  }
  for (const x of [-21.1, 23.35]) {
    box('#a48a73', x, streetY + 4.25, front + 2.64, 15.4, 8.5, 5.2)
    box(STONE, x, streetY + 8.55, front + 0.06, 15.4, 0.18, 0.55)
    for (let dx = -6; dx <= 6; dx += 3) {
      sash(x + dx, streetY + 1.8, front + 0.02, 1.6)
      sash(x + dx, streetY + 5.7, front + 0.02, 1.8)
    }
  }

  // Two ranks of columns and mechanical teaching models in the repository.
  for (const { x, z } of COLUMNS) {
    post(STONE, x, -RISE / 2, z, 0.17, RISE)
    post(TRIM, x, -RISE + 0.18, z, 0.27, 0.36)
    post(TRIM, x, -0.27, z, 0.28, 0.36)
  }
  for (const { x, z, w, d } of MODEL_TABLES) {
    table(x, -RISE, z, w, d)
    post(BRASS, x, -2.82, 4.6, 0.07, 1)
    const wheel = new CylinderGeometry(0.35, 0.35, 0.05, 20).toNonIndexed()
    add(OAK, wheel.rotateX(rad / 2).translate(x, -2.5, 4.6))
    box(BRASS, x, -2.64, 4.49, 0.72, 0.05, 0.06, 0.16)
  }
  for (const { x, z } of FURNACES) {
    const sign = Math.sign(x)
    box('#885a43', x, -2 * RISE + 0.68, z, 1.13, 1.36, 1.01)
    box('#403b32', x - sign * 0.575, -2 * RISE + 0.57, z, 0.03, 0.46, 0.54)
    post('#494840', x + sign * 0.36, -2 * RISE + 2.71, z, 0.13, 2.72)
    box(STONE, x, -2 * RISE + 1.39, z, 1.2, 0.08, 1.06)
  }
  for (const { x, z, w, d, level } of WORK_TABLES) table(x, elevation(level), z, w, d)
  for (const { x, z, level } of BOOKCASES) {
    const b = level * RISE
    box(WALNUT, x, b + 1.26, z, 0.35, 2.5, 3.55)
    for (let shelf = 0; shelf < 4; shelf++) {
      box(OAK, x + 0.17, b + 0.26 + shelf * 0.58, z, 0.52, 0.06, 3.56)
      for (let i = 0; i < 19; i++) box([GREEN, '#795344', '#a48050', '#524e41'][i % 4], x + 0.22, b + 0.51 + shelf * 0.58, z - 1.57 + i * 0.17, 0.24, 0.39 + (i % 3) * 0.04, 0.14)
    }
  }
  boxShape.dispose(); roundShape.dispose()
  return [...parts].map(([color, geometries]) => {
    const merged = mergeGeometries(geometries, false)
    geometries.forEach((g) => g.dispose())
    const points = merged.getAttribute('position'), normals = merged.getAttribute('normal')
    const uv = new Float32Array(points.count * 2)
    for (let i = 0; i < points.count; i++) {
      const floor = Math.abs(normals.getY(i)) > 0.65
      uv[2 * i] = floor || Math.abs(normals.getZ(i)) > 0.65 ? points.getX(i) : points.getZ(i)
      uv[2 * i + 1] = floor ? points.getZ(i) : points.getY(i)
    }
    merged.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    return { color, geometry: merged }
  })
}

// Meter-scale repeat in world coordinates keeps the grain continuous across joinery.
function surfaceMap(kind: 'timber' | 'cloth' | 'plaster' | 'brick' | 'stone') {
  const size = 128, pixels = new Uint8Array(size * size * 4)
  let seed = 17
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    seed = (1664525 * seed + 1013904223) >>> 0
    const noise = seed / 0x100000000
    const u = 2 * rad * x / size, v = 2 * rad * y / size
    const detail = kind === 'timber' ? 9 * Math.sin(12 * v + 2.4 * Math.sin(u)) + 4 * Math.sin(37 * v + Math.sin(2 * u))
      : kind === 'cloth' ? ((x % 3 === 0 || y % 3 === 0) ? -12 : 3) : 3 * Math.sin(3 * u + Math.cos(2 * v))
    const masonry = kind === 'brick' || kind === 'stone'
    const row = Math.floor(y / (kind === 'brick' ? 10 : 25))
    const joint = y % (kind === 'brick' ? 10 : 25) < 1 || (x + (row % 2) * 15) % (kind === 'brick' ? 30 : 46) < 1
    const shade = masonry ? (joint ? 172 : 223 + noise * 16 + 8 * Math.sin(row * 71 + Math.floor((x + (row % 2) * 15) / 30))) : 235 + detail + 12 * noise
    const value = Math.min(255, Math.max(0, Math.round(shade)))
    pixels.set([value, value, value, 255], (y * size + x) * 4)
  }
  const texture = new DataTexture(pixels, size, size)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.setScalar(kind === 'cloth' ? 3 : 1)
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export const DavyBuilding = memo(function DavyBuilding() {
  const finishes = useMemo(() => buildHouse(), [])
  const maps = useMemo(() => ({ brick: surfaceMap('brick'), stone: surfaceMap('stone'), timber: surfaceMap('timber'), cloth: surfaceMap('cloth'), plaster: surfaceMap('plaster') }), [])
  useEffect(() => () => Object.values(maps).forEach((texture) => texture.dispose()), [maps])
  return <group name="Royal Institution · original-scale reconstruction">
    {finishes.map(({ color, geometry }) => <mesh key={color} geometry={geometry} receiveShadow>
      <meshStandardMaterial color={color} side={DoubleSide} roughness={color === BRASS ? 0.36 : 0.88} metalness={color === BRASS ? 0.42 : 0}
        map={color === GLASS ? null : color === '#957361' || color === '#a48a73' ? maps.brick : color === '#83817a' ? maps.stone : color === CUSHION ? maps.cloth : [OAK, WALNUT, '#94795a'].includes(color) ? maps.timber : maps.plaster}
        emissive={color === GLASS ? GLASS : '#000000'} emissiveIntensity={color === GLASS ? 0.35 : 0} />
    </mesh>)}
  </group>
})
