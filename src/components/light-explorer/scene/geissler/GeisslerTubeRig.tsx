import { useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, Vector2, Vector3 } from 'three'
import { GASES } from '@/data/geissler-era'
import { Piece, Pin } from '../davy/DavyParts'
import { Cable } from '../demoleyns/CheltenhamWorkshop'
import { optics, type Geometry, type Inspection, type Trial } from './geissler-simulation'
import { TUBE_Y } from './geissler-layout'

const contour = (shape: Geometry) => {
  const waist = shape === 'capillary' ? 0.009 : 0.032
  return [[-0.2, 0.005], [-0.188, 0.008], [-0.18, 0.019], [-0.166, 0.031], [-0.145, 0.033],
    [-0.106, 0.033], [-0.081, waist], [0.081, waist], [0.106, 0.033], [0.145, 0.033],
    [0.166, 0.031], [0.18, 0.019], [0.188, 0.008], [0.2, 0.005]].map(([x, r]) => new Vector2(r, x))
}
function Light({ run, reduced }: { run: Trial; reduced: boolean }) {
  const { mode, glow, cathode, transverse, arch, wallShift, strata, intensity } = optics(run)
  const gas = GASES[run.gas], deep = mode === 'fluorescence', stream = mode === 'streamer'
  const phase = reduced ? 0 : run.phase
  const end = stream ? 0.15 : deep ? 0.045 : 0.092
  const streamerPhase = stream ? phase : 0
  const pointAt = (t: number) => new Vector3(-cathode * (0.15 - (0.15 + end) * t),
    Math.sin(t * Math.PI) * transverse * (run.geometry === 'capillary' ? 0.005 : 0.017), 0)
  const curve = useMemo(() => new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    return new Vector3(-cathode * (0.15 - (0.15 + end) * t),
      Math.sin(t * Math.PI) * transverse * (run.geometry === 'capillary' ? 0.005 : 0.017)
      + (stream ? 0.005 * Math.sin(4 * Math.PI * t + streamerPhase) : 0), 0)
  })), [cathode, end, transverse, run.geometry, stream, streamerPhase])
  const arc = useMemo(() => new CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => {
    const a = i * Math.PI / 14
    return new Vector3(cathode * (0.142 - 0.009 * Math.sin(a)), 0.004 + 0.019 * Math.sin(a), 0.025 * Math.cos(a))
  })), [cathode])
  if (!glow && !stream) return null
  return <group name="Discharge inside the glass">
    <mesh name="Positive light"><tubeGeometry args={[curve, 24, stream ? 0.0019 : run.geometry === 'capillary' ? 0.004 : 0.010, 9, false]} />
      <meshBasicMaterial color={gas.positive} toneMapped={false} transparent depthWrite={false}
        opacity={stream ? 0.6 + Math.sin(phase * 2) * 0.20 : Math.min(0.83, 0.17 + intensity * 0.41)} /></mesh>
    {Array.from({ length: strata }, (_, i) => {
      const t = (i + 0.55 + Math.sin(phase) * 0.12) / strata, p = pointAt(t)
      const r = run.geometry === 'capillary' && Math.abs(p.x) < 0.091 ? 0.0063 : 0.019
      return <mesh key={i} position={p} scale={[0.0055, r, r]}><sphereGeometry args={[1, 14, 9]} />
        <meshBasicMaterial color={gas.positive} toneMapped={false} transparent depthWrite={false} opacity={Math.min(0.91, 0.42 + intensity * 0.32)} /></mesh>
    })}
    {glow && (arch ? <mesh key="magnetic-arc" name="Negative light along magnetic curves"><tubeGeometry args={[arc, 20, 0.003, 8, false]} />
      <meshBasicMaterial color={gas.negative} toneMapped={false} /></mesh>
      : <mesh key="unfocused-glow" name="Negative light" position-x={cathode * 0.15} scale={[0.018, 0.023, 0.023]}><sphereGeometry args={[1, 18, 10]} />
        <meshBasicMaterial color={gas.negative} transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>)}
    {deep && <mesh name="Green fluorescence on ordinary glass" position={[cathode * 0.144, wallShift, Math.sqrt(0.030 ** 2 - wallShift ** 2)]}
      scale={[0.022, 0.010, 0.0026]} rotation-x={-wallShift * 26}><sphereGeometry args={[1, 20, 12]} />
      <meshBasicMaterial color="#9ee784" toneMapped={false} /></mesh>}
  </group>
}

export function GeisslerTubeRig({ run, inspection, reduced }: { run: Trial; inspection: Inspection; reduced: boolean }) {
  const points = useMemo(() => contour(run.geometry), [run.geometry])
  const xray = inspection === 'X-Ray'
  return <group name="40 cm discharge tube" position-y={TUBE_Y}>
    {[-1, 1].map((side, i) => <group key={side}>
      <Pin at={[side * 0.218, -TUBE_Y / 2, 0]} height={TUBE_Y - 0.015} radius={0.012} color="#896c40" />
      <Pin at={[side * 0.218, -TUBE_Y + 0.025, 0]} height={0.035} radius={0.036} />
      <Piece at={[side * 0.218, -0.009, 0]} size={[0.045, 0.031, 0.032]} color="#b4915b" metal={0.6} />
      <mesh rotation-z={Math.PI / 2} position-x={side * 0.174}><cylinderGeometry args={[0.0024, 0.0024, 0.103, 10]} />
        <meshStandardMaterial color={run.lead === 'platinum' ? '#c5c5be' : '#ad7956'} metalness={0.65} roughness={0.32} /></mesh>
      {run.deposit[i] > 0 && <mesh rotation-z={Math.PI / 2} position-x={side * 0.142}><cylinderGeometry args={[0.032, 0.032, 0.043, 28, 1, true]} />
        <meshStandardMaterial color="#302e39" transparent opacity={run.deposit[i]} depthWrite={false} /></mesh>}
    </group>)}
    <Light run={run} reduced={reduced} />
    <mesh rotation-z={-Math.PI / 2} renderOrder={2} name={inspection + ' glass envelope'}>
      <latheGeometry args={[points, xray ? 16 : 36, inspection === 'Cutaway' ? Math.PI / 2 : 0, inspection === 'Cutaway' ? Math.PI : 2 * Math.PI]} />
      <meshPhysicalMaterial color={xray ? '#b0d0d9' : '#d3e4df'} transparent opacity={xray ? 0.19 : 0.28} wireframe={xray}
        roughness={0.16} metalness={0.12} clearcoat={0.8} side={DoubleSide} depthWrite={false} />
    </mesh>
    {run.lead === 'base-metal' && <Cable radius={0.0014} color="#453229" points={[[-0.19, 0.005, 0.004], [-0.183, 0.006, 0.013], [-0.18, 0.001, 0.017], [-0.173, 0.005, 0.024]]} />}
  </group>
}
