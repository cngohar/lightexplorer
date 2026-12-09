import { memo, useLayoutEffect, useRef } from 'react'
import { CatmullRomCurve3, InstancedMesh, Matrix4, Vector3 } from 'three'
import { BANK_IDS, INSTRUMENTS_PER_BANK, PAIRS_PER_INSTRUMENT, type BankId } from '@/data/davy-arc-era'
import { Piece, Pick, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { LAB_Y, RACKS } from './davy-arc-layout'
import type { ArcAction, ArcRun } from './davy-arc-simulation'

export const BATTERY_VIEWS = ['Assembly', 'Cutaway', 'Disassembly'] as const
export type BatteryView = typeof BATTERY_VIEWS[number]

type Box = [number, number, number, number, number, number]
const porcelain: Box[] = [], fronts: Box[] = [], partitions: Box[] = [], water: Box[] = []
const copper: Box[] = [], zinc: Box[] = [], slips: Box[] = []
// Five instruments across, ten deep on each rack. All four racks reuse these
// local matrices. A single metal face is 4 × 8 inches (32 square inches).
for (let i = 0; i < INSTRUMENTS_PER_BANK; i++) {
  const x = (i % 5 - 2) * 0.463, z = (Math.floor(i / 5) - 4.5) * 0.19
  porcelain.push([x, 0.012, z, 0.436, 0.024, 0.156], [x, 0.115, z + 0.074, 0.436, 0.23, 0.012])
  for (const side of [-1, 1]) porcelain.push([x + side * 0.212, 0.115, z, 0.012, 0.23, 0.14])
  fronts.push([x, 0.115, z - 0.074, 0.436, 0.23, 0.012])
  water.push([x, 0.09, z, 0.41, 0.18, 0.134])
  for (let cell = 0; cell < PAIRS_PER_INSTRUMENT; cell++) {
    const cx = x + (cell - 4.5) * 0.04
    copper.push([cx - 0.007, 0.139, z, 0.003, 0.2032, 0.1016])
    zinc.push([cx + 0.007, 0.139, z, 0.003, 0.2032, 0.1016])
    slips.push([cx, 0.242, z, 0.018, 0.005, 0.023])
    if (cell < PAIRS_PER_INSTRUMENT - 1) partitions.push([cx + 0.02, 0.113, z, 0.003, 0.20, 0.138])
  }
}
const BoxBatch = memo(function BoxBatch({ name, boxes, colour, metal = 0, glass = false }: {
  name: string; boxes: Box[]; colour: string; metal?: number; glass?: boolean
}) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const batch = mesh.current!
    const matrix = new Matrix4()
    boxes.forEach(([x, y, z, w, h, d], i) => batch.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z)))
    batch.instanceMatrix.needsUpdate = true
    batch.computeBoundingSphere()
  }, [boxes])
  return <instancedMesh ref={mesh} args={[undefined, undefined, boxes.length]} name={name}>
    <boxGeometry /><meshStandardMaterial color={colour} roughness={metal ? 0.38 : 0.56} metalness={metal}
      transparent={glass} opacity={glass ? 0.34 : 1} depthWrite={!glass} />
  </instancedMesh>
})

