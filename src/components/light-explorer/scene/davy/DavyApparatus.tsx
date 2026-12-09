import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Group, Vector3 } from 'three'
import type { Inspection } from '@/data/davy-era'
import type { EffectiveQuality } from '@/lib/explorer-store'
import { RISE } from './davy-layout'
import { hotColor, type DavyControls, type DavyRun } from './davy-simulation'
import type { WalkInput } from './DavyNavigation'
import { Piece, Pick, type Vec } from './DavyParts'
import { DavyBattery } from './DavyBattery'
import { DavyBench } from './DavyBench'
import { SpecimenTray } from './DavySpecimen'
import { Plaque } from './DavyPlaque'

// The two leads descend to floor level at the doorway and return to the desk.
const leads = [
  [[-1.22,1.15,-7.79],[-1.43,1.02,-7.81],[-1.48,0.06,-7.81],[-1.36,0.018,-8.36],[2.32,0.018,-8.36],[2.54,0.018,-7.96],[2.54,0.018,-3.05],[-1.45,0.018,-2.85],[-1.68,0.12,-2.61],[-1.69,0.96,-2.54],[-1.55,0.99,-2.39],[-0.37,1.00,-2.25],[-0.20,1.056,-2.15],[-0.074,1.087,-2.12]],
  [[-1.224,1.15,-7.34],[-1.43,1.0,-7.32],[-1.46,0.06,-7.31],[-1.36,0.026,-7.0],[1.73,0.026,-7.0],[2.65,0.026,-7.12],[2.65,0.026,-3.05],[1.72,0.026,-2.85],[1.68,0.15,-2.59],[1.68,0.97,-2.52],[1.49,0.99,-2.4],[0.60,0.99,-2.37],[0.34,1.067,-2.29],[0.28,1.134,-2.18]],
  [[0.28,1.134,-2.015],[0.22,1.068,-1.97],[0.14,1.060,-1.99],[0.074,1.087,-2.12]],
].map((points) => new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))))
function Particles({ at, color, count, bubbles }: { at: Vec; color: string; count: number; bubbles?: boolean }) {
  const parent = useRef<Group>(null)
  useFrame(({ clock }) => {
    parent.current?.children.forEach((child, i) => {
      const f = (clock.elapsedTime * (bubbles ? 0.8 : 2.1) + i * 0.618) % 1
      const a = i * 2.399
      child.position.set(bubbles ? Math.sin(a) * 0.42 : Math.cos(a) * f * 0.13, bubbles ? f * 0.025 : Math.sin(f * Math.PI) * 0.12, bubbles ? Math.cos(a) * 0.055 : Math.sin(a) * f * 0.09)
      child.scale.setScalar((1 - f * 0.7) * (bubbles ? 0.004 : 0.003))
    })
  })
  return <group ref={parent} position={at}>{Array.from({ length: count }, (_, i) => <mesh key={i}><sphereGeometry args={[1, 5, 4]} /><meshBasicMaterial color={color} /></mesh>)}</group>
}
export function DavyApparatus({ run, inspection, quality, reduced, input, controls, onMiss, onFolio }: {
  run: DavyRun; inspection: Inspection; quality: EffectiveQuality; reduced: boolean; input: RefObject<WalkInput>
  controls: DavyControls; onMiss: () => void; onFolio: () => void
}) {
  const moving = quality !== 'low' && !reduced
  const spark = run.specimen === 'charcoal' ? run.spent && run.contactAge < 0.17
    : run.temperature > 1000 && (run.spent ? run.contactAge < 0.20 : run.specimen !== 'platinum')
  const sampleY = inspection === 'Disassemble' ? 1.451 : 1.171
  const sparkX = run.specimen === 'steel' ? 0.048 : 0
  const sparkZ = run.specimen === 'copper' ? -2.092 : -2.12
  return <>
    <DavyBattery run={run} controls={controls} inspection={inspection} reduced={reduced} />
    {moving && run.closed && <Particles at={[-0.67, 1.132, -7.415]} color="#cedbc1" count={quality === 'high' ? 12 : 5} bubbles />}
    <SpecimenTray specimen={run.specimen && !run.seated ? run.specimen : null} choose={controls.choose} reduced={reduced} />
    <DavyBench run={run} inspection={inspection} reduced={reduced} controls={controls} input={input} onMiss={onMiss} />
    <Plaque text="Galvanic electricity" width={0.85} at={[0, 0.87, -1.55]} />
    {moving && spark && <Particles at={[sparkX, sampleY, sparkZ]} color={run.specimen === 'copper' ? '#94e774' : '#fff1c2'} count={quality === 'high' ? 12 : 5} />}
    {run.temperature > 900 && <pointLight position={[sparkX, sampleY + 0.035, sparkZ]} color={hotColor(run.temperature)} intensity={(run.temperature - 900) / 9000} distance={0.6} />}
    <group position={[-3.7, -RISE + 1.0, -16.6]}>
      <Piece at={[0, 0, 0]} size={[0.59, 0.055, 0.41]} color="#664732" />
      {[-1, 1].map((s) => <group key={s} position={[s * 0.138, 0.052, 0]} rotation={[0, 0, s * -0.08]}>
        <Piece at={[0, 0, 0]} size={[0.275, 0.027, 0.38]} color="#edddb5" />
        {Array.from({ length: 8 }, (_, i) => <Piece key={i} at={[0, 0.015, -0.12 + 0.031 * i]} size={[0.195, 0.002, 0.004]} color="#806c56" />)}
      </group>)}
      <Pick name="Lecture folio" at={[0, 0.06, 0]} size={[0.62, 0.12, 0.44]} operate={onFolio} />
    </group>
    {leads.map((curve, i) => <mesh key={i}><tubeGeometry args={[curve, curve.points.length * 7, 0.0055, 7, false]} />
      <meshStandardMaterial color={i === 1 ? '#987153' : '#795642'} metalness={0.44} roughness={0.46} /></mesh>)}
  </>
}
