import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { Piece, Pin, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Cable } from '../demoleyns/CheltenhamWorkshop'
import { Cells, MirrorMeter, NotebookPage, WireBench } from '../regulator/RegulatorApparatus'
import { liveRun, mirrorSpot, notebookRows, notebookTime, type Run } from './cotton-model'
import { baked, replaying, type Study } from './cotton-study'

const wood = '#705139', brass = '#b08d57', platinum = '#c8c9c3', copper = '#b86f3b', carbon = '#322e29'
function GlassTube({ at, radius, height }: { at: Vec; radius: number; height: number }) {
  return <mesh position={at} renderOrder={1}><cylinderGeometry args={[radius, radius, height, 20, 1, true]} />
    <meshStandardMaterial color="#a9d1cb" transparent opacity={0.30} roughness={0.17} depthWrite={false} /></mesh>
}
function Envelope({ at, size }: { at: Vec; size: Vec }) {
  return <mesh position={at} scale={size} renderOrder={1}><sphereGeometry args={[1, 28, 18]} />
    <meshStandardMaterial color="#b6d8cd" transparent opacity={0.25} roughness={0.16} depthWrite={false} /></mesh>
}
function Lamp({ filament = true, sealed = false, run }: { filament?: boolean; sealed?: boolean; run?: Run }) {
  const lit = run && liveRun(run), boosted = run?.phase === 'boosted'
  const broken = run?.phase === 'oxidized'
  return <group name="Blown globe and straight thread">
    <Pin at={[0, 0.041, 0]} radius={0.16} height={0.082} color={wood} />
    <GlassTube at={[0, 0.115, 0]} radius={0.068} height={0.12} />
    <Envelope at={[0, 0.39, 0]} size={[0.225, 0.28, 0.22]} />
    <GlassTube at={[0, sealed ? 0.676 : 0.72, 0]} radius={sealed ? 0.014 : 0.022} height={sealed ? 0.034 : 0.14} />
    {filament && <>{[-1, 1].map(side => <Cable key={side} points={[[side * 0.076, 0.036, 0.11],
      [side * 0.036, 0.12, 0], [side * 0.061, 0.27, 0], [side * 0.095, 0.45, 0]]} color={platinum} radius={0.006} />)}
      <group position-y={0.45}>{(broken ? [-0.064, 0.064] : [0]).map(x => <mesh key={x} position-x={x} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.005, 0.005, broken ? 0.062 : 0.19, 10]} />
        <meshStandardMaterial color={lit ? '#ffdc85' : carbon} emissive="#ffae4c" emissiveIntensity={lit ? (boosted ? 4 : 1.6) : 0} />
      </mesh>)}</group></>}
    {run?.phase === 'cracked' && <group name="Fracture in the glass">
      <Cable points={[[-0.15, 0.55, 0.12], [-0.074, 0.49, 0.192], [-0.099, 0.45, 0.191], [0.018, 0.38, 0.222], [-0.01, 0.29, 0.209], [0.079, 0.24, 0.163]]} color="#553e34" radius={0.006} />
      <Cable points={[[0.018, 0.38, 0.222], [0.10, 0.37, 0.196], [0.159, 0.40, 0.155]]} color="#674f40" radius={0.004} />
    </group>}
  </group>
}

