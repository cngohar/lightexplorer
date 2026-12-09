import { memo, useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { BoxGeometry, BufferGeometry, CylinderGeometry, DataTexture, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Matrix4, Path, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { AISLES, APRON, BOOKCASES, COLUMNS, FURNACES, GALLERY_INNER, GALLERY_Y, HALL_BENCHES, HOUSE_SCONCES, MODEL_TABLES, PASSAGE_INNER, PIT_INNER, R, RISE, ROOMS, ROW, STAIR, STAIRCASES, STREET_DOORS, STREET_FRONT, TABLES, THEATRE, WORK_TABLES, aisleHeight, elevation, type Room } from './davy-layout'

const GREEN = '#34574b', CUSHION = '#476b58', OAK = '#73513b', WALNUT = '#513b30'
const PLASTER = '#daccae', TRIM = '#f0dfba', STONE = '#a69884', BRASS = '#b49154'
const GLASS = '#d5e9ec', PRINT = 'scientific plates', WINDOW = 'stair glazing', FLAME = '#ffc279'
const rad = Math.PI

// Merge immobile architecture by finish once. Hundreds of seat, furnace and
// joinery pieces then cost one draw call per finish at every quality setting.
export function buildHouse() {
  const parts = new Map<string, BufferGeometry[]>()
  const boxShape = new BoxGeometry().toNonIndexed()
  const roundShape = new CylinderGeometry(1, 1, 1, 20).toNonIndexed()
  const matrix = new Matrix4()
  const add = (color: string, shape: BufferGeometry) => {
    if (color !== PRINT && color !== WINDOW) shape.deleteAttribute('uv')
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
  const dado = (x: number, z: number, length: number, y: number, depthAxis: boolean) => {
    const strip = (c: string, mid: number, h: number, depth: number) =>
      box(c, x, y + mid, z, depthAxis ? depth : length, h, depthAxis ? length : depth)
    strip('#7b6851', 0.49, 0.98, 0.13)
    strip(WALNUT, 0.10, 0.2, 0.17)
    strip(OAK, 0.99, 0.085, 0.17)
    const bays = Math.floor(length / 1.04)
    for (let i = 1; i < bays; i++) {
      const offset = length * (i / bays - 0.5)
      box(OAK, x + (depthAxis ? 0 : offset), y + 0.52, z + (depthAxis ? offset : 0), depthAxis ? 0.15 : 0.045, 0.79, depthAxis ? 0.045 : 0.15)
    }
  }
  const wall = (x: number, z: number, length: number, y: number, alongZ: boolean, height: number, finishInset: number | null) => {
    box(PLASTER, x, y + height/2, z, alongZ ? 0.10 : length, height, alongZ ? length : 0.10)
    if (finishInset !== null) {
      const fx = alongZ ? x + finishInset : x, fz = alongZ ? z : z + finishInset
      dado(fx,fz,length,y,alongZ)
      box(TRIM, fx, y+height-0.16, fz, alongZ ? 0.2 : length, 0.19, alongZ ? length : 0.2)
    }
  }
  const framedPlate = (x: number, y: number, z: number, yaw: number, width: number, plate: number) => {
    const height = width * 0.71, dx = Math.sin(yaw), dz = Math.cos(yaw)
    box(WALNUT,x,y,z,width+0.14,height+0.14,0.072,yaw)
    box(BRASS,x+dx*0.037,y,z+dz*0.037,width+0.049,height+0.049,0.023,yaw)
    const image = new PlaneGeometry(width,height).toNonIndexed()
    const uv = image.getAttribute('uv')
    for (let i=0;i<uv.count;i++) uv.setX(i,(plate + 0.003 + uv.getX(i)*0.994)/3)
    add(PRINT,image.rotateY(yaw).translate(x+dx*0.051,y,z+dz*0.051))
  }
  const perimeter = (r: Room, height: number, stair = false) => {
    const y = elevation(r.level)
    for (const side of ['x0', 'x1', 'z0', 'z1'] as const) {
      const vertical = side[0] === 'x'
      const line = r[side] + (side === 'z0' && r.z0 === STREET_FRONT ? 0.14 : 0)
      // Keep the joinery on this room's face of the party wall, including beside a taller stairwell.
      const finishInset = side.endsWith('0') ? 0.06 : -0.06
      const segment = (a: number, b: number) => {
        if (b <= a) return
        const mid = (a + b) / 2
        wall(vertical ? line : mid, vertical ? mid : line, b - a, y, vertical, height, !stair || side === 'z0' ? finishInset : null)
        if (stair && vertical && a < STAIR.start) {
          const end = Math.min(b, STAIR.start)
          dado(line+finishInset,(a+end)/2,end-a,y,true)
        }
      }
      let start = vertical ? r.z0 : r.x0
      for (const entry of r.doors.filter((it) => it.side === side).sort((a, b) => a.at - b.at)) {
        segment(start, entry.at - entry.width / 2)
        const x = vertical ? line : entry.at, z = vertical ? entry.at : line
        box(PLASTER, x, y + (height + 2.36) / 2, z, vertical ? 0.12 : entry.width, height - 2.36, vertical ? entry.width : 0.12)
        box(OAK, x, y + 2.38, z, vertical ? 0.21 : entry.width + 0.16, 0.13, vertical ? entry.width + 0.16 : 0.21)
        for (const sign of [-1, 1]) box(OAK, x + (vertical ? 0 : sign * entry.width / 2), y + 1.17, z + (vertical ? sign * entry.width / 2 : 0), vertical ? 0.19 : 0.09, 2.34, vertical ? 0.09 : 0.19)
        start = entry.at + entry.width / 2
      }
      segment(start, vertical ? r.z1 : r.x1)
    }
  }
  for (const r of ROOMS) {
    const y = elevation(r.level), w = r.x1 - r.x0, d = r.z1 - r.z0
    const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2
    perimeter(r, RISE)
    box(r.level === -2 ? STONE : '#94795a', x, y - 0.07, z, w, 0.14, d)
    box(PLASTER, x, y + RISE - 0.17, z, w, 0.08, d)
    if (r.id === 'entrance' || r.id === 'gallery-door') {
      box('#b9ae97', x, y - 0.002, z, w - 0.12, 0.016, d - 0.12)
      for (let tx = r.x0 + 0.44; tx < r.x1 - 0.15; tx += 0.78) {
        for (let tz = r.z0 + 0.44; tz < r.z1 - 0.15; tz += 0.78)
          box('#55564c', tx, y + 0.008, tz, 0.17, 0.01, 0.17, rad / 4)
      }
    } else {
      for (let tx = r.x0 + 0.45; tx < r.x1; tx += r.level === -2 ? 1.05 : 0.47)
        box(r.level === -2 ? '#8c8173' : '#856e52', tx, y + 0.001, z, 0.012, 0.008, d)
    }
  }
  for (const t of Object.values(TABLES)) table(t.x, t.level * RISE, t.z, t.w, t.d, t.level === -1)
  for (const { x,width } of Object.values(STREET_DOORS)) {
    // Deep jambs and a rebated head meet the swinging leaf on the street face.
    for (const side of [-1,1]) box(OAK,x+side*(width/2-0.025),-RISE+1.17,STREET_FRONT+0.02,0.11,2.34,0.46)
    box(OAK,x,-RISE+2.36,STREET_FRONT+0.02,width,0.13,0.46)
    box(STONE,x,-RISE-0.033,STREET_FRONT+0.01,width,0.08,0.48)
  }

  // The pit, rectangular platform and gallery occupy their recorded footprint.
  ring(GREEN, 0, R + 0.13, -0.15, 0)
  box(GREEN, 0, -0.075, -APRON / 2, 2 * R, 0.15, APRON)
  const roomHeight = 9.15
  const pitDoor = ROOMS.find(r => r.id === 'pit-entry')!.doors.find(d => d.side === 'x0')!
  const ends = [pitDoor.at - pitDoor.width/2, pitDoor.at + pitDoor.width/2]
  const [a0,a1] = ends.map(z => Math.asin(z/R))
  ring(PLASTER, R, R + 0.13, 0, roomHeight, 0, a0)
  ring(PLASTER, R, R + 0.13, 0, roomHeight, a1, rad)
  ring(PLASTER, R, R + 0.13, 2.4, GALLERY_Y, a0, a1)
  ring(PLASTER, R, R + 0.13, GALLERY_Y + 2.4, roomHeight, a0, a1)
  // Bridge the crescent between the curved theatre wall and each straight entrance passage.
  for (const y of [0,GALLERY_Y]) {
    box(STONE,R-0.043,y-0.07,pitDoor.at,0.28,0.14,pitDoor.width+0.13)
    box(TRIM,R-0.043,y+2.39,pitDoor.at,0.28,0.12,pitDoor.width+0.13)
    for (const z of ends) box(OAK,R-0.043,y+1.18,z,0.28,2.36,0.085)
  }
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
  for (const side of [-1, 1]) wall(side * R, -APRON / 2, APRON, 0, true, roomHeight, -side*0.06)
  const backDoor = 2.65, doorHalf = 0.825
  for (const [a, b] of [[-R, backDoor - doorHalf], [backDoor + doorHalf, R]]) wall((a + b) / 2, -APRON, b - a, 0, false, roomHeight, 0.06)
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
  ring('#66503d', GALLERY_INNER, R + 0.13, GALLERY_Y - 0.29, GALLERY_Y)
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
  post(GLASS, 0, roomHeight + 1.05, 1.3, lr + 0.10, 0.09)
  ring(TRIM, lr - 0.075, lr + 0.12, roomHeight + 1.0, roomHeight + 1.08, 0, 2 * rad, 1.3)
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

  // A dogleg has a single continuous enclosure. Only the landings connect to rooms.
  // Keep the well between floors open and give the flights a solid plaster soffit.
  for (const st of STAIRCASES) {
    const { width, landing, start, end, turn, steps } = STAIR
    const midX = st.left + width, depth = turn - landing, run = end - start
    const slab = (y: number) => box(PLASTER, midX, y - 0.12, (turn + landing) / 2, width * 2, 0.24, depth)
    slab(elevation(st.bottom) - 0.05)
    slab(elevation(st.top) + RISE)
    for (const shaft of st.storeys) {
      const base = elevation(shaft.level)
      const height = shaft.level === st.top ? RISE : elevation(shaft.level + 1) - base
      perimeter(shaft, height, true)
      framedPlate(midX+(st.left > 0 ? 0.82 : 0),base+1.76,landing+0.094,0,1.1,(2+shaft.level)%3)
      box(STONE, midX, base - 0.10, (start + landing) / 2, 2 * width, 0.20, start - landing)
      for (const dx of [-1, 1]) {
        box('#897f6d', midX + dx * (width - 0.22), base + 0.001, (start + landing) / 2, 0.06, 0.01, start - landing - 0.24)
      }
      if (shaft.level === st.top || shaft.level === st.bottom) {
        const guardX = midX + (shaft.level === st.top ? -1 : 1) * width / 2
        for (let i = 0; i <= 8; i++) post(WALNUT, guardX + width * (i / 8 - 0.5), base + 0.49, start + 0.055, 0.036, 0.98)
        box(OAK, guardX, base + 1, start + 0.055, width + 0.06, 0.09, 0.10)
      }
      if (shaft.level === st.top) continue
      const rise = height / (2 * steps), tread = run / steps, midY = base + height / 2
      box(STONE, midX, midY - 0.11, (end + turn) / 2, 2 * width, 0.22, turn - end)
      dado(midX,turn-0.06,2*width,midY,false)
      for (const x of [shaft.x0+0.06,shaft.x1-0.06]) dado(x,(end+turn)/2,turn-end,midY,true)
      for (const flight of [0, 1]) {
        const cx = st.left + (flight + 0.5) * width
        const lowZ = flight === 0 ? start : end, highZ = flight === 0 ? end : start
        const lowY = base + flight * height / 2
        const rake = -Math.atan2((flight === 0 ? 1 : -1) * height / 2, run)
        const sloped = (c: string, x: number, offsetY: number, w: number, h: number) =>
          add(c, boxShape.clone().scale(w, h, Math.hypot(run, height / 2)).rotateX(rake)
            .translate(x, lowY + height / 4 + offsetY, (start + end) / 2))
        sloped(PLASTER, cx, -0.115, width, 0.24)
        const inner = midX + (flight === 0 ? -0.095 : 0.095)
        const outer = flight === 0 ? shaft.x0 + 0.21 : shaft.x1 - 0.21
        const wallX = flight === 0 ? shaft.x0+0.06 : shaft.x1-0.06
        const shear = new Matrix4().makeShear(0,0,0,0,0,(height/2)/(highZ-lowZ))
        add('#7b6851',boxShape.clone().scale(0.135,0.99,run).applyMatrix4(shear)
          .translate(wallX,lowY+height/4+0.495,(start+end)/2))
        sloped(OAK,wallX,0.99,0.17,0.085)
        sloped(WALNUT,wallX,0.09,0.17,0.18)
        sloped(OAK, inner, 0.075, 0.135, 0.22)
        sloped(WALNUT, inner, 1.00, 0.12, 0.105)
        sloped(OAK, outer, 0.96, 0.09, 0.085)
        for (let i = 0; i < steps; i++) {
          const z = lowZ + (highZ - lowZ) * (i + 0.5) / steps
          const y = lowY + (i + 1) * rise
          box(STONE, cx, y - rise / 2 - 0.025, z, width, rise + 0.05, tread + 0.004)
          box('#c1b397', cx, y - 0.022, z - Math.sign(highZ - lowZ) * tread / 2, width, 0.044, 0.055)
          post(WALNUT, inner, y + 0.46, z, 0.027, 0.92)
          post(OAK, inner, y + 0.58, z, 0.044, 0.22)
          if (i % 3 === 1) {
            box(OAK,wallX,y+0.45,z,0.153,0.78,0.045)
            box(BRASS,outer,y+0.86,z,0.23,0.06,0.065)
          }
        }
        for (const [z, y] of [[lowZ, lowY], [highZ, lowY + height / 2]]) {
          box(WALNUT, inner, y + 0.5, z, 0.14, 1.0, 0.14)
          post(OAK, inner, y + 1.045, z, 0.115, 0.105)
        }
      }
      // A sash lights each half-landing. Its opaque glazing backs onto the masonry.
      const sill = midY + 0.95, wz = turn - 0.094
      box(OAK, midX, sill + 0.84, wz, 1.66, 1.80, 0.065)
      add(WINDOW,new PlaneGeometry(1.49,1.63).toNonIndexed().rotateY(rad).translate(midX,sill+0.85,wz-0.056))
      for (const dx of [-0.75, -0.25, 0.25, 0.75]) box(TRIM, midX + dx, sill + 0.85, wz - 0.09, 0.044, 1.71, 0.055)
      for (let i = 0; i <= 4; i++) box(TRIM, midX, sill + 0.035 + i * 0.408, wz - 0.09, 1.54, i === 2 ? 0.068 : 0.037, 0.055)
      box(TRIM, midX, sill - 0.04, wz - 0.06, 1.83, 0.11, 0.22)
      box(TRIM, midX, sill + 1.79, wz - 0.04, 1.81, 0.105, 0.18)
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
  for (const { x, z, w, d, level } of WORK_TABLES) {
    const y = elevation(level)
    table(x, y, z, w, d)
    if (level === -2 && z < -12.8) {
      for (const [dx,r] of [[-0.64,0.20],[0.13,0.14],[0.73,0.10]]) {
        post('#9c664c',x+dx,y+1.11,z,r,0.25)
        post('#ad8160',x+dx,y+1.246,z,r+0.017,0.036)
        post(WALNUT,x+dx,y+1.29,z,0.041,0.06)
        box('#61503e',x+dx,y+1.16,z-0.13,0.052,0.05,0.37)
      }
    } else {
      for (let i=0;i<3;i++) {
        const angle = (i-1)*0.08
        box(i === 1 ? GREEN : WALNUT,x-0.53,y+1.015+i*0.075,z,0.48,0.074,0.34,angle)
        box('#d2c29e',x-0.525,y+1.015+i*0.075,z+0.008,0.455,0.046,0.331,angle)
      }
      post(BRASS,x+0.60,y+1.003,z,0.113,0.045)
      post(BRASS,x+0.60,y+1.14,z,0.037,0.26)
      post('#ddcfa9',x+0.60,y+1.35,z,0.026,0.18)
    }
  }
  for (const {x,z,level,w,d,face} of HALL_BENCHES) {
    const y = elevation(level), back = x-face*0.225
    box(OAK,x,y+0.46,z,w,0.10,d)
    box(CUSHION,x+face*0.02,y+0.53,z,w-0.08,0.07,d-0.09)
    box(WALNUT,back,y+0.98,z,0.08,0.13,d)
    for (let i=0;i<8;i++) box(OAK,back,y+0.75,z+d*(i/7-0.5)*0.93,0.052,0.45,0.048)
    for (const dx of [-0.20,0.20]) for (const dz of [-1,1]) post(WALNUT,x+dx,y+0.22,z+dz*(d/2-0.12),0.047,0.44)
  }
  for (const {x,y,z,yaw} of HOUSE_SCONCES) {
    const dx = Math.sin(yaw), dz = Math.cos(yaw)
    box(BRASS,x-dx*0.20,y-0.11,z-dz*0.20,0.15,0.37,0.045,yaw)
    box(WALNUT,x-dx*0.11,y-0.16,z-dz*0.11,0.064,0.065,0.22,yaw)
    post(BRASS,x,y-0.14,z,0.10,0.08)
    add(FLAME,new SphereGeometry(1,12,8).toNonIndexed().scale(0.089,0.128,0.089).translate(x,y,z))
    post('#d7b68a',x,y+0.15,z,0.049,0.12)
    post(BRASS,x,y+0.216,z,0.057,0.021)
  }
  for (const level of [-2,-1,0]) {
    for (const [x,plate] of [[-7.3,0],[0,2],[6.5,1]]) {
      if (level !== -2 || x < 6) framedPlate(x,elevation(level)+1.75,-12.71,0,1.04,plate)
    }
  }
  framedPlate(8.50,-RISE+1.82,-17.9,-rad/2,1.03,0)
  framedPlate(8.50,-RISE+1.82,-15.1,-rad/2,1.03,1)
  framedPlate(-13.30,-RISE+1.82,-16.4,rad/2,1.18,1)
  framedPlate(-3.4,-RISE+1.85,-20.15+0.27,0,1.22,2)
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
    if (color === PRINT || color === WINDOW) return { color, geometry: merged }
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
function surfaceMap(kind: 'timber' | 'cloth' | 'plaster' | 'stone') {
  const size = 128, pixels = new Uint8Array(size * size * 4)
  let seed = 17
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    seed = (1664525 * seed + 1013904223) >>> 0
    const noise = seed / 0x100000000
    const u = 2 * rad * x / size, v = 2 * rad * y / size
    const detail = kind === 'timber' ? 9 * Math.sin(12 * v + 2.4 * Math.sin(u)) + 4 * Math.sin(37 * v + Math.sin(2 * u))
      : kind === 'cloth' ? ((x % 3 === 0 || y % 3 === 0) ? -12 : 3) : 3 * Math.sin(3 * u + Math.cos(2 * v))
    const shade = kind === 'stone' ? 229 + noise*16 + 3*Math.sin(u+2*v) : 235 + detail + 12*noise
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

export const DavyBuilding = memo(function DavyBuilding({ night }: { night: boolean }) {
  const [plates,glazing] = useLoader(TextureLoader,['/davy/interior-plates.webp','/davy/landing-glass.webp'])
  const finishes = useMemo(() => buildHouse(), [])
  const maps = useMemo(() => ({ stone: surfaceMap('stone'), timber: surfaceMap('timber'), cloth: surfaceMap('cloth'), plaster: surfaceMap('plaster') }), [])
  useEffect(() => () => {
    Object.values(maps).forEach(texture => texture.dispose())
    finishes.forEach(({geometry}) => geometry.dispose())
  }, [maps,finishes])
  useEffect(() => { plates.colorSpace = glazing.colorSpace = SRGBColorSpace; plates.needsUpdate = glazing.needsUpdate = true }, [plates,glazing])
  return <group name="Royal Institution · original-scale reconstruction">
    {finishes.map(({ color, geometry }) => <mesh key={color} geometry={geometry} receiveShadow>
      <meshStandardMaterial color={color === PRINT ? '#ffffff' : color === WINDOW ? (night ? '#515f79' : '#ffffff') : color} side={DoubleSide}
        roughness={color === BRASS ? 0.36 : 0.88} metalness={color === BRASS ? 0.42 : 0}
        map={color === PRINT ? plates : color === WINDOW ? glazing : color === GLASS ? null : color === STONE ? maps.stone :
          color === CUSHION ? maps.cloth : [OAK, WALNUT, '#94795a'].includes(color) ? maps.timber : maps.plaster}
        emissive={color === FLAME ? '#ffb75c' : color === WINDOW ? '#9ab8c8' : color === GLASS ? GLASS : '#000000'}
        emissiveMap={color === WINDOW ? glazing : null} emissiveIntensity={color === FLAME ? 1.65 : night ? 0.12 : 0.33} />
    </mesh>)}
  </group>
})
