import { memo, useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Group, InstancedMesh, MathUtils, Matrix4, Vector3 } from 'three'
import { BANK_IDS, INSTRUMENTS_PER_BANK, PAIRS_PER_INSTRUMENT, type BankId } from '@/data/davy-arc-era'
import { Piece, Pick, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { LAB_Y, RACKS } from './davy-arc-layout'
import { arcLoad, type ArcAction, type ArcRun } from './davy-arc-simulation'
import { ContactHinge, WoodBlock } from '../voltaic/VoltaicParts'
import { CellBubbles, CurrentTrace } from '../voltaic/VoltaicParticles'
import type { DetailProps } from '../voltaic/apparatus-detail'
import { canDraw, canPour } from '../voltaic/battery-charge'
import { ChargingJug, ChargingVessels } from '../voltaic/ChargingVessels'

export const BATTERY_VIEWS = ['Assembly', 'Cutaway', 'Disassembly'] as const
export type BatteryView = typeof BATTERY_VIEWS[number]

type Box = [number, number, number, number, number, number]
const porcelain: Box[] = [], fronts: Box[] = [], partitions: Box[] = [], water: Box[] = []
const copper: Box[] = [], zinc: Box[] = [], slips: Box[] = [], handles: Box[] = []
const frontZ = -4.5 * 0.19
const bubbleSites: Vec[] = [-0.926, -0.463, 0, 0.463, 0.926].map(x => [x - 0.012, 0, frontZ])
// Five instruments across, ten deep on each rack. All four racks reuse these
// local matrices. A single metal face is 4 × 8 inches (32 square inches).
for (let i = 0; i < INSTRUMENTS_PER_BANK; i++) {
  const x = (i % 5 - 2) * 0.463, z = (Math.floor(i / 5) - 4.5) * 0.19
  porcelain.push([x, 0.012, z, 0.436, 0.024, 0.156], [x, 0.115, z + 0.074, 0.436, 0.23, 0.012])
  for (const side of [-1, 1]) porcelain.push([x + side * 0.212, 0.115, z, 0.012, 0.23, 0.14])
  fronts.push([x, 0.115, z - 0.074, 0.436, 0.23, 0.012])
  water.push([x, 0.09, z, 0.41, 0.18, 0.134])
  handles.push([x, 0.251, z, 0.39, 0.016, 0.022])
  for (let cell = 0; cell < PAIRS_PER_INSTRUMENT; cell++) {
    const cx = x + (cell - 4.5) * 0.04
    copper.push([cx - 0.007, 0.139, z, 0.003, 0.2032, 0.1016])
    zinc.push([cx + 0.007, 0.139, z, 0.003, 0.2032, 0.1016])
    if (cell < PAIRS_PER_INSTRUMENT - 1) {
      // The slip crosses the partition to the opposite metal in the next cell.
      slips.push([cx + 0.02, 0.242, z, 0.030, 0.005, 0.023])
      partitions.push([cx + 0.02, 0.113, z, 0.003, 0.20, 0.138])
    }
  }
}
// A single loose ten-pair instrument can be examined on each working shelf.
const firstInstrument = (boxes: Box[], count: number): Box[] => boxes.slice(0, count)
  .map(([x, y, z, w, h, d]) => [x + 0.926, y, z - frontZ, w, h, d])
const looseCopper = firstInstrument(copper, PAIRS_PER_INSTRUMENT)
const looseZinc = firstInstrument(zinc, PAIRS_PER_INSTRUMENT)
const looseSlips = firstInstrument(slips, PAIRS_PER_INSTRUMENT - 1)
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

function PlateSets({ installed, view, quality, reduced, bank, handleX, lift }: DetailProps & {
  installed: boolean; view: BatteryView; bank: BankId; handleX: number; lift: () => void
}) {
  const carrier = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!carrier.current) return
    const target = !installed || view === 'Disassembly' ? 0.33 : 0
    carrier.current.position.y = reduced || quality === 'low' ? target : MathUtils.damp(carrier.current.position.y, target, 11, dt)
    carrier.current.visible = installed || carrier.current.position.y < 0.328
  })
  return <group ref={carrier} position-y={0.33} visible={false} name="Removable electrode sets">
    <BoxBatch name="Copper plates" boxes={copper} colour="#b6764e" metal={0.45} />
    <BoxBatch name="Zinc plates" boxes={zinc} colour="#a8aca5" metal={0.50} />
    <BoxBatch name="Copper slips" boxes={slips} colour="#d39864" metal={0.5} />
    <BoxBatch name="Baked wood carriers" boxes={handles} colour="#7b5734" />
    {installed && <Pick name={'Lift plates ' + bank} at={[handleX, 0.268, frontZ]} size={[0.40, 0.055, 0.085]} operate={lift} />}
  </group>
}