export const MountBench = memo(function MountBench({ post, mount, checked, closed }: {
  post: Study['post']; mount: Study['mount']; checked: boolean; closed: boolean
}) {
  return <><WireBench post={post} showSounder={false} slip={post.cut && !checked && post.fastener === 'thumb'} />
    <group position={[0.98, 0.019, 0.015]} name="Coats thread and platinum wires">
      <Pin at={[0, 0.134, -0.19]} radius={0.091} height={0.20} color="#e9dfc7" />
      {[0.035, 0.24].map(y => <Pin key={y} at={[0, y, -0.19]} radius={0.112} height={0.023} color={wood} />)}
      <Piece at={[0, 0.03, 0.10]} size={[0.47, 0.06, 0.23]} color="#84715b" />
      {!closed && <>{[-1, 1].map(side => {
        const fastened = mount === 'mounted' || (side === -1 && mount === 'platinumA')
        return <group key={side} position-x={side * 0.153}>
        <Pin at={[0, 0.084, 0.1]} radius={0.024} height={0.055} color={brass} />
        <Cable points={[[side * 0.04, 0.062, 0.175], [0, 0.11, 0.10], [fastened ? 0 : side * 0.034, 0.11, 0.08]]}
          radius={0.007} color={platinum} /></group>})}
        {mount !== 'spool' && <Piece at={[0, 0.111, 0.08]} size={[0.306, 0.012, 0.012]} color="#f2e9ca" />}</>}
      <Plaque at={[0, 0.017, 0.28]} tilt={-Math.PI / 2} width={0.39} text="COATS · No. 24" />
    </group></>
})
function Burner({ x, on }: { x: number; on: boolean }) {
  return <group position-x={x}><Pin at={[0, 0.043, 0]} radius={0.12} height={0.085} color={wood} />
    <Pin at={[0, 0.146, 0]} radius={0.041} height={0.12} color={brass} />
    {on && <mesh position-y={0.259}><coneGeometry args={[0.039, 0.145, 12]} />
      <meshBasicMaterial color="#f3b55c" transparent opacity={0.88} /></mesh>}</group>
}
export function BakeBench({ study: s }: { study: Study }) {
  const sample = s.replay?.specimen, failed = sample && sample !== 'staged' && !replaying(s)
  const straight = sample === 'oil' || sample === 'staged' || !sample
  const open = !s.chamberClosed || baked(s)
  return <group name="Closed chamber and flame-heated glass tube">
    <Burner x={-0.53} on={s.holdLeft > 0} />
    <group position={[-0.53, 0.34, 0]}>
      {[-1, 1].map(side => <Pin key={side} at={[side * 0.23, -0.16, 0]} radius={0.024} height={0.32} color={brass} />)}
      <mesh><cylinderGeometry args={[0.24, 0.17, 0.23, 24, 1, true]} /><meshStandardMaterial color="#a18c72" side={2} /></mesh>
      <Pin at={[0, -0.10, 0]} radius={0.18} height={0.028} color="#77624c" />
      <Pin at={[open ? -0.28 : 0, open ? -0.28 : 0.135, open ? 0.13 : 0]} radius={0.25} height={0.039} color="#c0a68a" />
      {baked(s) && s.globe === 'empty' && <Piece at={[0, 0.116, 0]} size={[0.32, 0.012, 0.012]} color={carbon} />}
    </group>
    <Burner x={0.48} on={replaying(s)} />
    <group position={[0.48, 0.39, 0]} name="Closed glass comparison tube">
      <group rotation-z={Math.PI / 2}><GlassTube at={[0, 0, 0]} radius={0.104} height={0.83} />
        {[-0.425, 0.425].map(y => <Pin key={y} at={[0, y, 0]} radius={0.105} height={0.034} color="#826b4c" />)}</group>
      {[-1, 1].map(side => <group key={side}>
        <Pin at={[side * 0.32, -0.24, 0]} radius={0.019} height={0.30} />
        {straight ? <Piece at={[side * (failed ? 0.127 : 0.093), 0, 0]} size={[0.19, 0.019, 0.018]} color={carbon} /> :
          [0, 1, 2].map(i => <mesh key={i} position={[side * (0.047 + i * 0.059 + (failed ? 0.042 : 0)), 0, 0]} rotation-y={1.44}>
            <torusGeometry args={[0.052, 0.012, 6, 16]} /><meshStandardMaterial color={sample === 'clay' ? '#ac8d70' : carbon} /></mesh>)}
      </group>)}
      {sample === 'paper' && !failed && <group rotation-z={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.038} height={0.39} color="#dacbab" /></group>}
      {sample === 'oil' && (failed || (s.replay?.elapsed ?? 0) > 0) && <group name="Yellow oil and white smoke">
        <mesh position={[0.07, -0.074, 0.032]} scale={[0.19, 0.016, 0.048]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#caa333" /></mesh>
        {[-0.23, -0.08, 0.08, 0.23].map((x, i) => <mesh key={x} position={[x, 0.028, 0.014]} scale={[0.09, 0.055 + i * 0.004, 0.063]}>
          <sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#f8f4e9" transparent opacity={0.35} depthWrite={false} /></mesh>)}
      </group>}
    </group>
    <Plaque at={[-0.52, 0.015, 0.33]} width={0.73} tilt={-Math.PI / 2} text="COTTON · CLOSED CHAMBER" />
    <Plaque at={[0.49, 0.015, 0.33]} width={0.72} tilt={-Math.PI / 2} text="21 OCT · GLASS TUBE" />
  </group>
}
function FallTube({ x, active, reduced, sparse }: { x: number; active: boolean; reduced: boolean; sparse: boolean }) {
  const drops = useRef<Group>(null)
  const spacing = sparse ? 0.24 : 0.12
  useFrame(({ clock }) => { if (active && !reduced && drops.current) drops.current.position.y = -(clock.elapsedTime * 0.53 % spacing) })
  return <group position-x={x}><GlassTube at={[0, 0.68, 0]} radius={0.032} height={0.98} />
    <Envelope at={[0, 1.20, 0]} size={[0.096, 0.12, 0.096]} />
    {active && <group ref={drops}>{Array.from({ length: sparse ? 3 : 7 }, (_, i) =>
      <mesh key={i} position={[0, 0.45 + i * spacing, 0]} scale={[0.017, 0.025, 0.017]}>
        <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#c4d0ce" metalness={0.48} roughness={0.22} /></mesh>)}</group>}
  </group>
}
export function PumpRack({ globe, transferred, reduced, sparse }: { globe: Study['globe']; transferred: boolean; reduced: boolean; sparse: boolean }) {
  return <group name="Bellows table and combined Geissler–Sprengel apparatus">
    <group position={[-1.02, -0.26, 0.06]} rotation-z={-0.1}>
      <Piece at={[0, 0, 0]} size={[0.62, 0.19, 0.46]} color="#78503d" />
      {[-0.103, 0.103].map(y => <Piece key={y} at={[0, y, 0]} size={[0.70, 0.04, 0.48]} color={wood} />)}
      <Pin at={[0.36, 0.02, 0]} radius={0.045} height={0.18} /></group>
    <Burner x={-1.04} on={globe === 'sprengel'} />
    {!transferred && <group position-x={-0.52}><Lamp filament={globe !== 'empty'} sealed={globe === 'sealed'} /></group>}
    <group position={[0.46, 0, -0.06]}>
      <Piece at={[0, 0.045, 0]} size={[1.05, 0.09, 0.52]} color={wood} />
      {[-0.46, 0.46].map(x => <Piece key={x} at={[x, 0.74, -0.10]} size={[0.059, 1.40, 0.07]} color={wood} />)}
      <Piece at={[0, 1.36, -0.10]} size={[1.01, 0.07, 0.078]} color={wood} />
      <Envelope at={[-0.29, 0.79, 0]} size={[0.105, 0.17, 0.105]} />
      <GlassTube at={[-0.29, 0.41, 0]} radius={0.035} height={0.48} />
      <Envelope at={[-0.04, globe === 'roughing' ? 0.81 : 0.42, 0]} size={[0.094, 0.124, 0.094]} />
      <Cable points={[[-0.29, 0.22, 0], [-0.27, 0.14, 0], [-0.06, 0.14, 0], [-0.04, globe === 'roughing' ? 0.75 : 0.37, 0]]} radius={0.021} color="#778078" />
      {[0.15, 0.31].map(x => <FallTube key={x} x={x} active={globe === 'sprengel'} reduced={reduced} sparse={sparse} />)}
      <Pin at={[0.22, 0.16, 0]} radius={0.15} height={0.095} color="#91a3a0" />
      {globe !== 'empty' && globe !== 'sealed' && !transferred && <Cable points={[[-0.98, 0.77, 0.06], [-0.98, 0.93, 0.06], [-0.29, 1.0, 0], [0.18, 1.11, 0]]} radius={0.018} color="#97b9b0" />}
    </group>
    <Plaque at={[0.46, 0.016, 0.32]} width={0.96} tilt={-Math.PI / 2} text="GEISSLER  ·  SPRENGEL" />
  </group>
}
export function BatteryStand({ study: s }: { study: Study }) {
  const lines = notebookRows(s.run, s.post).slice(-6).map(r => notebookTime(r.hours).padEnd(12) + (r.ohms === null ? '—' : r.ohms.toFixed(1))).join('\n')
  const comparison = s.cells === 9 && s.observed.includes('staged')
  const fitted = s.connected && (comparison || s.globe !== 'empty')
  return <group name="Carbon cells, Thomson mirror and Batchelor’s notebook">
    <group position-x={-0.23}><Cells count={s.cells} bunsen={false} /></group>
    {s.run.boostAt !== null && <group position={[-1.09, 0.14, -0.33]}><Piece at={[0, 0, 0]} size={[0.72, 0.27, 0.19]} color={wood} />
      <Plaque at={[0, 0.045, 0.10]} width={0.53} text="EXTRA CELLS" /></group>}
    <group position-x={-0.22}>{fitted && <Lamp run={s.run} sealed={comparison || s.globe === 'sealed'} />}</group>
    {s.connected && [-1, 1].map(side => <Cable key={side} points={[[-0.78, 0.33, side * 0.08], [-0.68, 0.10, side * 0.12],
      [-0.54, 0.02, 0.23 + side * 0.033], [-0.22 + side * 0.076, 0.036, 0.11]]} color={copper} radius={0.011} />)}
    <group position={[0.42, 0, -0.05]}><MirrorMeter spot={mirrorSpot(s.run, s.post)} /></group>
    <group position={[0.85, 0.005, 0.19]}><NotebookPage columns="Time           Ω" lines={lines} /></group>
  </group>
}
