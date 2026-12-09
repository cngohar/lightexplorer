import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Group, Vector3 } from 'three'
import { ARC_PRESETS, CHARCOAL_DIAMETER, CHARCOAL_LENGTH, INCH } from '@/data/davy-arc-era'
import type { EffectiveQuality } from '@/lib/explorer-store'
import { hasOpenDialog } from '@/components/ui/dialog'
import { Piece, Pick, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import type { WalkInput } from '../davy/DavyNavigation'
import { hotColor } from '../davy/davy-simulation'
import { archHeight, GAP_STEP, type ArcAction, type ArcRun } from './davy-arc-simulation'

const BRASS = '#ab844b'
const GLASS = '#9bb8aa'
const TIP_Y = 0.18
type BenchProps = { run: ArcRun; quality: EffectiveQuality; reduced: boolean; input: RefObject<WalkInput>; operate: (action: ArcAction) => void }

function archGeometry(segments: number) {
  const spine = new CatmullRomCurve3([new Vector3(-0.5, 0, 0), new Vector3(-0.29, 0.65, 0),
    new Vector3(0.01, 1, 0), new Vector3(0.28, 0.71, 0), new Vector3(0.5, 0, 0)])
  const positions: number[] = [], indices: number[] = []
  const sides = 8
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, p = spine.getPoint(t), radius = 0.12 + 0.88 * Math.sin(t * Math.PI) ** 1.3
    for (let j = 0; j < sides; j++) {
      const a = 2 * Math.PI * j / sides
      positions.push(p.x, p.y + 0.18 * radius * Math.cos(a), radius * Math.sin(a))
      if (i === segments) continue
      const v = i * sides + j, w = i * sides + (j + 1) % sides
      indices.push(v, w, v + sides, w, w + sides, v + sides)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  return geometry
}

function Discharge({ gapIn, colour, quality, reduced }: { gapIn: number; colour: string; quality: EffectiveQuality; reduced: boolean }) {
  const arch = useRef<Group>(null), motes = useRef<Group>(null)
  const segments = quality === 'high' ? 36 : quality === 'medium' ? 22 : 12
  const geometry = useMemo(() => archGeometry(segments), [segments])
  useEffect(() => () => geometry.dispose(), [geometry])
  const animate = !reduced && quality !== 'low'
  const count = animate ? (quality === 'high' ? 10 : 4) : 0
  useFrame(({ clock }) => {
    if (!arch.current) return
    arch.current.scale.y = animate ? 1 + Math.sin(clock.elapsedTime * 9) * 0.035 : 1
    motes.current?.children.forEach((mote, i) => {
      const t = (clock.elapsedTime * 1.2 + i * 0.618) % 1
      mote.position.set(Math.sin(i * 2.4 + t * 2) * gapIn * INCH * 0.36, (0.55 + t) * archHeight(gapIn), Math.cos(i * 2.4) * t * 0.01)
      mote.scale.setScalar(0.00075 * (1 - t))
    })
  })
  const length = Math.max(0.0005, gapIn * INCH), height = archHeight(gapIn)
  return <group position-y={TIP_Y} name="Ascending charcoal arch">
    <group ref={arch}>
      <mesh geometry={geometry} scale={[length, height, 0.0027]}><meshBasicMaterial color={colour} side={DoubleSide} toneMapped={false} /></mesh>
      <mesh geometry={geometry} scale={[length, height * 1.09, 0.0044]}><meshBasicMaterial color={colour} side={DoubleSide} transparent opacity={0.19} depthWrite={false} toneMapped={false} /></mesh>
    </group>
    <group ref={motes}>{Array.from({ length: count }, (_, i) => <mesh key={i}><octahedronGeometry /><meshBasicMaterial color={colour} /></mesh>)}</group>
    <pointLight position-y={height} color={colour} intensity={0.45 + length * 5} distance={1.8} />
  </group>
}

function GapWheel({ input, run, operate }: Pick<BenchProps, 'input' | 'run' | 'operate'>) {
  const canvas = useThree((s) => s.gl.domElement)
  const drag = useRef<{ id: number; x: number; start: number } | null>(null)
  const cancel = useCallback(() => {
    const active = drag.current
    if (!active) return
    drag.current = null
    input.current.cancelTool = null
    if (canvas.hasPointerCapture(active.id)) canvas.releasePointerCapture(active.id)
  }, [canvas, input])
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const active = drag.current
      if (!active || active.id !== e.pointerId) return
      const inches = active.start + (e.clientX - active.x) * 12 / canvas.clientWidth
      operate({ type: 'gap', inches: Math.round(inches / GAP_STEP) * GAP_STEP })
    }
    const end = (e: PointerEvent) => { if (e.pointerId === drag.current?.id) cancel() }
    canvas.addEventListener('pointermove', move)
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(name, end)
    window.addEventListener('blur', cancel)
    return () => {
      cancel()
      canvas.removeEventListener('pointermove', move)
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.removeEventListener(name, end)
      window.removeEventListener('blur', cancel)
    }
  }, [canvas, cancel, operate])
  const start = (e: ThreeEvent<PointerEvent>) => {
    const view = input.current
    if (!run.fitted || e.button !== 0 || view.station !== 'stage' || view.blocked || hasOpenDialog() || drag.current) return
    e.stopPropagation()
    drag.current = { id: e.pointerId, x: e.clientX, start: run.gapIn }
    canvas.setPointerCapture(e.pointerId)
    view.cancelTool = cancel
  }
  return <group position={[0.182, 0.071, 0.010]} rotation-x={run.gapIn * 2.1} onPointerDown={start}>
    <mesh rotation-y={Math.PI / 2}><torusGeometry args={[0.026, 0.004, 8, 24]} /><meshStandardMaterial color={BRASS} metalness={0.55} roughness={0.38} /></mesh>
    <Piece at={[0, 0, 0]} size={[0.012, 0.053, 0.004]} color={BRASS} metal={0.5} />
    <Piece at={[0, 0, 0]} size={[0.012, 0.004, 0.053]} color={BRASS} metal={0.5} />
    <mesh name="Drag gap thumbscrew"><sphereGeometry args={[0.042, 10, 8]} /><meshBasicMaterial visible={false} /></mesh>
  </group>
}

