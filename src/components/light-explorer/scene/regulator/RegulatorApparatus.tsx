import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, CatmullRomCurve3, DoubleSide, Group, Path, Shape, SRGBColorSpace, Vector3 } from 'three'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { block, Blocks, type Block } from '../delarue/LondonStreet'
import { Cable } from '../demoleyns/CheltenhamWorkshop'
import { MELTING_POINTS } from '@/data/regulator-era'
import type { VisitorWork } from '../campus/visitor-work'
import { MODEL, type Post, type Reading, type Setup, type ThermalRun } from './regulator-model'

export type Inspection = 'Assembly' | 'Cutaway' | 'Thermal view'
const copper = '#b86f3b', brass = '#ba9658', wood = '#684630', metal = '#c9c9bf'
function Winding({ turns, radius, height, gauge, color, glow = 0 }: { turns: number; radius: number; height: number; gauge: number; color: string; glow?: number }) {
  const curve = useMemo(() => {
    const count = turns * 16
    return new CatmullRomCurve3(Array.from({ length: count + 1 }, (_, i) =>
      new Vector3(radius * Math.cos(i / count * turns * Math.PI * 2), height * i / count, radius * Math.sin(i / count * turns * Math.PI * 2))))
  }, [turns, radius, height])
  return <mesh><tubeGeometry args={[curve, turns * 16, gauge, 6, false]} />
    <meshStandardMaterial color={color} metalness={0.55} roughness={0.39} emissive={color} emissiveIntensity={glow} /></mesh>
}
function Nut({ y, radius, color = brass }: { y: number; radius: number; color?: string }) {
  return <mesh position-y={y}><cylinderGeometry args={[radius, radius, 0.026, 6]} /><meshStandardMaterial color={color} metalness={0.52} roughness={0.32} /></mesh>
}
export const WireBench = memo(function WireBench({ post, double = false, slip, showSounder = true }: { post: Post; double?: boolean; slip: boolean; showSounder?: boolean }) {
  return <group name="Copper spool, shears and binding posts">
    <group position={[-0.69, 0.025, -0.02]}>
      <Pin at={[0, 0.16, 0]} radius={0.15} height={0.29} color="#865536" />
      <Winding turns={12} radius={0.15} height={0.28} gauge={0.011} color={copper} />
      {[0.015, 0.306].map(y => <Pin key={y} at={[0, y, 0]} radius={0.193} height={0.024} color={wood} />)}
    </group>
    {[-1, 1].map(side => <group key={side} position={[-0.32, 0.016, 0.19]} rotation-y={side * 0.22}>
      <Piece at={[0.105, 0, 0]} size={[0.25, 0.015, 0.026]} color="#8c9188" metal={0.6} />
      <mesh position-x={-0.093} rotation-x={Math.PI / 2} scale={[1.45, 0.74, 1]}><torusGeometry args={[0.058, 0.009, 6, 16]} /><meshStandardMaterial color={wood} /></mesh>
    </group>)}
    <Piece at={[0.27, 0.036, 0.04]} size={[0.78, 0.072, 0.38]} color={wood} />
    {[-0.22, 0.22].map(dx => <group key={dx} position={[dx + 0.27, 0.073, 0.03]}>
      <Piece at={[0, 0.012, 0]} size={[0.19, 0.024, 0.09]} color={brass} metal={0.6} />
      {[-0.073, 0.073].map(x => <Pin key={x} at={[x, 0.026, 0]} radius={0.016} height={0.013} color={metal} />)}
      <Pin at={[0, 0.072, 0]} radius={0.027} height={0.14} />
      {post.cut && <group rotation-y={post.winding === 'CW' ? 0.35 : -0.35} position-y={0.037}>
        <Cable points={[[0, 0, 0.013], [0.034, 0, 0.066], [0.066, 0, 0.14], [0.04, -0.05, 0.31]]} color={copper} radius={0.009} />
        {post.end === 'loop' && <mesh rotation-x={Math.PI / 2}><torusGeometry args={[0.032, 0.009, 6, 24]} /><meshStandardMaterial color={copper} /></mesh>}
      </group>}
      {post.fastener === 'thumb' ? <Piece at={[0, 0.131, 0]} size={[0.115, 0.027, 0.034]} color={brass} metal={0.55} /> :
        <><Nut y={0.066} radius={0.054} /><Nut y={0.098} radius={0.048} /></>}
      {post.fastener === 'soldered' && <><Cable points={[[-0.073, 0.023, 0], [0, 0.016, -0.045], [0.073, 0.023, 0], [0.073, 0.006, -0.08]]} color={copper} radius={0.008} />
        {[-0.073, 0.073].map(x => <Pin key={x} at={[x, 0.031, 0]} radius={0.02} height={0.011} color={metal} />)}</>}
      {slip && <mesh position={[0.036, 0.048, 0.07]}><octahedronGeometry args={[0.029]} /><meshBasicMaterial color="#ff9c3b" /></mesh>}
    </group>)}
    {showSounder && <group position={[0.97, 0.018, -0.06]}><Piece at={[0, 0.02, 0]} size={[0.32, 0.04, 0.25]} color={wood} />
      <Pin at={[0, 0.12, 0]} radius={0.022} height={0.18} /><Nut y={0.13} radius={0.05} />{double && <Nut y={0.162} radius={0.05} />}
      <Plaque at={[0, 0.047, 0.105]} tilt={-Math.PI / 2} width={0.27} text="Sounder tension" /></group>}
  </group>
})

