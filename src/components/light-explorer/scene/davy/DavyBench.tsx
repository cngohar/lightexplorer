import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Group, Plane, Raycaster, Vector2, Vector3 } from 'three'
import type { Inspection } from '@/data/davy-era'
import { hasOpenDialog } from '@/components/ui/dialog'
import { CLAMPS, type ClampId, type DavyControls, type DavyRun } from './davy-simulation'
import type { WalkInput } from './DavyNavigation'
import { inVisitorReach, Pick, Piece, Pin, type Vec } from './DavyParts'
import { SpecimenBody, Tongs } from './DavySpecimen'
import { Plaque } from './DavyPlaque'
import { BindingPost, ContactHinge, WoodBlock } from '../voltaic/VoltaicParts'
import type { DetailProps } from '../voltaic/apparatus-detail'

const rest: Vec = [-0.294, 0.104, -0.052]
type BenchProps = DetailProps & {
  run: DavyRun; inspection: Inspection; input: RefObject<WalkInput>
  controls: DavyControls; onMiss: () => void
}

function SpecimenCarrier({ run, inspection, quality, reduced, input, controls, onMiss }: BenchProps) {
  const rig = useRef<Group>(null), sample = useRef<Group>(null), tongs = useRef<Group>(null), guide = useRef<Group>(null)
  const aim = useRef<Vector3 | null>(null)
  const landed = useRef(false)
  const { camera, gl } = useThree()
  const height = inspection === 'Disassemble' ? 0.466 : 0.186

  // An active gesture owns the canvas until release, including a release over the HUD.
  useEffect(() => {
    const view = input.current
    return () => view.cancelTool?.()
  }, [input, run.specimen, run.seated, inspection])

  const grab = (e: ThreeEvent<PointerEvent>) => {
    const view = input.current
    if (view.station !== 'stage' || run.seated || !run.specimen || view.blocked || view.work.active || view.cancelTool || hasOpenDialog() || !inVisitorReach(e) || e.button !== 0 || !rig.current) return
    e.stopPropagation()
    const canvas = gl.domElement, id = e.pointerId
    const plane = new Plane(new Vector3(0, 1, 0), -(rig.current.getWorldPosition(new Vector3()).y + height))
    const caster = new Raycaster(), point = new Vector3(), screen = new Vector2()
    const originX = e.clientX, originY = e.clientY
    let moved = false
    const locate = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      screen.set((event.clientX - bounds.left) * 2 / bounds.width - 1, 1 - (event.clientY - bounds.top) * 2 / bounds.height)
      caster.setFromCamera(screen, camera)
      if (!rig.current || !caster.ray.intersectPlane(plane, point)) return false
      rig.current.worldToLocal(point)
      const inside = Math.abs(point.x) <= 0.125 && Math.abs(point.z) <= 0.10
      // Keep the tool over the bench even if the pointer is released outside it.
      point.set(Math.max(-0.43, Math.min(0.42, point.x)), height + 0.012, Math.max(-0.20, Math.min(0.18, point.z)))
      aim.current = point
      landed.current = inside
      return inside
    }
    const move = (event: PointerEvent) => {
      if (event.pointerId !== id) return
      moved ||= Math.hypot(event.clientX - originX, event.clientY - originY) > 4
      if (moved) locate(event)
    }
    const cancel = () => {
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointercancel', interrupted)
      canvas.removeEventListener('lostpointercapture', interrupted)
      window.removeEventListener('blur', cancel)
      document.removeEventListener('visibilitychange', hidden)
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
      view.cancelTool = null
      aim.current = null
      landed.current = false
      canvas.style.cursor = ''
    }
    const interrupted = (event: PointerEvent) => { if (event.pointerId === id) cancel() }
    const hidden = () => { if (document.hidden) cancel() }
    const release = (event: PointerEvent) => {
      if (event.pointerId !== id) return
      const seated = !view.blocked && moved && locate(event)
      cancel()
      if (seated) controls.place()
      else if (moved) onMiss()
    }
    view.cancelTool = cancel
    canvas.setPointerCapture(id)
    canvas.style.cursor = 'grabbing'
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', release)
    canvas.addEventListener('pointercancel', interrupted)
    canvas.addEventListener('lostpointercapture', interrupted)
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', hidden)
  }
  useFrame((_, dt) => {
    const body = sample.current, tool = tongs.current
    if (!body || !tool) return
    const f = aim.current || reduced ? 1 : 1 - Math.exp(-12 * dt)
    const target = aim.current
    const x = target?.x ?? (run.seated ? 0 : rest[0]), y = target?.y ?? (run.seated ? height : rest[1]), z = target?.z ?? (run.seated ? 0 : rest[2])
    body.position.x += (x - body.position.x) * f
    body.position.y += (y - body.position.y) * f
    body.position.z += (z - body.position.z) * f
    if (!run.seated || Math.abs(body.position.x) > 0.015) tool.position.copy(body.position)
    else {
      tool.position.x += (rest[0] - tool.position.x) * f
      tool.position.y += (rest[1] - tool.position.y) * f
      tool.position.z += (rest[2] - tool.position.z) * f
    }
    if (guide.current) guide.current.visible = landed.current
  })
  return <group ref={rig}>
    <Piece at={[rest[0], 0.037, 0.015]} size={[0.215, 0.035, 0.26]} color="#574435" />
    <Piece at={[rest[0], 0.057, 0.015]} size={[0.197, 0.008, 0.242]} color="#495d50" />
    {[-0.045, 0.061].map((z) => <Piece key={z} at={[rest[0], 0.078, z]} size={[0.069, 0.038, 0.022]} color="#897856" />)}
    <Plaque text="Forceps" at={[rest[0], 0.063, 0.112]} width={0.106} tilt={-Math.PI / 2} />
    <group ref={tongs} position={rest}><Tongs /></group>
    <group ref={sample} position={rest}>
      {run.specimen && <SpecimenBody id={run.specimen} heat={run.temperature} spent={run.spent} contactAge={run.contactAge} thermal={inspection === 'Thermal view'} {...{ quality, reduced }} />}
      {run.specimen && !run.seated && <mesh name="Specimen on tongs" position-z={0.018} onPointerDown={grab}
        onPointerOver={(e) => { if (inVisitorReach(e) && !input.current.cancelTool) gl.domElement.style.cursor = 'grab' }}
        onPointerOut={() => { if (!input.current.cancelTool) gl.domElement.style.cursor = '' }}>
        <boxGeometry args={[0.18, 0.056, 0.175]} /><meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
      </mesh>}
    </group>
    {run.specimen && !run.seated && <>
      <Pick name="Open specimen jaws" at={[0, height, 0]} size={[0.235, 0.083, 0.14]} operate={controls.place} />
      <group ref={guide} visible={false} position-y={height - 0.012}>
        {[-1, 1].map((s) => <Piece key={s} at={[0, 0, s * 0.035]} size={[0.17, 0.002, 0.004]} color="#9fcf9a" glow={0.3} />)}
      </group>
    </>}
  </group>
}
function Clamp({ side, x, gap, fastened, quality, reduced, operable, tighten }: DetailProps & {
  side: ClampId; x: number; gap: number; fastened: boolean; operable: boolean; tighten: () => void
}) {
  const upper = useRef<Group>(null), screw = useRef<Group>(null)
  const s = side === 'Left' ? -1 : 1
  useFrame((_, dt) => {
    if (!upper.current || !screw.current) return
    const f = reduced ? 1 : 1 - Math.exp(-12 * dt)
    upper.current.position.y += ((fastened ? 0.194 : 0.223) + gap * 2 - upper.current.position.y) * f
    screw.current.rotation.y += ((fastened ? s * Math.PI * 1.25 : 0) - screw.current.rotation.y) * f
  })
  return <group position={[s * (x + gap), gap * 2, 0]}>
    <BindingPost at={[0, 0.066, 0]} radius={0.036} height={0.101} quality={quality} />
    <Pin at={[0, 0.168, 0]} radius={0.014} height={0.017} />
    <Piece at={[s * 0.006, 0.178, 0]} size={[0.046, 0.012, 0.047]} color="#b39356" metal={0.58} />
    <Pin at={[s * 0.017, 0.204, -0.009]} radius={0.005} height={0.054} color="#857559" />
    <group ref={upper} position-y={0.223}>
      <Piece at={[s * 0.009, 0, 0]} size={[0.038, 0.013, 0.044]} color="#c49e62" metal={0.52} />
      <group ref={screw} position={[s * 0.014, 0.014, 0]}>
        <Pin at={[0, 0.001, 0]} radius={0.009} height={0.024} color="#786b51" />
        <Piece at={[0, 0.016, 0]} size={[0.044, 0.007, 0.009]} color="#86775c" metal={0.5} />
      </group>
    </group>
    {operable && <Pick name={side + ' clamp'} at={[s * 0.008, 0.21 + gap * 2, 0]} size={[0.075, 0.094, 0.098]} operate={tighten} />}
    <Plaque text={side} at={[0, 0.069, 0.075]} width={0.068} tilt={-Math.PI / 2} />
  </group>
}
function ContactSwitch({ closed, quality, reduced, operate }: DetailProps & { closed: boolean; operate: () => void }) {
  return <group position={[0.28, 0.066, 0.016]}>
    <Piece at={[0, 0.02, 0]} size={[0.17, 0.04, 0.26]} color="#624735" />
    <Pin at={[0, 0.085, 0.09]} radius={0.022} height={0.105} />
    <Pin at={[0, 0.085, -0.076]} radius={0.024} height={0.09} />
    <ContactHinge at={[0, 0.133, 0.09]} axis="x" angle={closed ? 0 : 0.76} {...{ quality, reduced }}>
      <Piece at={[0, 0, -0.083]} size={[0.024, 0.013, 0.18]} color="#b48a4e" metal={0.65} />
      <Pin at={[0, 0.024, -0.163]} radius={0.021} height={0.044} color="#45382c" />
    </ContactHinge>
    <Pick name="Brass contact switch" at={[0, 0.153, -0.015]} size={[0.16, 0.23, 0.29]} operate={operate} />
  </group>
}
export function DavyBench(props: BenchProps) {
  const { run, inspection, quality, reduced, controls } = props
  const gap = inspection === 'Disassemble' ? 0.07 : 0
  const jaw = run.specimen === 'charcoal' ? 0.145 : run.specimen === 'steel' || run.specimen === 'copper' ? 0.054 : 0.075
  const touching = run.specimen === 'charcoal' && run.spent && run.contactAge < 0.18
  return <group position={[0, 0.985, -2.12]}>
    <WoodBlock at={[-0.016, 0.018, 0]} size={[0.84, 0.036, 0.37]} quality={quality} />
    <Piece at={[0.089, 0.052 + gap, 0]} size={[0.55, 0.030, 0.296]} color="#7b8d81" />
    {CLAMPS.map((side) => <Clamp key={side} side={side} x={jaw} gap={gap} fastened={run.clamps.includes(side)}
      {...{ quality, reduced }} operable={run.seated && !run.spent} tighten={() => controls.clamp(side)} />)}
    <SpecimenCarrier {...props} />
    <ContactSwitch closed={run.closed || touching} {...{ quality, reduced }} operate={controls.contact} />
  </group>
}
