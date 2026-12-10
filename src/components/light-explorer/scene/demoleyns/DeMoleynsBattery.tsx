import { memo } from 'react'
import { DoubleSide } from 'three'
import { Piece, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Brass } from '../delarue/LondonStreet'
import type { Inspection } from '../delarue/DeLaRueTubeRig'
import { Cable } from './CheltenhamWorkshop'
import { cellPosition } from './demoleyns-layout'
import type { Battery, Cells } from './demoleyns-simulation'

const leads: Vec[][] = [
  [[0.94, 0.12, 0.18], [1.09, 0.08, 0.24], [1.26, 0.07, 0.16], [1.35, -0.08, 0.03]],
  [[0.94, 0.12, -0.14], [1.14, 0.08, -0.20], [1.25, 0.07, -0.17], [1.35, -0.08, -0.08]],
]

export const DeMoleynsBattery = memo(function DeMoleynsBattery({ battery, cells, assembled, connected, inspection }: {
  battery: Battery; cells: Cells; assembled: boolean; connected: boolean; inspection: Inspection
}) {
  const cut = inspection === 'Cutaway', ghost = inspection === 'X-ray', membrane = battery === 'membrane'
  return <group rotation-y={Math.PI} name="Sustaining voltaic bank">
    <Piece at={[-0.17, 0.025, 0]} size={[2.04, 0.05, 0.64]} color="#5a4737" />
    {Array.from({ length: 12 }, (_, i) => {
      const [x, , z] = cellPosition(i)
      const [nx, , nz] = cellPosition(i + 1)
      return <group key={i} position={[x, 0.052, z]}>
        <mesh position-y={0.105}>
          <cylinderGeometry args={[0.127, 0.115, 0.21, 18, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} />
          <meshStandardMaterial color={membrane ? '#a66443' : '#a6aaa3'} metalness={0.4} roughness={0.49}
            transparent={ghost} opacity={ghost ? 0.13 : 1} depthWrite={!ghost} side={DoubleSide} />
        </mesh>
        {assembled && <>
          <mesh position-y={0.12}>
            <cylinderGeometry args={[0.074, 0.069, 0.204, membrane ? 12 : 20]} />
            <meshStandardMaterial color={membrane ? '#d2bd91' : '#d8c8ab'} roughness={0.95}
              transparent={ghost} opacity={ghost ? 0.48 : 1} depthWrite={!ghost} />
          </mesh>
          <Piece at={[0, 0.158, 0]} size={[0.088, 0.25, 0.014]} color={membrane ? '#989d99' : '#c4c6bf'} metal={0.56} />
          <Brass at={[0.082, 0.217, 0]} radius={0.013} height={0.064} />
          {i < cells - 1 && <group position={[(nx - x) / 2, 0.263, (nz - z) / 2]} rotation-y={-Math.atan2(nz - z, nx - x)}>
            <Piece at={[0, 0, 0]} size={[Math.hypot(nx - x, nz - z), 0.014, 0.039]} color="#c6a45d" metal={0.6} />
          </group>}
        </>}
      </group>
    })}
    {[0.18, -0.14].map(z => <Pin key={z} at={[0.94, 0.089, z]} radius={0.028} height={0.17} />)}
    {connected && leads.map((points, i) => <Cable key={i} points={points} radius={0.021} />)}
    {!connected && <mesh rotation-x={Math.PI / 2} position={[1.11, 0.035, 0]}>
      <torusGeometry args={[0.13, 0.022, 8, 32]} /><meshStandardMaterial color="#3e352a" />
    </mesh>}
    <Plaque at={[-0.17, 0.045, 0.361]} width={1.16} text={membrane ? 'MULLINS  ·  SUSTAINING CELLS' : 'GROVE-TYPE POROUS POTS'} />
  </group>
})
