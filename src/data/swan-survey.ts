// Native 256 px Web Mercator tiles, zoom 18. Pixels are relative to the NW tile's corner.
type Pixel = readonly [number, number]
const zoom = 18
function survey(layer: string, origin: Pixel, latitude: number, frontage: readonly [Pixel, Pixel]) {
  const metresPerPixel = 2 * Math.PI * 6378137 * Math.cos(latitude * Math.PI / 180) / (256 * 2 ** zoom)
  const [a, b] = frontage
  const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy)
  function project([px, py]: Pixel) {
    const x = px - (a[0] + b[0]) / 2, y = py - (a[1] + b[1]) / 2
    // The road is north of the local origin. Positive scene x points west.
    return { x: -(x * dx + y * dy) * metresPerPixel / length, z: (x * dy - y * dx) * metresPerPixel / length }
  }
  return { layer, origin, zoom, latitude, frontage, width: length * metresPerPixel, metresPerPixel, project }
}

export const UNDERHILL = survey('25_inch/durham', [129911, 82991], 54.939624, [[363, 273], [385, 275]])
export const HOUSE_TRACE: Pixel[] = [
  ...UNDERHILL.frontage, [385, 281], [416, 284], [416, 289], [407, 289], [407, 297],
  [434, 299], [434, 304], [428, 304], [427, 314], [417, 314],
  [417, 307], [406, 306], [405, 323], [384, 322], [381, 326], [375, 326],
  [373, 322], [370, 321], [370, 309], [368, 309], [367, 305], [363, 304],
  [363, 298], [367, 295], [367, 291], [362, 290],
]
export const CONSERVATORY_TRACE: Pixel[] = [
  [406, 306], [417, 307], [417, 314], [417, 324], [430, 325], [429, 336], [405, 335], [405, 323],
]
export const UNDERHILL_HOUSE = HOUSE_TRACE.map(UNDERHILL.project)
export const UNDERHILL_GLASS = CONSERVATORY_TRACE.map(UNDERHILL.project)
const perimeter = [
  ...HOUSE_TRACE.slice(0, 12), ...CONSERVATORY_TRACE.slice(3), ...HOUSE_TRACE.slice(15),
].map(UNDERHILL.project)
// shellWalls walks the entrance edge from its left jamb to its right jamb.
export const UNDERHILL_OUTLINE = [perimeter[1], perimeter[0], ...perimeter.slice(2).reverse()]

export const LIT_PHIL = survey('25_inch/25_inch_holes_england', [129895, 82953], 54.96934, [[440, 342], [487, 351]])
// Only the street frontage supplies this scale. Dobson's rear room is reconstructed.
export const THEATRE_DEPTH = 31
export const WORKROOM = { width: 8.4, depth: 9.2 }
export const ROD_ASSEMBLY = { height: 0.155, width: 0.142, depth: 0.065, massKg: 0.15 }
