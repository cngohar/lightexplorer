import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Group, MathUtils, Mesh, Vector3 } from 'three'
import { CHARCOAL_DIAMETER, CHARCOAL_LENGTH, INCH } from '@/data/davy-arc-era'
import type { EffectiveQuality } from '@/lib/explorer-store'
import { hasOpenDialog } from '@/components/ui/dialog'
import { Piece, Pick, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import type { WalkInput } from '../davy/DavyNavigation'
import { hotColor } from '../davy/davy-simulation'
import { BindingPost, ContactHinge, Glow, WoodBlock } from '../voltaic/VoltaicParts'
import { CurrentTrace, HotSpecks } from '../voltaic/VoltaicParticles'
import { APPARATUS_DETAIL, type DetailProps } from '../voltaic/apparatus-detail'
import { makeBrushedMetalTexture, makeCharcoalGrain } from '@/lib/scene-textures'
import { ArcColumn } from './ArcColumn'
import { arcLoad, archHeight, GAP_STEP, type ArcAction, type ArcRun } from './davy-arc-simulation'

const BRASS = '#ab844b'
const GLASS = '#9bb8aa'
const TIP_Y = 0.18
type BenchProps = { trace: boolean; run: ArcRun; quality: EffectiveQuality; reduced: boolean; input: RefObject<WalkInput>; operate: (action: ArcAction) => void }

const screwThread = new CatmullRomCurve3(Array.from({ length: 289 }, (_, i) => {
  const angle = Math.PI * i / 4
  return new Vector3(-0.168 + 0.336 * i / 288, 0.0049 * Math.cos(angle), 0.0049 * Math.sin(angle))
}))
const stemLead = new CatmullRomCurve3([new Vector3(0,0.061,-0.015), new Vector3(0,0.145,-0.015), new Vector3(0,TIP_Y,0)])

function GapWheel({ input, run, operate, quality }: Pick<BenchProps, 'input' | 'run' | 'operate' | 'quality'>) {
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
  const { radial } = APPARATUS_DETAIL[quality]
  return <group position={[0.182, 0.071, 0.010]} rotation-x={run.gapIn * 2.1} onPointerDown={start}>
    <mesh rotation-y={Math.PI / 2}><torusGeometry args={[0.026, 0.004, 8, radial + 8]} /><meshStandardMaterial color={BRASS} metalness={0.55} roughness={0.38} /></mesh>
    <Piece at={[0, 0, 0]} size={[0.012, 0.053, 0.004]} color={BRASS} metal={0.5} />
    <Piece at={[0, 0, 0]} size={[0.012, 0.004, 0.053]} color={BRASS} metal={0.5} />
    {quality !== 'low' && <group position={[0.009, 0.022, 0]} rotation-z={Math.PI / 2}>
      <BindingPost at={[0,-0.012,0]} radius={0.0045} height={0.022} quality={quality} />
    </group>}
    <mesh name="Drag gap thumbscrew"><sphereGeometry args={[0.042, 10, 8]} /><meshBasicMaterial visible={false} /></mesh>
  </group>
}

// Davy describes platinum globules landing on the receiver plate (1812, p. 86).
function PlatinumGlobule({ height, quality, reduced }: DetailProps & { height: number }) {
  const bead = useRef<Mesh>(null)
  const releaseY = useRef(height)
  const age = useRef(0)
  useFrame((_, delta) => {
    if (!bead.current) return
    age.current += Math.min(delta, 0.12)
    const floor = 0.040, fallTime = Math.sqrt(2 * (releaseY.current - floor) / 9.81)
    const t = reduced || quality === 'low' ? fallTime : Math.min(fallTime, Math.max(0, age.current - 0.18))
    bead.current.position.set(0, releaseY.current - 4.905 * t * t, 0.28 * t)
  })
  return <mesh ref={bead} name="Platinum globule on the pump plate"><sphereGeometry args={[0.0035, APPARATUS_DETAIL[quality].radial, 10]} />
    <meshStandardMaterial color="#d7cfc1" metalness={0.74} roughness={0.25} /></mesh>
}

function Probe({ run, quality, reduced, operate }: Omit<BenchProps, 'input' | 'trace'>) {
  const carriage = useRef<Group>(null), slide = useRef<Group>(null)
  const height = TIP_Y + archHeight(run.gapIn) * 0.85
  useFrame((_, delta) => {
    if (!slide.current || !carriage.current) return
    const still = reduced || quality === 'low'
    const y = run.probeFused ? height : 0.074, z = run.probeFused ? 0 : -0.031
    carriage.current.position.y = still ? y : MathUtils.damp(carriage.current.position.y, y, 26, delta)
    slide.current.position.z = still ? z : MathUtils.damp(slide.current.position.z, z, 21, delta)
  })
  return <>
    <Pin at={[0.046, 0.038, -0.080]} radius={0.012} height={0.012} color="#786447" />
    <Pin at={[0.046, 0.151, -0.080]} radius={0.0026} height={0.221} color="#827b6b" />
    <group ref={carriage} position-y={0.074}>
      <Piece at={[0.023, 0, -0.080]} size={[0.055, 0.007, 0.010]} color="#967348" metal={0.57} />
      <group ref={slide} position-z={-0.031} name="Platinum probe">
        <mesh position-z={-0.028} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.0011, 0.0011, 0.056, 8]} /><meshStandardMaterial color="#d1cac3" metalness={0.65} /></mesh>
        <group position={[0, 0, -0.056]} rotation-x={-Math.PI / 2}><BindingPost at={[0, 0, 0]} radius={0.005} height={0.036} quality={quality} /></group>
        {run.probeFused && run.mode === 'air' && <mesh><sphereGeometry args={[0.0028, 12, 8]} /><meshStandardMaterial color={run.phase === 'arc' ? '#fff4bd' : '#aaa7a2'} /></mesh>}
        {run.phase === 'arc' && !run.probeFused && <Pick name="Insert platinum probe" at={[0, 0, -0.039]} size={[0.046, 0.042, 0.094]} operate={() => operate({ type: 'probe' })} />}
      </group>
    </group>
    {run.mode === 'receiver' && run.probeFused && <>
      <PlatinumGlobule {...{ height, quality, reduced }} />
      {!reduced && quality !== 'low' && <HotSpecks at={[0, height, 0]} floor={0.040 - height} speed={0.25} color="#fff0bd" quality={quality} burst />}
    </>}
  </>
}

