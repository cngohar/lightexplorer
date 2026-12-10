import type { RefObject } from 'react'
import { CatmullRomCurve3, Vector3 } from 'three'
import type { Inspection } from '@/data/davy-era'
import type { EffectiveQuality } from '@/lib/explorer-store'
import { DavyFolio } from './DavyFolio'
import { currentAmps, hotColor, type DavyControls, type DavyRun } from './davy-simulation'
import type { WalkInput } from './DavyNavigation'
import { CurrentTrace, HotSpecks } from '../voltaic/VoltaicParticles'
import { Glow } from '../voltaic/VoltaicParts'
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
export function DavyApparatus({ run, inspection, quality, reduced, slowMotion, input, work, controls, onMiss, onFolio }: {
  run: DavyRun; inspection: Inspection; quality: EffectiveQuality; reduced: boolean; input: RefObject<WalkInput>
  work: WalkInput['work']; slowMotion: boolean; controls: DavyControls; onMiss: () => void; onFolio: () => void
}) {
  const moving = quality !== 'low' && !reduced
  const amps = currentAmps(run)
  const spark = run.spent ? run.contactAge < 0.48 : run.closed && run.temperature > 1000 && run.specimen !== 'platinum'
  const sampleY = inspection === 'Disassemble' ? 1.451 : 1.171
  const sparkX = run.specimen === 'steel' ? 0.048 : 0
  const sparkZ = run.specimen === 'copper' ? -2.092 : -2.12
  const heat = Math.min(1, Math.max(0, (run.temperature - 780) / 1100))
  return <>
    <DavyBattery {...{ work, run, controls, inspection, quality, reduced }} />
    <SpecimenTray specimen={run.specimen && !run.seated ? run.specimen : null} choose={controls.choose} {...{ quality, reduced }} />
    <DavyBench {...{ run, inspection, quality, reduced, controls, input, onMiss }} />
    <Plaque text="Galvanic electricity" width={0.85} at={[0, 0.87, -1.55]} />
    {moving && spark && <HotSpecks key={run.spent ? 'fusion' : 'burning'} at={[sparkX, sampleY, sparkZ]} quality={quality}
      floor={-0.11} rate={slowMotion ? 0.25 : 1} burst={run.spent} halfWidth={run.specimen === 'copper' ? 0.028 : 0}
      color={run.specimen === 'copper' ? '#aaf983' : '#fff1c2'} />}
    {heat > 0 && <Glow at={[sparkX, sampleY, sparkZ]} width={0.07 + heat * 0.10} height={0.05 + heat * 0.10}
      opacity={heat * 0.60} color={hotColor(run.temperature)} />}
    {run.temperature > 900 && <pointLight position={[sparkX, sampleY + 0.035, sparkZ]} color={hotColor(run.temperature)} intensity={(run.temperature - 900) / 9000} distance={0.6} />}
    <DavyFolio open={onFolio} />
    {leads.map((curve, i) => <group key={i}><mesh><tubeGeometry args={[curve, curve.points.length * 7, 0.0055, 7, false]} />
      <meshStandardMaterial color={i === 1 ? '#987153' : '#795642'} metalness={0.44} roughness={0.46} /></mesh>
      {inspection === 'Cutaway' && amps > 0 && <CurrentTrace {...{ curve, amps, quality, reduced }} reverse={i === 0} radius={0.009} />}
    </group>)}
  </>
}
