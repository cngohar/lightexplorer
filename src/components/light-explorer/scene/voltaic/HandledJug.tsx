import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, Mesh, Vector3 } from 'three'
import type { BankId } from '@/data/davy-arc-era'
import { JUG_HANDLE, JUG_LIP, type VisitorWork, type WorkSpot } from '../campus/visitor-work'
import { ChargingJug } from './ChargingVessels'
import type { DetailProps } from './apparatus-detail'
import { canPour, type BatteryCharge, type BatteryDesign } from './battery-charge'

export function useBatteryPour(work: VisitorWork, run: BatteryCharge, design: BatteryDesign, home: WorkSpot,
  target: (bank: BankId) => WorkSpot, start: (bank: BankId) => void, stop: () => void) {
  const current = useRef(run)
  useLayoutEffect(() => { current.current = run }, [run])
  return useCallback((bank: BankId) => {
    if (current.current.pouring === bank) { work.putDown(); return }
    if (!canPour(current.current, design, bank)) return
    work.pour({ home, target: target(bank), start: () => start(bank), stop,
      finished: () => current.current.jug === 0 || current.current.levels[bank] === 1 })
  }, [work, design, home, target, start, stop])
}

export function HandledJug({ work, home, level, surface, quality, draw }: {
  work: VisitorWork; home: WorkSpot; level: number; surface: number; quality: DetailProps['quality']; draw?: () => void
}) {
  const handle = useRef<Group>(null), stream = useRef<Mesh>(null)
  const lip = useMemo(() => new Vector3(), [])
  useFrame(() => {
    const pot = handle.current, flow = stream.current
    if (!pot || !flow) return
    pot.position.copy(work.held ? work.hand : home.hand)
    pot.rotation.set(0, (work.held ? work.yaw : home.yaw) + Math.PI / 2, work.held ? work.tilt : 0, 'YXZ')
    flow.visible = work.flowing
    if (flow.visible) {
      lip.copy(JUG_LIP).sub(JUG_HANDLE).applyQuaternion(pot.quaternion).add(pot.position)
      flow.position.set(lip.x, (lip.y + surface) / 2, lip.z)
      flow.scale.y = Math.max(0.001, lip.y - surface)
    }
  })
  return <>
    <group ref={handle} name="Jug handle" position={home.hand}>
      <group position={[-JUG_HANDLE.x, -JUG_HANDLE.y, -JUG_HANDLE.z]}>
        <ChargingJug {...{ level, quality, draw }} />
      </group>
    </group>
    <mesh ref={stream} name="Electrolyte stream" visible={false}>
      <cylinderGeometry args={[0.007, 0.010, 1, 8]} />
      <meshStandardMaterial color="#afd5c8" emissive="#79978c" emissiveIntensity={0.18} transparent opacity={0.88} roughness={0.18} />
    </mesh>
  </>
}