export function DavyArcBench({ run, quality, reduced, input, operate }: BenchProps) {
  const halfGap = run.gapIn * INCH / 2
  const length = Math.max(0.0005, CHARCOAL_LENGTH * (1 - run.wear)), radius = CHARCOAL_DIAMETER / 2
  const tipColour = run.tipK > 700 ? hotColor(run.tipK) : '#38332d'
  const preset = ARC_PRESETS[run.mode]
  return <group position={[0, 0.987, -2.12]} name="Charcoal discharge bench">
    <Piece at={[0, 0.015, 0]} size={[0.51, 0.03, 0.25]} color="#644730" />
    <Piece at={[0, 0.039, 0]} size={[0.40, 0.018, 0.076]} color={BRASS} metal={0.5} />
    <mesh position={[0, 0.071, 0.010]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.005, 0.005, 0.36, 12]} /><meshStandardMaterial color="#877763" metalness={0.5} /></mesh>
    {[-1, 1].map((side) => <group key={side} position-x={side * (halfGap + length + 0.012)}>
      <Piece at={[0, 0.060, 0]} size={[0.026, 0.024, 0.058]} color={BRASS} metal={0.55} />
      <mesh position-y={0.115}><cylinderGeometry args={[0.010, 0.011, 0.092, 18]} />
        <meshStandardMaterial color={GLASS} transparent opacity={0.62} depthWrite={false} roughness={0.16} /></mesh>
      <Pin at={[0, 0.073, 0]} radius={0.012} height={0.012} />
      <Pin at={[0, 0.165, 0]} radius={0.012} height={0.025} />
      <mesh position={[0, 0.118, -0.015]}><cylinderGeometry args={[0.0024, 0.0024, 0.116, 8]} /><meshStandardMaterial color="#a66d48" metalness={0.53} roughness={0.39} /></mesh>
      <group position-y={TIP_Y} rotation-z={side * -Math.PI / 2}>
        <Pin at={[0, 0, 0]} radius={0.008} height={0.024} />
        {run.fitted && run.wear < 1 && <>
          <mesh position-y={-0.012 - length * 0.19}><cylinderGeometry args={[radius, radius, length * 0.38, 12]} /><meshStandardMaterial color="#312e2a" /></mesh>
          <mesh position-y={-0.012 - length * 0.69}><cylinderGeometry args={[radius, radius * (1 - run.wear * 0.5), length * 0.62, 12]} />
            <meshStandardMaterial color={tipColour} emissive={tipColour} emissiveIntensity={run.tipK > 900 ? 0.9 : 0} /></mesh>
          {side === 1 && run.wear > 0.005 && <mesh position-y={-0.012 - length - 0.0001} rotation-x={Math.PI / 2}>
            <circleGeometry args={[radius * Math.min(0.72, 0.2 + run.wear), 12]} /><meshBasicMaterial color="#936747" side={DoubleSide} /></mesh>}
        </>}
      </group>
    </group>)}
    <GapWheel input={input} run={run} operate={operate} />
    <group position={[-0.17, 0.039, 0.077]}>
      <Pin at={[0, 0.012, 0]} radius={0.011} height={0.024} />
      <Pin at={[0.06, 0.012, 0]} radius={0.011} height={0.024} />
      <group position-y={0.025} rotation-z={run.closed ? 0 : 0.85}>
        <Piece at={[0.032, 0, 0]} size={[0.068, 0.008, 0.014]} color={BRASS} metal={0.5} />
        <Piece at={[0.068, 0, 0]} size={[0.035, 0.014, 0.022]} color="#534737" />
      </group>
      <Pick name="Main contact" at={[0.034, 0.035, 0]} size={[0.11, 0.09, 0.056]} operate={() => operate({ type: 'contact' })} />
    </group>
    {!run.fitted && <Pick name="Fit charcoal points" at={[0, TIP_Y, 0]} size={[0.15, 0.055, 0.05]} operate={() => operate({ type: 'fit' })} />}
    {run.mode === 'receiver' && <group name="Exhausted receiver" position-y={0.033}>
      <mesh><cylinderGeometry args={[0.153, 0.153, 0.008, 36]} /><meshStandardMaterial color="#706454" metalness={0.4} /></mesh>
      <mesh position-y={0.006} scale={[0.151, 0.282, 0.151]}><sphereGeometry args={[1, 32, 20, 0, 2 * Math.PI, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#bfe4ef" transparent opacity={0.15} roughness={0.13} depthWrite={false} /></mesh>
      <Pin at={[0, 0.302, 0]} radius={0.010} height={0.022} />
    </group>}
    {run.phase === 'contact' && <mesh position-y={TIP_Y} scale={run.strikeAge < 0.25 && !reduced ? 0.007 : 0.003}>
      <octahedronGeometry /><meshBasicMaterial color="#fff8dc" toneMapped={false} /></mesh>}
    {run.phase === 'arc' && <Discharge gapIn={run.gapIn} colour={preset.colour} quality={quality} reduced={reduced} />}
    {run.probeFused && <group position={[0, TIP_Y + archHeight(run.gapIn) * 0.8, 0]}>
      <mesh position-z={-0.046} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.0008, 0.0008, 0.09, 8]} /><meshStandardMaterial color="#b5afa4" metalness={0.65} /></mesh>
      <mesh><sphereGeometry args={[0.0028, 12, 8]} /><meshStandardMaterial color={run.phase === 'arc' ? '#fff4bd' : '#b4afa4'} metalness={0.6} /></mesh>
    </group>}
    <Plaque text="Charcoal points  ·  adjustable gap" at={[0, 0.005, 0.129]} width={0.22} />
  </group>
}
