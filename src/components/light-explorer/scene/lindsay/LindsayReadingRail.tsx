import { useEffect, useMemo, useRef, type Dispatch } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, Color, Group, MathUtils, SRGBColorSpace } from 'three'
import { INCH_M, RAIL_STOPS } from '@/data/lindsay-era'
import { Pick, Piece } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { lightAtPage, READABLE_LUX, type LindsayAction, type LindsayRun } from './lindsay-simulation'
import type { DetailProps } from '../voltaic/apparatus-detail'

type Leaf = 'book' | 'verse' | 'letter' | 'ledger' | 'broadside'
const PAGES = {
  book: { head: 'POEMS', title: 'To a Mouse', lines: ['Wee, sleekit, cow’rin,', 'tim’rous beastie,', 'O, what a panic’s in', 'thy breastie!', 'Thou need na start', 'awa sae hasty,', 'Wi’ bickering brattle!'], foot: 'ROBERT BURNS' },
  verse: { head: 'TO A MOUSE', title: 'November', lines: ['I wad be laith to rin', 'an’ chase thee,', 'Wi’ murd’ring pattle!', '', 'I’m truly sorry', 'Man’s dominion', 'Has broken Nature’s'], foot: '1785' },
  letter: { head: 'DUNDEE', title: '28 October', lines: ['Sir,', 'The apparatus that I', 'have at present is', 'merely a small model.', 'I am writing this letter', 'by means of it, at 6 inches', 'or 8 inches distant…'], foot: 'J. B. LINDSAY' },
  ledger: { head: 'DUNDEE', title: 'Study ledger', lines: ['October, 1835', '', 'Distance of the page', 'Number of lights', 'Writing and reading', '', 'Observations'], foot: 'MODEL BENCH' },
  broadside: { head: 'THE DUNDEE ADVERTISER', title: 'Electric Light.', lines: ['“The apparatus that I have at', 'present is merely a small model.”', '', '“From the same apparatus', 'I can get two or three lights,', 'each of which is fit for', 'reading with.”'], foot: 'J. B. LINDSAY  ·  28 OCT. 1835' },
}