export function DavyArcBench({ run, quality, reduced, input, operate, trace }: BenchProps) {
  const halfGap = run.gapIn * INCH / 2
  const length = Math.max(0.0005, CHARCOAL_LENGTH * (1 - run.wear)), radius = CHARCOAL_DIAMETER / 2
  const tipColour = run.tipK > 700 ? hotColor(run.tipK) : '#38332d'
  const { radial, texture } = APPARATUS_DETAIL[quality]
  const charcoal = texture ? makeCharcoalGrain(texture) : null
  const { amps } = arcLoad(run)
  const heat = MathUtils.smoothstep(run.tipK, 720, 3400)
  return <group position={[0, 0.987, -2.12]} name="Charcoal discharge bench">
    <WoodBlock at={[0, 0.015, 0]} size={[0.51, 0.03, 0.25]} quality={quality} />
    <Piece at={[0, 0.039, 0]} size={[0.40, 0.018, 0.076]} color={BRASS} metal={0.5} />
    <mesh position={[0, 0.071, 0.010]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.005, 0.005, 0.36, 12]} /><meshStandardMaterial color="#877763" metalness={0.5} /></mesh>
    {quality === 'high' && <mesh position={[0, 0.071, 0.010]}><tubeGeometry args={[screwThread, 288, 0.001, 5, false]} />
      <meshStandardMaterial color="#c3a679" metalness={0.60} roughness={0.4} /></mesh>}
    {[-1, 1].map((side) => <group key={side} position-x={side * (halfGap + length + 0.012)}>
      <Piece at={[0, 0.060, 0]} size={[0.026, 0.024, 0.058]} color={BRASS} metal={0.55} />
      <mesh position-y={0.115}><cylinderGeometry args={[0.010, 0.011, 0.092, 18]} />
        <meshStandardMaterial color={GLASS} transparent opacity={0.62} depthWrite={false} roughness={0.16} /></mesh>
      <Pin at={[0, 0.073, 0]} radius={0.012} height={0.012} />
      <BindingPost at={[0, 0.15, 0]} radius={0.013} height={0.03} quality={quality} />
      <mesh position={[0, 0.118, -0.015]}><cylinderGeometry args={[0.0024, 0.0024, 0.116, 8]} /><meshStandardMaterial color="#a66d48" metalness={0.53} roughness={0.39} /></mesh>
      <group position-y={TIP_Y} rotation-z={side * -Math.PI / 2}>
        <Pin at={[0, 0, 0]} radius={0.008} height={0.024} />
        {run.fitted && run.wear < 1 && <>
          <mesh position-y={-0.012 - length * 0.38}><cylinderGeometry args={[radius, radius, length * 0.76, radial]} />
            <meshStandardMaterial color="#474039" map={charcoal} bumpMap={quality === 'high' ? charcoal : null} bumpScale={0.0003} roughness={0.95} /></mesh>
          <mesh position-y={-0.012 - length * 0.88}><cylinderGeometry args={[radius, radius * (1 - run.wear * 0.5), length * 0.24, radial]} />
            <meshStandardMaterial color={tipColour} map={charcoal} emissive={tipColour} emissiveIntensity={heat * 1.7} /></mesh>
          {side === 1 && run.wear > 0.005 && <mesh position-y={-0.012 - length - 0.0001} rotation-x={Math.PI / 2}>
            <circleGeometry args={[radius * Math.min(0.72, 0.2 + run.wear), 12]} /><meshBasicMaterial color="#936747" side={DoubleSide} /></mesh>}
        </>}
      </group>
      {trace && amps > 0 && <CurrentTrace curve={stemLead} reverse={side > 0} radius={0.0033} {...{ amps, quality, reduced }} />}
    </group>)}
    <GapWheel {...{ input, run, operate, quality }} />
    <group position={[-0.17, 0.039, 0.077]}>
      <Pin at={[0, 0.012, 0]} radius={0.011} height={0.024} />
      <Pin at={[0.06, 0.012, 0]} radius={0.011} height={0.024} />
      <ContactHinge at={[0,0.025,0]} angle={run.closed ? 0 : 0.85} {...{ quality, reduced }}>
        <Piece at={[0.032, 0, 0]} size={[0.068, 0.008, 0.014]} color={BRASS} metal={0.5} />
        <Piece at={[0.068, 0, 0]} size={[0.035, 0.014, 0.022]} color="#534737" />
      </ContactHinge>
      <Pick name="Main contact" at={[0.034, 0.035, 0]} size={[0.11, 0.09, 0.056]} operate={() => operate({ type: 'contact' })} />
    </group>
    {!run.fitted && <Pick name="Fit charcoal points" at={[0, TIP_Y, 0]} size={[0.15, 0.055, 0.05]} operate={() => operate({ type: 'fit' })} />}
    {run.mode === 'receiver' && <group name="Exhausted receiver" position-y={0.033}>
      <mesh><cylinderGeometry args={[0.153, 0.153, 0.008, radial + 6]} /><meshStandardMaterial color="#897a64" metalness={0.4}
        bumpMap={texture ? makeBrushedMetalTexture(texture) : null} bumpScale={0.00023} /></mesh>
      <mesh position-y={0.006} scale={[0.151, 0.282, 0.151]}><sphereGeometry args={[1, radial + 6, radial / 2, 0, 2 * Math.PI, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#bfe4ef" transparent opacity={0.15} roughness={0.13} depthWrite={false} /></mesh>
      <mesh position-y={0.009} rotation-x={Math.PI / 2}><torusGeometry args={[0.149, 0.004, 6, radial + 6]} />
        <meshStandardMaterial color="#b9c8b8" metalness={0.3} roughness={0.22} /></mesh>
      <Pin at={[0, 0.302, 0]} radius={0.010} height={0.022} />
    </group>}
    {run.phase === 'contact' && <mesh position-y={TIP_Y} scale={run.strikeAge < 0.25 && !reduced ? 0.007 : 0.003}>
      <octahedronGeometry /><meshBasicMaterial color="#fff8dc" toneMapped={false} /></mesh>}
    {run.phase === 'arc' && <group position-y={TIP_Y}><ArcColumn {...{ run, amps, quality, reduced }} /></group>}
    {heat > 0 && run.wear < 1 && [-1,1].map(side => <Glow key={side} at={[side * halfGap, TIP_Y, 0]}
      width={0.012 + heat * 0.024} height={0.012 + heat * 0.024} color={tipColour} opacity={heat * 0.9} />)}
    <Probe {...{ run, quality, reduced, operate }} />
    <Plaque text="Charcoal points  ·  adjustable gap" at={[0, 0.005, 0.129]} width={0.22} />
  </group>
}
