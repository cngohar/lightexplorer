import { memo } from 'react'
import { CELL_COUNT, PLATE_SIDE_M } from '@/data/lindsay-era'
import { Piece, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { woodTexture } from '../tungsten/period-textures'
import type { LindsayRun } from './lindsay-simulation'

export const INSPECTIONS = ['Assembly', 'Cutaway', 'Disassembly', 'X-Ray'] as const
export type Inspection = typeof INSPECTIONS[number]

export function Timber({ at, size, pale = false, opacity = 1 }: { at: Vec; size: Vec; pale?: boolean; opacity?: number }) {
  const grain = pale ? woodTexture('#a07c53', '#795b3b', 32) : woodTexture('#73553d', '#493322', 14)
  return <mesh position={at} castShadow={opacity === 1} receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial map={grain} roughness={0.82} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />
  </mesh>
}

const CELL_POSITIONS = Array.from({ length: CELL_COUNT }, (_, i) => (i - (CELL_COUNT - 1) / 2) * 0.07)

export const LindsayBattery = memo(function LindsayBattery({ plates, charged, link, view }: Pick<LindsayRun, 'plates' | 'charged' | 'link'> & { view: Inspection }) {
  const exploded = view === 'Disassembly', xray = view === 'X-Ray'
  const shellOpacity = xray ? 0.14 : 1
  const lift = exploded ? 0.1 : 0
  return <group name="Pine battery chest">
    <Timber at={[0, 0.022, 0]} size={[0.56, 0.044, 0.249]} pale />
    <Timber at={[0, 0.080, -0.113]} size={[0.56, 0.12, 0.019]} pale opacity={shellOpacity} />
    {[-1, 1].map((side) => <Timber key={side} at={[side * 0.268, 0.08, 0]} size={[0.022, 0.12, 0.23]} pale opacity={shellOpacity} />)}
    {view !== 'Cutaway' && <Timber at={[0, 0.074, exploded ? 0.207 : 0.113]} size={[0.56, 0.105, 0.018]} pale opacity={shellOpacity} />}
    <group position={[0, exploded ? 0.24 : 0.147, -0.122]} rotation-x={-0.22}>
      <Timber at={[0, 0.117, 0]} size={[0.56, 0.234, 0.021]} pale opacity={shellOpacity} />
      <Plaque text="VOLTAIC MODEL" at={[0, 0.138, 0.014]} width={0.34} />
      {[-0.185, 0.185].map((x) => <Piece key={x} at={[x, 0.025, 0.015]} size={[0.027, 0.052, 0.007]} color="#b69a54" metal={0.5} />)}
    </group>
    {[-1, 1].map((side) => <group key={side} position={[side * 0.21, 0.103, 0]}>
      <Pin at={[0, 0, 0]} radius={0.008} height={0.03} />
    </group>)}
    {CELL_POSITIONS.map((x, i) => <group key={x} position-x={x}>
      <mesh position-y={0.071}><cylinderGeometry args={[0.030, 0.027, 0.068, 12, 1, true, 0, view === 'Cutaway' ? Math.PI : Math.PI * 2]} />
        <meshStandardMaterial color="#94b4ac" transparent opacity={xray ? 0.15 : 0.4} depthWrite={false} side={2} /></mesh>
      {charged && <mesh position-y={0.064 + (exploded ? 0.026 : 0)}><cylinderGeometry args={[0.027, 0.024, 0.037, 12]} />
        <meshStandardMaterial color="#b9b885" transparent opacity={0.47} depthWrite={false} /></mesh>}
      {plates && [-1, 1].map((side) => <group key={side} position={[side * (exploded ? 0.014 : 0.009), 0.079 + lift, 0]}>
        <Piece at={[0, 0, 0]} size={[0.002, PLATE_SIDE_M, PLATE_SIDE_M]} color={side < 0 ? '#c67a50' : '#a7a9a1'} metal={0.5} />
        <Pin at={[0, 0.024, 0]} radius={0.0022} height={0.031} />
      </group>)}
      {link === 'series' && i < CELL_COUNT - 1 && <Piece at={[0.035, 0.118 + lift, 0]} size={[0.053, 0.004, 0.009]} color="#b88755" metal={0.56} />}
      {link === 'parallel' && [-1, 1].map((side) => <Piece key={side} at={[side * 0.009, 0.118 + lift, side * 0.022]} size={[0.006, 0.003, 0.048]} color="#bb864f" metal={0.52} />)}
    </group>)}
    {link === 'parallel' && [-1, 1].map((side) => <Piece key={side} at={[0, 0.117 + lift, side * 0.045]} size={[0.39, 0.004, 0.009]} color="#c79a5c" metal={0.55} />)}
    <Plaque text="1 INCH SQUARE  ·  1847 LETTER" at={[0, 0.009, 0.181]} width={0.30} tilt={-1.29} />
  </group>
})