function Glass({ x = 0, y, radius, height, cut, tint = '#b9d4cd' }: { x?: number; y: number; radius: number; height: number; cut: boolean; tint?: string }) {
  return <mesh position={[x, y, 0]} renderOrder={1}><cylinderGeometry args={[radius, radius, height, 32, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} />
    <meshStandardMaterial color={tint} side={DoubleSide} transparent opacity={cut ? 0.12 : 0.22} depthWrite={false} roughness={0.2} /></mesh>
}
const partition = new Shape()
partition.absarc(0, 0, 0.14, 0, 2 * Math.PI, false)
for (const x of [-0.06, 0.06]) for (const z of [-0.06, 0.06]) {
  const h = new Path()
  h.absarc(x, z, 0.027, 0, 2 * Math.PI, true)
  partition.holes.push(h)
}
function Diaphragm({ setup, run, cut, actuatorColor }: { setup: Setup; run: ThermalRun; cut: boolean; actuatorColor: string }) {
  const remote = setup.mode214637 !== 'vessel-diaphragm', x = remote ? 0.39 : 0
  const deflection = Math.min(1, (run.actuatorKelvin - MODEL.ambientK) / (MODEL.contactRiseK + MODEL.gapTravelK * setup.gap / MODEL.maxGap))
  return <group name="Perforated partition, diaphragm and reserve platinum contact">
    <Glass y={0.64} radius={0.141} height={0.38} cut={cut} />
    {cut ? <mesh position-y={0.84}><cylinderGeometry args={[0.151, 0.151, 0.028, 32, 1, false, Math.PI / 2, Math.PI]} />
      <meshStandardMaterial color={brass} /></mesh> : <Pin at={[0, 0.84, 0]} radius={0.151} height={0.028} />}
    <mesh position-y={0.45} rotation-x={-Math.PI / 2}><extrudeGeometry args={[partition, { depth: 0.014, bevelEnabled: false, curveSegments: 12 }]} /><meshStandardMaterial color={brass} /></mesh>
    {remote && <Cable points={[[0, 0.447, 0], [0, 0.29, 0], [x, 0.29, 0], [x, 0.45, 0]]} radius={0.023} color={setup.mode214637 === 'mercury' ? '#b4bec3' : brass} />}
    <Glass x={x} y={0.416} radius={0.139} height={0.061} cut={cut} />
    <mesh position={[x, 0.387, 0]} scale={[0.14, 0.006 + deflection * 0.044, 0.14]}><sphereGeometry args={[1, 24, 12]} /><meshStandardMaterial color={actuatorColor} metalness={0.55} roughness={0.37} /></mesh>
    <Pin at={[x, 0.366 - deflection * 0.043, 0.076]} height={0.035} radius={0.016} color={metal} />
    <Piece at={[x - 0.067, 0.298, 0.078]} size={[0.22, 0.014, 0.044]} color={brass} metal={0.58} />
    <Pin at={[x, 0.31, 0.077]} height={0.021} radius={0.015} color={metal} />
    <Pin at={[x, run.backupContactClosed ? 0.277 : 0.261, 0.077]} height={0.029} radius={0.017} color={metal} />
    {remote && <group position={[x, 0.295, 0.09]} rotation-z={run.shuntClosed ? -0.12 : 0.08}><Piece at={[0.08, 0, 0]} size={[0.24, 0.018, 0.035]} color={brass} /></group>}
  </group>
}
export function RegulatorRig({ setup, run, inspection, reduced }: { setup: Setup; run: ThermalRun; inspection: Inspection; reduced: boolean }) {
  const wire = setup.variant === 'us-214636', air = setup.variant === 'us-214637'
  const cut = inspection === 'Cutaway', thermal = inspection === 'Thermal view'
  const heat = (run.spiralKelvin - MODEL.ambientK) / (MELTING_POINTS.platinumC + MODEL.kelvinOffset - MODEL.ambientK)
  const glowing = run.status === 'running' || thermal
  const color = glowing && heat > 0.25 ? (heat > 0.78 ? '#ffd98f' : '#db783c') : thermal ? '#537f99' : setup.conductor === 'platinum' ? '#c6c9bf' : '#a9acaa'
  const length = run.status === 'fused' ? 0.14 : 0.27
  const actuatorHeat = (run.actuatorKelvin - MODEL.ambientK) / (MELTING_POINTS.platinumC + MODEL.kelvinOffset - MODEL.ambientK)
  const actuatorColor = thermal ? (actuatorHeat < 0.2 ? '#537f99' : actuatorHeat < 0.55 ? '#ca7f4b' : '#f6c571') : air ? '#8b8270' : metal
  const leverClosed = run.shuntClosed
  const dx = setup.mode214636 === 'current-wire' ? 0.19 : 0.064
  return <group name={setup.variant}>
    <Piece at={[0, 0.045, 0]} size={[1.12, 0.09, 0.54]} color={wood} />
    <Pin at={[0, 0.135, 0]} radius={0.24} height={0.095} />
    <Pin at={[-0.18, 0.31, -0.052]} radius={0.044} height={0.31} />
    <Piece at={[-0.02, 0.449, -0.02]} size={[0.43, 0.037, 0.095]} color={brass} metal={0.55} />
    {(air ? [0] : [-0.054, 0.054]).map(x => <Pin key={x} at={[x, 0.482, 0]} radius={0.016} height={0.09} />)}
    <group position={[0, 0.51, 0]} rotation-z={run.status === 'fused' ? -0.28 : 0}>
      <Winding turns={10} radius={0.038} height={length} gauge={0.006} color={color} glow={glowing ? (reduced ? 0.35 : heat) : 0} />
      {wire && <group rotation-y={Math.PI} position-y={0.012}><Winding turns={10} radius={0.041} height={length} gauge={0.006} color={color} glow={glowing ? heat * 0.5 : 0} /></group>}
    </group>
    {wire && <group name="Wire k, lever f and adjustable contact i">
      {run.status !== 'fused' && <Cable points={[[0.038, 0.78, 0], [0, 0.805, 0], [-0.041, 0.792, 0]]} color={color} radius={0.006} />}
      {cut && <><Plaque text="k · Expansion wire" at={[dx + 0.16, 0.68, 0.035]} width={0.29} />
        <Plaque text="f · Shunt lever" at={[0.13, 0.235, 0.075]} width={0.24} />
        <Plaque text="i · Contact" at={[dx - 0.44, 0.101, 0.12]} width={0.20} /></>}
      <Piece at={[0.013, 0.844, -0.014]} size={[0.45, 0.032, 0.071]} color={brass} />
      <Pin at={[-0.19, 0.64, -0.035]} radius={0.013} height={0.41} />
      <Pin at={[dx, 0.566, 0.045]} radius={0.006} height={leverClosed ? 0.57 : 0.55} color={actuatorColor} />
      <group position={[dx, 0.283, 0.055]} rotation-z={leverClosed ? 0.16 : -0.016}>
        <Piece at={[-0.2, 0, 0]} size={[0.48, 0.024, 0.07]} color={brass} metal={0.6} />
        <Pin at={[-0.423, -0.016, 0]} height={0.028} radius={0.022} color={metal} />
      </group>
      <Pin at={[dx - 0.423, 0.162 + (1 - setup.gap / MODEL.maxGap) * 0.04, 0.055]} height={0.093} radius={0.026} />
      <Pin at={[dx - 0.423, 0.13, 0.055]} height={0.032} radius={0.081} color="#49473d" />
      {setup.alumJacket && <><Glass y={0.65} radius={0.115} height={0.39} cut={cut} /><Glass y={0.65} radius={0.141} height={0.39} cut={cut} tint="#86adb3" /></>}
    </group>}
    {air && <><Diaphragm {...{ setup, run, cut, actuatorColor }} />
      <Pin at={[0, 0.805, 0]} height={0.05} radius={0.008} color={metal} />
      <Cable points={[[0.038, 0.51, 0], [0.03, 0.505, 0], [0, 0.50, 0]]} color={color} radius={0.006} />
      {cut && <Plaque text="Perforated partition" at={[-0.24, 0.456, 0.07]} width={0.30} />}</>}
    {!wire && !air && run.status !== 'fused' && <Cable points={[[0.038, 0.78, 0], [0.123, 0.785, 0], [0.126, 0.54, 0], [0.054, 0.513, 0]]} color={color} radius={0.006} />}
    {[-0.46, 0.46].map(x => <group key={x}><Pin at={[x, 0.148, 0.131]} height={0.12} radius={0.03} />
      <Cable points={[[x, 0.155, 0.135], [x * 1.15, 0.10, 0.18], [x * 1.35, 0.022, 0.22], [x * 1.75, 0.018, 0.31]]} color={copper} radius={0.011} /></group>)}
  </group>
}

export const NotebookPage = memo(function NotebookPage({ columns, lines }: { columns: string; lines: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512; canvas.height = 320
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ecdfbc'; ctx.fillRect(0, 0, 512, 320)
    ctx.fillStyle = '#4b392b'; ctx.font = 'italic 28px Georgia'
    ctx.fillText('Resistance observations', 22, 40)
    ctx.font = '19px monospace'; ctx.fillText(columns, 24, 77)
    const entries = lines.split('\n')
    for (let i = 0; i < 6; i++) {
      const y = 110 + i * 32
      ctx.fillStyle = '#bcad91'; ctx.fillRect(18, y + 6, 476, 1)
      const row = entries[i]
      if (row) { ctx.fillStyle = '#443a2e'; ctx.fillText(row, 25, y) }
    }
    const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace
    return t
  }, [columns, lines])
  useEffect(() => () => texture.dispose(), [texture])
  return <group><Piece at={[0, 0.025, 0]} size={[0.63, 0.05, 0.40]} color="#735744" />
    <mesh position-y={0.054} rotation-x={-Math.PI / 2}><planeGeometry args={[0.60, 0.37]} /><meshBasicMaterial map={texture} /></mesh></group>
})
export function Notebook({ rows }: { rows: Reading[] }) {
  const lines = rows.slice(-6).map(r => String(r.cells).padEnd(8) + r.ohms.toFixed(2).padEnd(10) + r.mm.toFixed(1)).join('\n')
  return <NotebookPage columns="Cells      Ω       Spot / mm" lines={lines} />
}
const marks = Array.from({ length: 31 }, (_, i) => block([(i - 15) * 0.022, i % 5 ? 0.013 : 0.025, 0.007],
  [0.0035, i % 5 ? 0.026 : 0.05, 0.002], '#453e32'))