const Rack = memo(function Rack({ index, bank, level, linked, pouring, view, operate }: {
  index: number; bank: BankId; level: number; linked: boolean; pouring: boolean; view: BatteryView; operate: (action: ArcAction) => void
}) {
  const { x, z, w, d } = RACKS[index]
  const terminal = -Math.sign(x) * (w / 2 - 0.10)
  return <group position={[x, LAB_Y, z]} name={'Battery bank ' + bank}>
    <Piece at={[0, 0.83, 0]} size={[w, 0.12, d]} color="#60452f" />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) =>
      <Piece key={a + ',' + b} at={[a * (w / 2 - 0.08), 0.41, b * (d / 2 - 0.08)]} size={[0.11, 0.82, 0.11]} color="#795b3b" />))}
    <group position-y={0.89}>
      <BoxBatch name="Porcelain troughs" boxes={porcelain} colour="#eee6ce" />
      {view === 'Assembly' && <BoxBatch name="Porcelain front walls" boxes={fronts} colour="#eee6ce" />}
      {view !== 'Assembly' && <BoxBatch name="Reconstructed glass partitions" boxes={partitions} colour="#a6ccc4" glass />}
      {level > 0 && <group scale-y={level}><BoxBatch name="Electrolyte" boxes={water} colour="#91ad94" glass /></group>}
      <group position-y={view === 'Disassembly' ? 0.31 : 0}>
        <BoxBatch name="Copper plates" boxes={copper} colour="#b6764e" metal={0.45} />
        <BoxBatch name="Zinc plates" boxes={zinc} colour="#a8aca5" metal={0.50} />
        <BoxBatch name="Copper slips" boxes={slips} colour="#d39864" metal={0.5} />
      </group>
    </group>
    <group position={[terminal, 0.94, -d / 2]}>
      <Piece at={[0, 0, 0]} size={[0.20, 0.06, 0.17]} color="#3b4138" />
      <Pin at={[-0.065, 0.05, 0]} radius={0.022} height={0.10} /><Pin at={[0.065, 0.05, 0]} radius={0.022} height={0.10} />
      <group position={[-0.065, 0.096, 0]} rotation-z={linked ? 0 : 0.93}>
        <Piece at={[0.075, 0, 0]} size={[0.17, 0.017, 0.033]} color="#ad704d" metal={0.5} />
      </group>
      <Pick name={'Bank link ' + bank} at={[0, 0.10, -0.04]} size={[0.25, 0.21, 0.20]} operate={() => operate({ type: 'link', bank })} />
    </group>
    <Plaque text={'Bank ' + bank + '  ·  500 double plates'} at={[0, 0.79, -d / 2 - 0.012]} width={1.10} yaw={Math.PI} />
    <Pick name={'Pour bank ' + bank} at={[0, 1.02, 0]} size={[w - 0.32, 0.29, d - 0.06]} operate={() => operate({ type: 'pour', bank })} />
    {pouring && <group position={[0, 1.11, -0.75]} name="Pouring electrolyte">
      <mesh position-y={0.22}><cylinderGeometry args={[0.012, 0.009, 0.44, 8]} /><meshStandardMaterial color="#b4d2bd" /></mesh>
      <group position={[0.065, 0.53, 0]} rotation-z={1.07}><Pin at={[0, 0, 0]} radius={0.092} height={0.20} color="#c4b89a" /></group>
    </group>}
  </group>
})

function cable(points: Vec[]) {
  return new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
}
const leads = [-1, 1].map((side) => cable([
  [side * 0.56, LAB_Y + 1.03, 0.43], [side * 0.57, LAB_Y + 0.11, 0.20],
  [side * 0.67, LAB_Y + 0.06, -1.12], [3.10 + side * 0.06, LAB_Y + 0.06, -1.20],
  [3.20 + side * 0.06, LAB_Y + 0.2, -1.26], [3.20 + side * 0.06, 0.06, -1.26],
  [3.1 + side * 0.06, 0.07, -1.48], [side * 1.62, 0.025, -2.77],
  [side * 1.66, 0.075, -2.75], [side * 1.66, 0.93, -2.66], [side * 1.63, 0.993, -2.61],
  [side * 1.50, 0.996, -2.59], [side * 0.27, 0.996, -2.50], [side * 0.21, 0.996, -2.46],
  [side * 0.20, 0.996, -2.27], [side * 0.18, 1.03, -2.18],
]))
const interBank = [-1, 1].map((side) => cable([
  [side * 0.56, LAB_Y + 1.03, 0.43], [side * 0.47, LAB_Y + 0.70, 0.55],
  [side * 0.47, LAB_Y + 0.70, 3.0], [side * 0.56, LAB_Y + 1.03, 3.23],
]))
const seriesLeads = [...leads, ...interBank, cable([
  [-0.56, LAB_Y + 1.03, 3.23], [-0.48, LAB_Y + 0.90, 3.28], [-0.45, LAB_Y + 0.04, 3.28],
  [0.45, LAB_Y + 0.04, 3.28], [0.48, LAB_Y + 0.90, 3.28], [0.56, LAB_Y + 1.03, 3.23],
])]
export function DavyArcBattery({ run, view, operate }: { run: ArcRun; view: BatteryView; operate: (action: ArcAction) => void }) {
  return <>
    {BANK_IDS.map((bank, index) => <Rack key={bank} index={index} bank={bank} level={run.levels[bank]}
      linked={run.links.includes(bank)} pouring={run.pouring === bank} view={view} operate={operate} />)}
    {seriesLeads.map((curve, i) => <mesh key={i} name="Copper battery lead"><tubeGeometry args={[curve, curve.points.length * 8, 0.006, 8, false]} />
      <meshStandardMaterial color="#a16a48" roughness={0.45} metalness={0.55} /></mesh>)}
  </>
}
