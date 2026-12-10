import { useFrame } from '@react-three/fiber'
import { memo, useRef } from 'react'
import type { Group } from 'three'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Cable } from '../demoleyns/CheltenhamWorkshop'
import { GeisslerTubeRig } from './GeisslerTubeRig'
import { cellPosition, TUBE_X, TUBE_Y } from './geissler-layout'
import { regime, type Inspection, type Magnet, type Trial } from './geissler-simulation'

const Coil = memo(function Coil({ powered, spark, reduced }: { powered: boolean; spark: boolean; reduced: boolean }) {
  const hammer = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (hammer.current) hammer.current.rotation.z = powered && !reduced ? 0.13 * Math.sin(clock.elapsedTime * 25) : 0
  })
  return <group name="Ruhmkorff induction coil">
    <Piece at={[0, 0.048, 0]} size={[0.87, 0.096, 0.49]} color="#65513d" />
    <mesh position={[0, 0.235, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.135, 0.135, 0.51, 28]} />
      <meshStandardMaterial color="#624336" roughness={0.59} /></mesh>
    {Array.from({ length: 25 }, (_, i) => <mesh key={i} position={[-0.24 + i * 0.02, 0.235, 0]} rotation-y={Math.PI / 2}>
      <torusGeometry args={[0.134, 0.006, 6, 24]} /><meshStandardMaterial color="#44352c" /></mesh>)}
    {[-1, 1].map(side => <group key={side}>
      <Piece at={[side * 0.27, 0.24, 0]} size={[0.032, 0.31, 0.32]} color="#594632" />
      <Pin at={[side * 0.27, 0.43, 0]} radius={0.02} height={0.17} />
      <Piece at={[side * 0.145, 0.49, 0]} size={[0.24, 0.012, 0.014]} color="#b09361" metal={0.6} />
    </group>)}
    {spark && <Cable radius={0.003} color="#decfff" points={[[-0.026, 0.49, 0], [-0.009, 0.498, 0], [0.005, 0.482, 0], [0.026, 0.49, 0]]} />}
    <group ref={hammer} position={[0.32, 0.10, 0.12]}><Piece at={[0, 0.075, 0]} size={[0.014, 0.16, 0.033]} color="#8d938b" metal={0.5} />
      <Piece at={[-0.016, 0.15, 0]} size={[0.063, 0.038, 0.045]} color="#aca998" /></group>
    <group position={[-0.03, 0.115, 0.20]} rotation-z={powered ? 0 : -0.38}>
      <Piece at={[0.04, 0.015, 0]} size={[0.16, 0.018, 0.025]} color="#aa8b58" metal={0.5} />
      <Pin at={[0.12, 0.04, 0]} height={0.055} radius={0.016} color="#4e392a" />
    </group>
  </group>
})
function MagnetRig({ pole, cathode }: { pole: Magnet; cathode: number }) {
  const engaged = pole !== 'off', z = engaged ? 0 : -0.22
  return <group position={[TUBE_X + cathode * 0.14, 0, z]} name="Horseshoe electromagnet">
    <Piece at={[0, 0.05, 0]} size={[0.16, 0.10, 0.24]} color="#423e3a" metal={0.45} />
    {[-1, 1].map(side => <group key={side} position-z={side * 0.094}>
      <Pin at={[0, 0.17, 0]} radius={0.033} height={0.26} color="#625e55" />
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position-y={0.11 + i * 0.015} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.037, 0.008, 6, 16]} /><meshStandardMaterial color="#945f41" roughness={0.53} /></mesh>)}
      <Piece at={[0, 0.289, -side * 0.018]} size={[0.066, 0.044, 0.075]} color="#827f74" metal={0.65} />
    </group>)}
  </group>
}
const CellBank = memo(function CellBank({ cells, battery }: Pick<Trial, 'cells' | 'battery'>) {
  const tap = cellPosition(cells - 1)
  return <>
    {Array.from({ length: 6 }, (_, i) => {
      const { x, z } = cellPosition(i)
      const next = cellPosition(Math.min(5, i + 1))
      return <group key={i} position={[x, 0, z]}>
        <Pin at={[0, 0.13, 0]} radius={0.071} height={0.25} color="#ae9680" />
        <Pin at={[0, 0.256, 0]} radius={0.061} height={0.012} color="#867d55" />
        <Pin at={[0.015, 0.267, 0]} radius={0.025} height={0.065} color={battery === 'Grove' ? '#b1b3b2' : '#3d3b39'} />
        <Pin at={[-0.035, 0.28, 0]} radius={0.009} height={0.07} />
        {i + 1 < cells && <Cable color="#a18454" radius={0.005} points={[
          [0.015, 0.30, 0], [0.015, 0.327, 0], [next.x - x - 0.035, 0.327, next.z - z], [next.x - x - 0.035, 0.308, next.z - z]]} />}
      </group>
    })}
    <Cable radius={0.007} color="#64533e" points={[[-1.475, 0.31, -0.12], [-1.50, 0.10, -0.27], [-0.56, 0.04, -0.25], [-0.29, 0.12, -0.17]]} />
    <Cable radius={0.007} color="#80583e" points={[[tap.x + 0.015, 0.30, tap.z], [tap.x + 0.10, 0.10, 0.24], [-0.55, 0.04, 0.27], [0.08, 0.13, 0.20]]} />
    {[-1, 1].map(side => <Cable key={side} radius={0.006} color="#5b4638" points={[[side * 0.27, 0.44, 0], [side * 0.3, 0.12, -0.12], [TUBE_X + side * 0.23, 0.08, -0.13], [TUBE_X + side * 0.218, TUBE_Y, 0]]} />)}
  </>
})
export function RuhmkorffBench({ run, reduced }: { run: Trial; reduced: boolean }) {
  return <>
    <CellBank cells={run.cells} battery={run.battery} />
    <Coil powered={run.powered} spark={regime(run) === 'spark'} reduced={reduced} />
    <MagnetRig pole={run.magnet} cathode={run.reversed ? 1 : -1} />
    <group position-x={TUBE_X}><GeisslerTubeRig run={run} reduced={reduced} inspection="Assembly" /></group>
    <group position={[1.22, 0, 0.02]} name="Prism spectroscope">
      <Pin at={[0, 0.03, 0]} radius={0.115} height={0.055} /><Pin at={[0, 0.175, 0]} radius={0.024} height={0.26} />
      <Pin at={[0, 0.292, 0]} radius={0.095} height={0.028} color="#655d4b" />
      <mesh position-y={0.346} rotation-y={0.34}><cylinderGeometry args={[0.063, 0.063, 0.092, 3]} />
        <meshPhysicalMaterial color="#c6dcdc" transparent opacity={0.66} roughness={0.12} clearcoat={1} /></mesh>
      <group position={[-0.127, 0.347, 0]} rotation-z={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.021} height={0.14} /></group>
      <group position={[0.14, 0.347, 0.067]} rotation-y={-0.49}><group rotation-z={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.023} height={0.21} /></group></group>
    </group>
    <Plaque at={[-1.25, 0.068, 0.32]} width={0.45} text={run.cells + ' · ' + run.battery} />
    <Plaque at={[0, 0.052, 0.26]} width={0.44} text="Ruhmkorff" />
    <Plaque at={[TUBE_X, 0.045, 0.22]} width={0.50} text={run.reversed ? 'Positives Licht  ·  Negatives Licht' : 'Negatives Licht  ·  Positives Licht'} />
  </>
}

export function GlassBench({ run, inspection, tubeMounted }: { run: Trial; inspection: Inspection; tubeMounted: boolean }) {
  return <>
    <Piece at={[0, 0.025, 0]} size={[0.65, 0.05, 0.22]} color="#71543b" />
    {tubeMounted && <GeisslerTubeRig run={run} inspection={inspection} reduced />}
    <group position={[-0.78, 0.07, 0]}>
      <Pin at={[0, 0.03, 0]} radius={0.09} height={0.055} />
      <Pin at={[0, 0.12, 0]} radius={0.018} height={0.14} />
      <mesh position={[0.06, 0.2, 0]} rotation-z={-0.8}><cylinderGeometry args={[0.009, 0.018, 0.17, 12]} /><meshStandardMaterial color="#b58e58" /></mesh>
    </group>
    {[-1, 0, 1].map(i => <Piece key={i} at={[0.66, 0.025, i * 0.052]} size={[0.47, 0.009, 0.012]} color={i ? '#b9b9b4' : '#a27558'} metal={0.5} />)}
  </>
}