export const Cells = memo(function Cells({ count, bunsen }: { count: number; bunsen: boolean }) {
  const blocks = useMemo(() => {
    const b: Block[] = []
    for (let i = 0; i < count; i++) {
      const x = (i % 6) * 0.116 - 0.34, z = 0.24 - Math.floor(i / 6) * 0.13
      b.push(block([x, 0.21, z], [0.10, 0.22, 0.105], bunsen ? '#766451' : '#bdac88'),
        block([x, 0.328, z], [0.101, 0.018, 0.106], '#534939'),
        block([x + 0.023, 0.353, z], [0.025, 0.048, 0.028], '#8c734e'),
        block([x - 0.023, 0.35, z], [0.023, 0.04, 0.025], '#47483e'))
    }
    return b
  }, [count, bunsen])
  return <group position={[-0.83, 0, -0.07]}><Piece at={[0, 0.061, 0.06]} size={[0.86, 0.12, 0.58]} color={wood} />
    <Blocks blocks={blocks} /></group>
})
export function MirrorMeter({ spot }: { spot: number }) {
  return <>
    <group position={[-0.07, 0, -0.08]}><Pin at={[0, 0.032, 0]} radius={0.146} height={0.065} />
      <Pin at={[0, 0.142, 0]} radius={0.029} height={0.21} />
      <group position={[0, 0.277, 0]} rotation-x={Math.PI / 2}><Pin at={[0, 0, 0]} radius={0.115} height={0.106} />
        <Pin at={[0, 0.061, 0]} radius={0.085} height={0.015} color="#383a37" />
        <Pin at={[0, 0.073, 0]} radius={0.046} height={0.009} color="#b5ced1" /></group>
    </group>
    <group position={[0.64, 0.31, -0.24]}>
      <Piece at={[0, 0, 0]} size={[0.77, 0.144, 0.028]} color="#d9c8a0" />
      <group position-z={0.012}><Blocks blocks={marks} /></group>
      <mesh position={[spot, -0.018, 0.021]} scale={[1.7, 1, 1]}><circleGeometry args={[0.015, 16]} /><meshBasicMaterial color="#fff5a4" toneMapped={false} /></mesh>
      {[-0.31, 0.31].map(x => <Pin key={x} at={[x, -0.16, 0]} height={0.29} radius={0.016} />)}
    </group>
  </>
}
export function TestStand({ setup, run, rows }: { setup: Setup; run: ThermalRun; rows: Reading[] }) {
  const spot = Math.min(0.32, run.galvanometerSpotDeflection * 0.007)
  return <group name="Battery rack and reflecting galvanometer">
    <Cells count={setup.cells} bunsen={setup.chemistry === 'bunsen'} />
    <MirrorMeter spot={spot} />
    <group position={[0.88, 0.008, 0.11]} scale={0.77}><Notebook rows={rows} /></group>
    <group position={[0.21, 0.046, 0.18]}><Piece at={[0, 0, 0]} size={[0.26, 0.06, 0.15]} color={wood} />
      <group position={[-0.084, 0.047, 0]} rotation-z={run.status === 'running' ? 0.04 : 0.63}><Piece at={[0.085, 0, 0]} size={[0.20, 0.021, 0.028]} color={brass} metal={0.64} />
        <Piece at={[0.16, 0.009, 0]} size={[0.075, 0.037, 0.045]} color="#514237" /></group></group>
  </group>
}

export function CarriedLead({ work }: { work: VisitorWork }) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    if (ref.current) { ref.current.visible = work.part === 'copper'; ref.current.position.copy(work.hand) }
  })
  return <group ref={ref} visible={false}><Cable points={[[0, 0, 0], [0.045, -0.04, 0], [0.10, -0.13, 0.015]]} radius={0.008} color={copper} /></group>
}