function printLeaf(kind: Leaf) {
  const page = PAGES[kind], canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 660
  const c = canvas.getContext('2d')!
  const paper = c.createLinearGradient(0, 0, 512, 100)
  paper.addColorStop(0, '#b6a084')
  paper.addColorStop(0.08, '#ecd9ad')
  paper.addColorStop(0.5, '#f4e5c4')
  paper.addColorStop(1, '#dfcca4')
  c.fillStyle = paper
  c.fillRect(0, 0, 512, 660)
  c.fillStyle = c.strokeStyle = '#493b2c'
  c.textAlign = 'center'
  c.font = '21px Georgia'
  c.fillText(page.head, 256, 68)
  c.lineWidth = 1.5
  c.strokeRect(28, 26, 456, 608)
  c.fillRect(52, 88, 408, 2)
  c.font = 'italic 59px Georgia'
  c.fillText(page.title, 256, 162, 412)
  c.font = kind === 'letter' ? 'italic 32px Georgia' : '32px Georgia'
  page.lines.forEach((line, i) => c.fillText(line, 256, 240 + i * 44, 415))
  c.fillRect(180, 556, 152, 2)
  c.font = '19px Georgia'
  c.fillText(page.foot, 256, 596)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function PrintedLeaf({ kind, width, height, brightness }: { kind: Leaf; width: number; height: number; brightness?: number }) {
  const texture = useMemo(() => printLeaf(kind), [kind])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh>
    <planeGeometry args={[width, height]} />
    {brightness === undefined ? <meshStandardMaterial map={texture} roughness={0.96} /> :
      <meshBasicMaterial map={texture} color={new Color().setScalar(brightness)} toneMapped={false} />}
  </mesh>
}

export function OpenVolume({ width, kind, brightness }: { width: number; kind: 'book' | 'ledger'; brightness?: number }) {
  const height = width * 0.76
  return <group>
    {[-1, 1].map((side) => <group key={side} position-x={side * width / 4} rotation-y={side * 0.105}>
      <Piece at={[0, 0, -0.013]} size={[width * 0.514, height + 0.012, 0.012]} color="#564139" />
      <Piece at={[0, 0, -0.005]} size={[width / 2, height, 0.012]} color="#c9b791" />
      <group position-z={0.002}>
        <PrintedLeaf kind={side === -1 ? kind : kind === 'ledger' ? 'broadside' : 'verse'} width={width * 0.49} height={height} brightness={brightness} />
      </group>
    </group>)}
  </group>
}

function railScale() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 75
  const c = canvas.getContext('2d')!
  c.fillStyle = '#bda46d'
  c.fillRect(0, 0, canvas.width, 75)
  const pitch = canvas.width / 38
  for (let half = 0; half <= 72; half++) {
    const inches = half / 2, x = (inches + 1) * pitch
    const stop = RAIL_STOPS.some((s) => s.inches === inches)
    c.fillStyle = stop ? '#6a2920' : '#4b402f'
    c.fillRect(x, 0, stop ? 5 : 2, stop ? 35 : half % 2 === 0 ? 23 : 12)
    if (inches % 3 === 0 || stop) {
      c.font = stop ? 'bold 31px Georgia' : '21px Georgia'
      c.textAlign = 'center'
      c.fillText(String(inches), x, 65)
    }
  }
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

export function LindsayReadingRail({ run, reduced, quality, night, operate, inspectPage }: DetailProps & {
  run: LindsayRun; night: boolean; operate?: Dispatch<LindsayAction>; inspectPage?: () => void
}) {
  const scale = useMemo(() => railScale(), [])
  useEffect(() => () => scale.dispose(), [scale])
  const light = lightAtPage(run)
  const brightness = (night ? 0.018 : 0.19) + (night ? 0.90 : 0.76) * MathUtils.smoothstep(light.lux / READABLE_LUX, 0.2, 1.9)
  const x = run.inches * INCH_M
  const carriage = useRef<Group>(null)
  const wheels = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!carriage.current) return
    carriage.current.position.x = reduced || quality === 'low' ? x : MathUtils.damp(carriage.current.position.x, x, 13, dt)
    wheels.current?.children.forEach(wheel => { wheel.rotation.z = -carriage.current!.position.x / 0.011 })
  })
  return <group name="Brass reading rail">
    {[-0.11, 0.145].map((z) => <Piece key={z} at={[18 * INCH_M, 0.016, z]} size={[38 * INCH_M, 0.026, 0.023]} color="#a78a4c" metal={0.48} />)}
    <mesh name="Reading rail inch marks" position={[18 * INCH_M, 0.032, 0.17]} rotation-x={-Math.PI / 2}
      onClick={operate ? e => {
        if (e.delta > 5) return
        e.stopPropagation()
        const inches = 18 + e.object.worldToLocal(e.point.clone()).x / INCH_M
        const stop = RAIL_STOPS.reduce((a,b) => Math.abs(a.inches-inches) <= Math.abs(b.inches-inches) ? a : b)
        operate({ type:'distance', inches:stop.inches })
      } : undefined}><planeGeometry args={[38 * INCH_M, 0.048]} /><meshStandardMaterial map={scale} /></mesh>
    <group name="Page carriage" ref={carriage} position-x={6 * INCH_M}>
      <Piece at={[0, 0.042, 0.014]} size={[0.145, 0.023, 0.31]} color="#614734" />
      {quality !== 'low' && <group ref={wheels}>
        {(quality === 'high' ? [-0.11,0.145] : [0.145]).flatMap(z => [-0.057,0.057].map(wheelX => <group key={z+','+wheelX} position={[wheelX,0.039,z]}>
          <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[0.011,0.011,0.025,16]} /><meshStandardMaterial color="#aa8c53" metalness={0.56} /></mesh>
          <Piece at={[0.003,0,0.013]} size={[0.008,0.002,0.001]} color="#584734" />
        </group>))}
      </group>}
      <Piece at={[0, 0.087, -0.047]} size={[0.092, 0.08, 0.046]} color="#96774c" />
      <group position={[0, 0.167, 0]} rotation={[-0.55, -0.40, 0]}>
        {run.inches <= 8 ? <PrintedLeaf kind="letter" width={0.144} height={0.18} brightness={brightness} /> :
          <OpenVolume width={0.235} kind="book" brightness={brightness} />}
        {inspectPage && <Pick name="Inspect page" at={[0,0,0.009]} size={[run.inches <= 8 ? 0.144 : 0.235,0.18,0.018]} operate={inspectPage} />}
      </group>
      <Piece at={[0, 0.037, 0.168]} size={[0.007, 0.009, 0.038]} color="#982f29" />
    </group>
    <Plaque text="READING DISTANCE  ·  INCHES" at={[0.54, 0.025, 0.25]} width={0.35} tilt={-1.2} />
  </group>
}
