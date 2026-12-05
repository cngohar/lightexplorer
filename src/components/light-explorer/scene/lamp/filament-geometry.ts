import { CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry, TubeGeometry, Vector3 } from 'three'

export type FilamentShape = 'thread' | 'ribbon' | 'bamboo' | 'platinum' | 'tungsten' | 'oxide' | 'spiral'

export function makeFilamentGeometry(shape: FilamentShape, radius = 0.07, from = 0, to = 1) {
  const start = from * Math.PI
  const end = to * Math.PI
  const span = to - from
  if (shape === 'ribbon') {
    const inner = radius * 0.88
    const outer = radius * 1.12
    const strip = new Shape()
    strip.absarc(0, 0, outer, start, end, false)
    strip.lineTo(inner * Math.cos(end), inner * Math.sin(end))
    strip.absarc(0, 0, inner, end, start, true).closePath()
    return new ExtrudeGeometry(strip, { depth: radius * 0.032, curveSegments: 18, bevelEnabled: false })
  }
  if (shape === 'bamboo') return new TorusGeometry(radius, radius * 0.125, 8, 28, end - start).rotateZ(start)
  if (shape === 'thread') return new CylinderGeometry(radius * 0.042, radius * 0.042, 2 * radius * span, 8)
    .rotateZ(Math.PI / 2).translate(radius * (to + from - 1), 0, 0)
  const turns = shape === 'tungsten' ? 9 : shape === 'spiral' ? 2.5 : 4
  const coilRadius = radius * (shape === 'tungsten' ? 0.115 : 0.22)
  const segments = Math.ceil(turns * 16 * span)
  const path = new CatmullRomCurve3(Array.from({ length: segments + 1 }, (_, i) => {
    const u = from + (i / segments) * span
    const angle = u * Math.PI * 2 * turns
    const arc = shape === 'spiral' ? 0.24 * radius * Math.sin(Math.PI * u) : 0
    return new Vector3(radius * (2 * u - 1), arc + coilRadius * Math.sin(angle), coilRadius * Math.cos(angle))
  }))
  return new TubeGeometry(path, segments, radius * (shape === 'oxide' ? 0.072 : shape === 'tungsten' ? 0.027 : 0.048), 6, false)
}
