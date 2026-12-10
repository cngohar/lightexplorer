// Pixels refer to 256 px EPSG:3857 XYZ tiles at z19, before cropping or display scaling.
export type Pixel = readonly [number, number]
export type SurveyPoint = { x: number; z: number }

type Trace = {
  source: string
  tileOrigin: Pixel
  latitude: number
  outline: readonly Pixel[]
  opposite: Pixel
}

export const BUNHILL_TRACE: Trace = {
  source: 'horwood-1799',
  tileOrigin: [262010, 174298],
  latitude: 51.522,
  // Start at the south jamb of the numbered parcel, follow its whole frontage north.
  outline: [
    [795, 1357],
    [793, 1324],
    [727, 1333],
    [736, 1369],
  ],
  opposite: [844, 1337],
}
export const EDWARDS_TRACE: Trace = {
  source: 'os-london-1890s',
  tileOrigin: [261918, 174318],
  latitude: 51.515,
  // South side of Edwards Street. The west return and curved rear touch Edwards Mews.
  outline: [
    [804, 509],
    [755, 522],
    [785, 638],
    [759, 645],
    [778, 722],
    [809, 714],
    [809, 710],
    [838, 703],
    [846, 698],
    [850, 690],
    [850, 684],
  ],
  opposite: [756, 428],
}
export const BUNHILL_1819: Trace = {
  ...BUNHILL_TRACE,
  source: 'faden-1819',
  outline: [
    [827, 1208],
    [825, 1177],
    [759, 1185],
    [768, 1222],
  ],
  opposite: [875, 1189],
}

export function projectTrace(trace: Trace) {
  const [left, right] = trace.outline
  const length = Math.hypot(right[0] - left[0], right[1] - left[1])
  const ux = (right[0] - left[0]) / length,
    uy = (right[1] - left[1]) / length
  const metresPerPixel = (2 * Math.PI * 6378137 * Math.cos((trace.latitude * Math.PI) / 180)) / (256 * 2 ** 19)
  const toScene = ([px, py]: Pixel): SurveyPoint => {
    const dx = px - (left[0] + right[0]) / 2,
      dy = py - (left[1] + right[1]) / 2
    return { x: (dx * ux + dy * uy) * metresPerPixel, z: (dy * ux - dx * uy) * metresPerPixel }
  }
  const outline = trace.outline.map(toScene)
  return {
    outline,
    metresPerPixel,
    toScene,
    frontage: length * metresPerPixel,
    depth: -Math.min(...outline.map((p) => p.z)),
    streetWidth: toScene(trace.opposite).z,
  }
}

export const BUNHILL = projectTrace(BUNHILL_TRACE)
export const EDWARDS = projectTrace(EDWARDS_TRACE)

// Sheet VII.46, surveyed 1872, published 1875. Coordinates are in the displayed
// 620 px IIIF crop of native region 1920,9240,1120,680. The original 500-foot
// bar spans pixels 227–1110 in region 2160,10485,3020,205 resized to 1190 px.
const barPixels = (1110 - 227) * 3020 / 1190
export const BUNHILL_OS_1872 = {
  image: '/delarue/bunhill-1872.webp',
  width: 620,
  height: 377,
  origin: [0, 0] as Pixel,
  outline: [[349.2, 160], [344.4, 110], [257.3, 117.7], [269.5, 184.3]] as readonly Pixel[],
  crossStreet: [[346.8, 135], [438, 126.25]] as readonly Pixel[],
  metresPerPixel: (500 * 0.3048 / barPixels) * 1120 / 620,
  caption: '1872 OS · Blue Anchor Alley opposite St Paul’s. The shaded corner building and street transect are traced on sheet VII.46, published in 1875.',
}

// Separate witnesses. The later Bunhill parcel is only an alignment check.
export const SURVEY_INSETS = {
  'bunhill-row': {
    image: '/delarue/bunhill-os.webp',
    width: 250,
    height: 192,
    origin: [386, 333] as Pixel,
    outline: [
      [522, 441],
      [520, 414],
      [459, 419],
      [466, 460],
    ] as readonly Pixel[],
    crossStreet: [
      [522, 431],
      [581, 428],
    ] as readonly Pixel[],
    metresPerPixel: BUNHILL.metresPerPixel,
    caption:
      '1890s OS · Blue Anchor Alley. The outline marks the later frontage at the alley mouth. Horwood supplies the earlier numbered plot.',
  },
  'marylebone-1836': {
    image: '/delarue/edwards-os.webp',
    width: 293,
    height: 383,
    origin: [641, 381] as Pixel,
    outline: EDWARDS_TRACE.outline,
    crossStreet: [[779.5, 515.5], EDWARDS_TRACE.opposite] as readonly Pixel[],
    metresPerPixel: EDWARDS.metresPerPixel,
    caption:
      '1890s OS · Steinway Hall. The rear return and mews alignment also appear on the c. 1870 sheet. Both surveys follow the 1851 enlargement.',
  },
}
