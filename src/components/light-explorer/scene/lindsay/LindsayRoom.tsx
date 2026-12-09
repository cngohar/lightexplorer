import { memo, type ReactNode } from 'react'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { BENCH_TOP, STATIONS, VISIT_ORDER, type StationId } from './lindsay-layout'
import { Timber } from './LindsayBattery'
import { OpenVolume, PrintedLeaf } from './LindsayReadingRail'

function Bench({ width, ledger = false }: { width: number; ledger?: boolean }) {
  return <group>
    {[-1, 1].map((side) => <group key={side} position-x={side * (width / 2 - 0.11)}>
      {[-0.32, 0.32].map((z) => <Timber key={z} at={[0, 0.40, z]} size={[0.082, 0.8, 0.087]} />)}
      <Timber at={[0, 0.18, 0]} size={[0.065, 0.065, 0.72]} />
    </group>)}
    <Timber at={[0, 0.70, 0.32]} size={[width - 0.14, 0.23, 0.065]} />
    {Array.from({ length: ledger ? 2 : 4 }, (_, i) => {
      const n = ledger ? 2 : 4, step = (width - 0.26) / n
      return <group key={i} position-x={step * (i + 0.5 - n / 2)}>
        <Timber at={[0, 0.713, 0.36]} size={[step - 0.026, 0.144, 0.015]} pale={ledger} />
        <mesh position={[0, 0.725, 0.382]}><sphereGeometry args={[0.019, 10, 8]} /><meshStandardMaterial color="#aa8a56" metalness={0.55} /></mesh>
      </group>
    })}
    <Timber at={[0, BENCH_TOP - 0.036, 0]} size={[width, 0.072, 0.93]} pale />
    {!ledger && <Piece at={[0, BENCH_TOP + 0.002, 0]} size={[width - 0.14, 0.004, 0.76]} color="#586154" />}
  </group>
}

function InkDesk() {
  return <group position-y={BENCH_TOP} name="Dundee ledger desk">
    <group position={[0, 0.079, 0.04]} rotation-x={-1.17}><OpenVolume width={0.54} kind="ledger" /></group>
    <group position={[0.39, 0, -0.12]}>
      <Pin at={[0, 0.033, 0]} radius={0.036} height={0.066} color="#334441" />
      <Pin at={[0, 0.075, 0]} radius={0.022} height={0.028} />
      <group rotation-z={-0.36}>
        <Pin at={[0, 0.145, 0]} radius={0.0028} height={0.18} color="#9e8053" />
        <mesh position={[0.003, 0.208, 0]} scale={[0.016, 0.080, 0.004]} rotation-z={-0.1}>
          <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#d8ccb2" /></mesh>
      </group>
    </group>
    <Plaque text="THE DUNDEE ADVERTISER" width={0.35} at={[0.04, 0.012, 0.31]} tilt={-1.30} />
  </group>
}

// These are the four exhibit worktables specified in the chapter plan.
export function AtTable({ id, children }: { id: StationId; children: ReactNode }) {
  const { at, yaw } = STATIONS[id]
  return <group position={[at.x, 0, at.z]} rotation-y={yaw}>{children}</group>
}

const ExhibitFurniture = memo(function ExhibitFurniture() {
  return <>{VISIT_ORDER.map(s => <AtTable key={s.id} id={s.id}>
    <Bench width={s.benchWidth} ledger={s.id === 'ledger'} />
    <group position={[s.benchWidth / 2 - 0.15, BENCH_TOP, -0.30]}>
      <Timber at={[0, 0.31, 0]} size={[0.043, 0.62, 0.043]} />
      <Piece at={[-0.17, 0.64, 0]} size={[0.68, 0.28, 0.045]} color="#344b42" />
      <Plaque text={s.number + '  ·  ' + s.label.toUpperCase()} at={[-0.17, 0.64, 0.026]} width={0.60} />
    </group>
    {s.id === 'ledger' && <><InkDesk /><group position={[-0.66, BENCH_TOP + 0.02, 0]} rotation-x={-1.50}><PrintedLeaf kind="broadside" width={0.31} height={0.4} /></group></>}
  </AtTable>)}</>
})

export const LindsayRoom = memo(function LindsayRoom({ station, select }: { station: StationId | null; select: (id: StationId) => void }) {
  return <group name="Visitor loop · four working stations">
    <ExhibitFurniture />
    {VISIT_ORDER.filter(s => s.id !== station).map(s => <AtTable key={s.id} id={s.id}>
      <mesh name={s.title} position-y={1.03} onClick={e => { e.stopPropagation(); if (e.delta <= 5) select(s.id) }}>
        <boxGeometry args={[s.benchWidth, 0.46, 0.93]} /><meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
      </mesh>
    </AtTable>)}
  </group>
})
