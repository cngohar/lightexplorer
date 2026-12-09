import { memo, useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { CanvasTexture, SRGBColorSpace, TextureLoader } from 'three'
import { Piece, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { SCREEN_WALLS } from './lindsay-layout'

type Copy = { heading: string; title: string; lines: string[]; foot: string; ink: string }
const guides: Copy[] = [
  { heading: 'STATION  1', title: 'The voltaic chest', lines: ['Pass through the opening to the left.', 'Fit the one-inch plates in the south rear bay.'], foot: 'BATTERY  ·  REAR BAY', ink: '#2f5149' },
  { heading: 'STATION  2', title: 'The burner bench', lines: ['Return to the south windows.', 'Compare wire, charcoal and the candle.'], foot: 'BURNER  ·  ASSEMBLY HALL', ink: '#724837' },
  { heading: 'STATION  3', title: 'A foot and a half', lines: ['Cross the hall to the north table.', 'Read by one, two or three lights.'], foot: 'READING RAIL  ·  ASSEMBLY HALL', ink: '#3c5060' },
  { heading: 'STATION  4', title: 'The Dundee ledger', lines: ['Follow the passage behind this wall.', 'The writing desk is in the north return.'], foot: 'LEDGER  ·  REAR PASSAGE', ink: '#58483c' },
]
const invitation: Copy = { heading: 'DUNDEE  ·  THISTLE HALL', title: 'The electric light', lines: ['Public demonstrations by James Bowman Lindsay', '15 January 1836  ·  21 April 1837'], foot: 'VISITOR ENTRANCE', ink: '#324b43' }
const battery: Copy = { heading: '26 JANUARY 1847   /   LETTER', title: 'One inch square', lines: ['“the plates being only one inch square”', 'Lindsay, describing his model twelve years later.'], foot: 'TRANSCRIPT  ·  MILLAR, QUOTED BY MACTUTOR', ink: '#2f5149' }
const burner: Copy = { heading: '28 OCTOBER 1835   /   LETTER', title: 'Under glass', lines: ['“in the open air, or in a glass tube without air”', 'The material of Lindsay’s emitter is unrecorded.'], foot: 'DUNDEE ADVERTISER  ·  30 OCTOBER 1835', ink: '#724837' }
const reading: Copy = { heading: '28 OCTOBER 1835   /   LETTER', title: 'Reading distance', lines: ['“can read a book at the distance of 1 ½ foot”', 'Measure the distance from the lamp to the page.'], foot: 'DUNDEE ADVERTISER  ·  30 OCTOBER 1835', ink: '#3c5060' }
const ledger: Copy = { heading: 'DOCUMENTARY RECORDS', title: 'The October letter', lines: ['Signed in Dundee on 28 October 1835.', 'Published in the Advertiser two days later.'], foot: 'FACSIMILES  ·  FAHIE, 1899, PP. 19–20', ink: '#58483c' }

function lettering(copy: Copy) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024; canvas.height = 520
  const c = canvas.getContext('2d')!
  c.fillStyle = copy.ink; c.fillRect(0, 0, 1024, 520)
  c.strokeStyle = '#bcac83'; c.lineWidth = 2; c.strokeRect(14, 14, 996, 492)
  c.fillStyle = '#e7d6ad'; c.textAlign = 'left'; c.font = 'bold 31px Georgia'
  c.fillText(copy.heading, 66, 87)
  c.fillStyle = '#fff0cc'; c.font = '70px Georgia'; c.fillText(copy.title, 62, 202, 896)
  c.fillStyle = '#b8a680'; c.fillRect(65, 244, 888, 2)
  c.fillStyle = '#f2e5c9'; c.font = '32px Georgia'
  copy.lines.forEach((t, i) => c.fillText(t, 64, 311 + 47 * i, 896))
  c.fillStyle = '#d5c59d'; c.font = '23px Georgia'; c.fillText(copy.foot, 64, 452, 896)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace; texture.anisotropy = 8
  return texture
}
function Board({ copy, at, width, yaw = 0 }: { copy: Copy; at: Vec; width: number; yaw?: number }) {
  const tex = useMemo(() => lettering(copy), [copy])
  useEffect(() => () => tex.dispose(), [tex])
  const h = width * 520 / 1024
  return <group position={at} rotation-y={yaw}>
    <Piece at={[0, 0, 0]} size={[width + 0.055, h + 0.055, 0.046]} color="#443b2b" />
    <mesh position-z={0.025}><planeGeometry args={[width, h]} /><meshStandardMaterial map={tex} roughness={0.83} /></mesh>
  </group>
}
function ArchivePlate({ src, at, width, height, yaw = 0 }: { src: string; at: Vec; width: number; height: number; yaw?: number }) {
  const source = useLoader(TextureLoader, src)
  const tex = useMemo(() => {
    const t = source.clone(); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t
  }, [source])
  useEffect(() => () => tex.dispose(), [tex])
  return <group position={at} rotation-y={yaw}>
    <Piece at={[0, 0, 0]} size={[width + 0.13, height + 0.13, 0.06]} color="#64523c" />
    <mesh position-z={0.032}><planeGeometry args={[width, height]} /><meshStandardMaterial map={tex} roughness={0.88} /></mesh>
  </group>
}
export const LindsayExhibits = memo(function LindsayExhibits() {
  return <group name="Numbered wayfinding and source exhibits">
    <Board copy={invitation} at={[-3.55, 1.65, 0.276]} width={2.18} />
    <ArchivePlate src="/lindsay/thistle-hall-os-1857-58.webp" at={[3.44, 1.64, 0.278]} width={1.52} height={1.44} />
    <Plaque text="THISTLE HALL  ·  ORDNANCE SURVEY 1857–58" width={1.76} at={[3.44, 0.74, 0.28]} />
    {SCREEN_WALLS.slice(1).map((w, i) => <Board key={i} copy={guides[i]} width={Math.min(2.55, Math.hypot(w.a.x-w.b.x,w.a.z-w.b.z)-0.35)}
      at={[(w.a.x+w.b.x)/2, 1.67, (w.a.z+w.b.z)/2 + 0.275]} yaw={-Math.atan2(w.b.z-w.a.z,w.b.x-w.a.x)} />)}
    <Board copy={battery} at={[-8.55, 2.08, -15.57]} width={2.50} />
    <Board copy={burner} at={[-6.8, 2.12, -0.27]} yaw={Math.PI} width={2.57} />
    <Board copy={reading} at={[10.30, 1.95, -7.0]} yaw={-Math.PI/2} width={2.95} />
    <ArchivePlate src="/lindsay/thistle-fahie-page-18.webp" at={[10.29, 1.72, -4.56]} yaw={-Math.PI/2} width={0.99} height={1.63} />
    <Board copy={ledger} at={[7.75, 2.17, -19.18]} width={2.39} />
    {[19,20].map((n,i) => <ArchivePlate key={n} src={'/lindsay/thistle-fahie-page-' + n + '.webp'} at={[6.59 + i * 2.66, 1.31, -19.16]} width={0.66} height={1.09} />)}
  </group>
})