const Rack = memo(function Rack({ index, bank, level, linked, installed, pouring, readyToPour, jug, amps, view, operate, quality, reduced }: DetailProps & {
  index: number; bank: BankId; level: number; linked: boolean; installed: boolean; pouring: boolean; readyToPour: boolean
  jug: number; amps: number; view: BatteryView; operate: (action: ArcAction) => void
}) {
  const { x, z, w, d } = RACKS[index]
  const terminal = -Math.sign(x) * (w / 2 - 0.10)
  const handleX = -Math.sign(x) * 0.463
  return <group position={[x, LAB_Y, z]} name={'Battery bank ' + bank}>
    <Piece at={[0, 0.83, 0]} size={[w, 0.12, d]} color="#60452f" />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) =>
      <Piece key={a + ',' + b} at={[a * (w / 2 - 0.08), 0.41, b * (d / 2 - 0.08)]} size={[0.11, 0.82, 0.11]} color="#795b3b" />))}
    <group position-y={0.89}>
      <BoxBatch name="Porcelain troughs" boxes={porcelain} colour="#eee6ce" />
      {view === 'Assembly' && <BoxBatch name="Porcelain front walls" boxes={fronts} colour="#eee6ce" />}
      {view !== 'Assembly' && <BoxBatch name="Reconstructed glass partitions" boxes={partitions} colour="#a6ccc4" glass />}
      {level > 0 && <group scale-y={level}><BoxBatch name="Electrolyte" boxes={water} colour="#91ad94" glass /></group>}
      <PlateSets {...{ installed, view, quality, reduced, bank, handleX }} lift={() => operate({ type: 'lift', bank })} />
      {level > 0.15 && (pouring || amps > 0) && <CellBubbles sites={bubbleSites} bottom={0.025} surface={0.18 * level}
        spread={0.011} radius={0.0028} activity={pouring ? 0.6 : amps / 13} {...{ quality, reduced }} />}
    </group>
    <group position={[handleX, 0.91, -d / 2 - 0.109]} name="Plate carrier shelf">
      <WoodBlock at={[0, 0.023, 0]} size={[0.49, 0.026, 0.24]} quality={quality} />
      {!installed && <>
        <BoxBatch name="Loose copper plates" boxes={looseCopper} colour="#b6764e" metal={0.45} />
        <BoxBatch name="Loose zinc plates" boxes={looseZinc} colour="#a8aca5" metal={0.50} />
        <BoxBatch name="Loose copper slips" boxes={looseSlips} colour="#d39864" metal={0.5} />
        <WoodBlock at={[0, 0.251, 0]} size={[0.39, 0.016, 0.022]} quality={quality} />
        <Pick name={'Lower plates ' + bank} at={[0, 0.145, 0]} size={[0.42, 0.235, 0.12]} operate={() => operate({ type: 'plates', bank })} />
      </>}
    </group>
    <group position={[terminal, 0.94, -d / 2]}>
      <Piece at={[0, 0, 0]} size={[0.20, 0.06, 0.17]} color="#3b4138" />
      <Pin at={[-0.065, 0.05, 0]} radius={0.022} height={0.10} /><Pin at={[0.065, 0.05, 0]} radius={0.022} height={0.10} />
      <ContactHinge at={[-0.065, 0.096, 0]} angle={linked ? 0 : 0.93} {...{ quality, reduced }}>
        <Piece at={[0.075, 0, 0]} size={[0.17, 0.017, 0.033]} color="#ad704d" metal={0.5} />
      </ContactHinge>
      <Pick name={'Bank link ' + bank} at={[0, 0.10, -0.04]} size={[0.25, 0.21, 0.20]} operate={() => operate({ type: 'link', bank })} />
    </group>
    <Plaque text={'Bank ' + bank + '  ·  500 double plates'} at={[0, 0.79, -d / 2 - 0.012]} width={1.10} yaw={Math.PI} />
    {(readyToPour || !installed) && <Pick name={(readyToPour ? 'Pour bank ' : 'Fit carrier in bank ') + bank} at={[0, 1.02, 0]}
      size={[w - 0.32, 0.24, d - 0.06]} operate={() => operate({ type: readyToPour ? 'pour' : 'plates', bank })} />}
    {pouring && <group position={[0,0.89,-0.855]} name="Pouring electrolyte">
      <mesh position-y={(0.32+0.18*level)/2} scale-y={0.32-0.18*level}><cylinderGeometry args={[0.009,0.007,1,8]} /><meshStandardMaterial color="#b4d2bd" /></mesh>
      <group position={[-0.214,0.359,0]} rotation-z={-1.08}><ChargingJug level={jug} quality={quality} /></group>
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
export function DavyArcBattery({ run, view, operate, quality, reduced, trace }: DetailProps & { run: ArcRun; view: BatteryView; operate: (action: ArcAction) => void; trace: boolean }) {
  const { amps } = arcLoad(run)
  return <>
    {BANK_IDS.map((bank, index) => <Rack key={bank} index={index} bank={bank} level={run.levels[bank]}
      installed={run.installed.includes(bank)} linked={run.links.includes(bank)} pouring={run.pouring === bank}
      jug={run.pouring === bank ? run.jug : 0} readyToPour={canPour(run, 'porcelain', bank)} {...{ amps, view, operate, quality, reduced }} />)}
    <group position={[-1.78,LAB_Y+1.27,0.52]} rotation-y={Math.PI} name="Electrolyte shelf">
      <WoodBlock at={[0,-0.018,0]} size={[1.42,0.036,0.30]} quality={quality} />
      {[-0.55,0.55].map(x => <Piece key={x} at={[x,-0.205,0]} size={[0.036,0.37,0.05]} color="#765639" />)}
      <ChargingVessels run={run} design="porcelain" prepare={operate} {...{ quality, reduced }} />
      {!run.pouring && <group position-x={-0.35}><ChargingJug level={run.jug} quality={quality}
        draw={canDraw(run,'porcelain') ? () => operate({ type:'draw' }) : undefined} /></group>}
    </group>
    {seriesLeads.map((curve, i) => <group key={i}><mesh name="Copper battery lead"><tubeGeometry args={[curve, curve.points.length * 8, 0.006, 8, false]} />
      <meshStandardMaterial color="#a16a48" roughness={0.45} metalness={0.55} /></mesh>
      {trace && amps > 0 && <CurrentTrace curve={curve} reverse={i === 1 || i === 2 || i === 4} radius={0.01} {...{ amps, quality, reduced }} />}
    </group>)}
  </>
}
