import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, CatmullRomCurve3, DoubleSide, Group, MathUtils, MeshStandardMaterial, SRGBColorSpace, TubeGeometry, Vector3 } from 'three'
import type { HidLamp } from '@/data/hid-era'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { FactorySign, SWITCH_CONTACT } from '../edison/FactoryProps'
import type { Action } from '../edison/factory-work'
import { brassTexture, steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import { HID_DETECTOR, HID_OUTAGES, hidDetectorDetent, hidIlluminance, restrikeWait, type HidRun } from './hid-simulation'
import type { HidManifold } from './hid-experiments'
import { hidScreenPoint, useHidDrag } from './useHidDrag'

const ENAMEL = '#3e5658'
const BRASS = '#aa8953'
const STEEL = '#89928b'
const RANGE = 1.13
const MANIFOLD_PIPE = new TubeGeometry(new CatmullRomCurve3([
  new Vector3(-0.45, 0.129, -0.81), new Vector3(-0.38, 0.13, -0.81), new Vector3(-0.30, 0.112, -0.79),
  new Vector3(-0.257, 0.07, -0.725), new Vector3(-0.22, 0.07, -0.59),
]), 22, 0.011, 8)

export function Dial({ label, scale, reading, reducedMotion }: { label: string; scale: number; reading: number | RefObject<number>; reducedMotion: boolean }) {
  const needle = useRef<Group>(null)
  const velocity = useRef(0)
  const face = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 400
    canvas.height = 270
    const ctx = canvas.getContext('2d')!
    const paper = ctx.createLinearGradient(0, 0, 0, 270)
    paper.addColorStop(0, '#ede8d0')
    paper.addColorStop(1, '#c9c1a1')
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, 400, 270)
    ctx.fillStyle = ctx.strokeStyle = '#272f2c'
    ctx.textAlign = 'center'
    ctx.font = 'bold 21px monospace'
    for (let i = 0; i <= 20; i++) {
      const mark = MathUtils.lerp(-RANGE, RANGE, i / 20)
      const major = i % 5 === 0
      const inner = major ? 151 : 160
      const x = Math.sin(mark)
      const y = -Math.cos(mark)
      ctx.lineWidth = major ? 3 : 1.6
      ctx.beginPath()
      ctx.moveTo(200 + x * inner, 208 + y * inner)
      ctx.lineTo(200 + x * 169, 208 + y * 169)
      ctx.stroke()
      if (major) ctx.fillText(String(Number((scale * i / 20).toFixed(2))), 200 + x * 131, 215 + y * 131)
    }
    ctx.font = 'bold 23px sans-serif'
    ctx.fillText(label, 200, 249)
    ctx.strokeStyle = 'rgba(94,78,53,0.35)'
    ctx.lineWidth = 4
    ctx.strokeRect(2, 2, 396, 266)
    ctx.font = '12px monospace'
    ctx.fillText('ZERO ADJ.', 200, 227)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    return texture
  }, [label, scale])
  useEffect(() => () => face.dispose(), [face])
  useFrame((_, delta) => {
    if (!needle.current) return
    const value = typeof reading === 'number' ? reading : reading.current
    const target = -MathUtils.lerp(-RANGE, RANGE, MathUtils.clamp(value / scale, 0, 1))
    if (reducedMotion) {
      needle.current.rotation.z = target
      velocity.current = 0
      return
    }
    const dt = Math.min(delta, 1 / 30)
    velocity.current = MathUtils.damp(velocity.current, (target - needle.current.rotation.z) * 16, 11, dt)
    needle.current.rotation.z = MathUtils.clamp(needle.current.rotation.z + dt * velocity.current, -RANGE - 0.034, RANGE + 0.034)
  })
  return <>
    <RoundedBox args={[0.433, 0.303, 0.024]} position-z={-0.017} radius={0.008} smoothness={2}>
      <meshStandardMaterial color="#292826" roughness={0.34} />
    </RoundedBox>
    <mesh>
      <planeGeometry args={[0.4, 0.27]} />
      <meshBasicMaterial map={face} />
    </mesh>
    <group ref={needle} name={label + ' needle'} position={[0, -0.073, 0.006]} rotation-z={RANGE}>
      <mesh position-y={0.072}>
        <cylinderGeometry args={[0.0015, 0.005, 0.171, 6]} />
        <meshStandardMaterial color="#85251b" roughness={0.46} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.012, 0.012, 0.008, 12]} />
        <meshStandardMaterial color={BRASS} metalness={0.72} roughness={0.36} />
      </mesh>
    </group>
    <mesh position-z={0.014} raycast={() => null}>
      <planeGeometry args={[0.403, 0.269]} />
      <meshPhysicalMaterial color="#e5eee6" roughness={0.12} clearcoat={0.75} transparent opacity={0.085} depthWrite={false} />
    </mesh>
  </>
}

function Screw({ at }: { at: [number, number, number] }) {
  return <group position={at}>
    <mesh rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[0.0105, 0.012, 0.009, 12]} />
      <meshStandardMaterial color={STEEL} metalness={0.72} roughness={0.33} />
    </mesh>
    <Block at={[0, 0, 0.005]} size={[0.016, 0.002, 0.002]} color="#313d3c" />
  </group>
}

export function HidSwitchgear({ run, distance, reducedMotion, selected, checking, onPower, onSelect, fraction, closing }: {
  run: HidRun; distance: number; reducedMotion: boolean; selected: boolean; checking: boolean
  onPower?: () => void; onSelect?: () => void; fraction: RefObject<number>; closing: boolean
}) {
  const lever = useRef<Group>(null)
  useFrame((_, delta) => {
    if (!lever.current) return
    const closed = run.power || (closing && fraction.current > SWITCH_CONTACT)
    const angle = closed ? 0.62 : -0.58
    lever.current.rotation.x = reducedMotion ? angle : MathUtils.damp(lever.current.rotation.x, angle, 17, delta)
  })
  const pilot = run.arc ? '#89ce92' : run.power || checking ? '#ffb85f' : '#654635'
  return <group rotation-y={0.35} onClick={onSelect && ((event) => { event.stopPropagation(); onSelect() })}>
    <RoundedBox args={[0.61, 0.408, 0.35]} position-y={0.204} radius={0.022} smoothness={2}>
      <meshPhysicalMaterial color={selected ? '#7c7962' : ENAMEL} bumpMap={steelTexture()} bumpScale={0.007} metalness={0.24} roughness={0.53} clearcoat={0.18} />
    </RoundedBox>
    <RoundedBox args={[0.587, 0.38, 0.024]} position={[0, 0.193, 0.18]} radius={0.012} smoothness={2}>
      <meshStandardMaterial color="#566863" bumpMap={steelTexture()} bumpScale={0.004} metalness={0.23} roughness={0.51} />
    </RoundedBox>
    <group position={[-0.05, 0.238, 0.2]} scale={0.91}>
      <Dial label="REL. ILLUMINANCE" scale={4} reading={hidIlluminance(run, distance)} reducedMotion={reducedMotion} />
    </group>
    {[-1, 1].flatMap((x) => [0.04, 0.35].map((y) => <Screw key={x + ':' + y} at={[x * 0.267, y, 0.201]} />))}
    <mesh position={[0.203, 0.297, 0.199]} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[0.028, 0.028, 0.018, 18]} /><meshStandardMaterial color="#292b28" metalness={0.21} roughness={0.44} />
    </mesh>
    <mesh position={[0.203, 0.297, 0.213]} scale={[0.020, 0.020, 0.012]}>
      <sphereGeometry args={[1, 16, 8]} /><meshPhysicalMaterial color={pilot} roughness={0.27} clearcoat={0.7} emissive={pilot} emissiveIntensity={run.power || checking ? 0.48 : 0} />
    </mesh>
    <FactorySign name="BALLAST" color="#a9ab90" at={[-0.055, 0.053, 0.197]} size={[0.33, 0.05]} />
    <group position={[0.205, 0.137, 0.207]}
      onClick={onPower && ((event) => { event.stopPropagation(); onPower() })}
      onPointerOver={onPower && ((event) => setSceneCursor(event, 'pointer'))}
      onPointerOut={onPower && ((event) => setSceneCursor(event, 'grab'))}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.044, 0.044, 0.017, 10]} />
        <meshStandardMaterial color={BRASS} bumpMap={brassTexture()} bumpScale={0.007} metalness={0.74} roughness={0.28} />
      </mesh>
      <group ref={lever} name="Ballast toggle">
        <mesh position-z={0.048} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.009, 0.014, 0.098, 16]} /><meshStandardMaterial color="#bfc2b2" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position-z={0.106} rotation-x={Math.PI / 2}>
          <capsuleGeometry args={[0.0165, 0.022, 4, 14]} /><meshPhysicalMaterial color="#3a211b" roughness={0.38} clearcoat={0.35} />
        </mesh>
      </group>
      {onPower && <mesh position-z={0.042}><boxGeometry args={[0.12, 0.15, 0.13]} /><meshBasicMaterial visible={false} /></mesh>}
    </group>
    {[-0.195, -0.130, -0.065, 0, 0.065, 0.130, 0.195].map((x) => <group key={x} position={[x, 0.409, -0.019]}>
      <RoundedBox args={[0.019, 0.005, 0.203]} radius={0.002} smoothness={1}>
        <meshStandardMaterial color="#202e2c" roughness={0.89} />
      </RoundedBox>
      <Block at={[0.008, 0.001, 0]} size={[0.004, 0.003, 0.174]} color="#687b70" />
    </group>)}
  </group>
}

export function HidPhotometer({ distance, reducedMotion, move }: { distance: number; reducedMotion: boolean; move?: (distance: number) => void }) {
  const rider = useRef<Group>(null)
  const thumbwheel = useRef<Group>(null)
  const { min, max, step, railScale } = HID_DETECTOR
  const middle = (min + max) * railScale / 2
  const drag = useHidDrag(move && ((event, area) => {
    const rail = event.eventObject.parent
    if (!rail) return
    const start = hidScreenPoint(rail, new Vector3(0, 0.09, min * railScale), event.camera, area)
    const end = hidScreenPoint(rail, new Vector3(0, 0.09, max * railScale), event.camera, area)
    const dx = end.x - start.x
    const dy = end.y - start.y
    const length = dx * dx + dy * dy
    const { clientX, clientY } = event.nativeEvent
    let detent = distance
    return (pointer) => {
      const travel = length < 100 ? (pointer.clientY - clientY) / 80
        : ((pointer.clientX - clientX) * dx + (pointer.clientY - clientY) * dy) / length
      const next = hidDetectorDetent(distance + travel * (max - min))
      if (next !== detent) { detent = next; move(next) }
    }
  }))
  useFrame((_, delta) => {
    if (rider.current) {
      const target = distance * railScale
      rider.current.position.z = reducedMotion ? target : MathUtils.damp(rider.current.position.z, target, 9, delta)
      if (thumbwheel.current) thumbwheel.current.rotation.x = rider.current.position.z * 34
    }
  })
  const wire = useMemo(() => new TubeGeometry(new CatmullRomCurve3([
    new Vector3(0, 0.06, 0.01), new Vector3(-0.13, 0.018, 0.055), new Vector3(-0.23, 0.008, 0.028), new Vector3(-0.32, 0.019, -0.04),
  ]), 13, 0.009, 5), [])
  useEffect(() => () => wire.dispose(), [wire])
  return <>
    <group onClick={move && ((event) => {
      event.stopPropagation()
      const z = event.eventObject.worldToLocal(event.point.clone()).z
      move(hidDetectorDetent(z / railScale))
    })} onPointerOver={move && ((event) => setSceneCursor(event, 'pointer'))} onPointerOut={move && ((event) => setSceneCursor(event, 'grab'))}>
      <RoundedBox args={[0.28, 0.044, 0.93]} position={[0, 0.023, middle]} radius={0.012} smoothness={2}>
        <meshStandardMaterial color="#374746" roughness={0.56} bumpMap={steelTexture()} bumpScale={0.005} />
      </RoundedBox>
      {[-0.072, 0.072].map((x) => <mesh key={x} position={[x, 0.056, middle]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.013, 0.013, 0.92, 12]} /><meshStandardMaterial color="#a9b1ae" metalness={0.76} roughness={0.28} />
      </mesh>)}
      {Array.from({ length: 25 }, (_, i) => <Block key={i} at={[0.11, 0.047, (min + i * step / 4) * railScale]}
        size={[i % 4 ? 0.018 : 0.046, 0.0016, i % 4 ? 0.0017 : 0.004]} color={i % 4 ? '#87918a' : '#d8ceaf'} />)}
    </group>
    <group ref={rider} name="Photometer carriage" position-z={railScale} {...drag}>
      {move && <mesh position-y={0.106}><boxGeometry args={[0.27, 0.124, 0.18]} /><meshBasicMaterial visible={false} /></mesh>}
      <RoundedBox args={[0.23, 0.061, 0.142]} position-y={0.081} radius={0.012} smoothness={2}>
        <meshStandardMaterial color="#687976" metalness={0.2} roughness={0.45} />
      </RoundedBox>
      <group ref={thumbwheel} name="Photometer thumbwheel" position={[0.108, 0.111, 0]}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.027, 0.027, 0.035, 16]} />
          <meshStandardMaterial color={BRASS} bumpMap={brassTexture()} bumpScale={0.006} metalness={0.69} roughness={0.37} />
        </mesh>
        {[0, Math.PI / 3, Math.PI * 2 / 3].map((angle) => <Block key={angle} at={[0.018, 0.016 * Math.sin(angle), 0.016 * Math.cos(angle)]}
          size={[0.004, 0.006, 0.006]} color="#e0bf80" />)}
      </group>
      <Block at={[0.118, 0.061, 0]} size={[0.045, 0.009, 0.003]} color="#dfaa62" />
      <mesh position-y={0.388}>
        <cylinderGeometry args={[0.022, 0.022, 0.56, 10]} />
        <meshStandardMaterial color="#a7aeaa" metalness={0.73} roughness={0.3} />
      </mesh>
      <group position-y={0.738} name="Photometer optical head">
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.079, 0.089, 0.137, 28, 1, true]} />
          <meshStandardMaterial color={ENAMEL} bumpMap={steelTexture()} bumpScale={0.006} metalness={0.36} roughness={0.35} />
        </mesh>
        <mesh position-z={0.07} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.080, 0.08, 0.012, 28]} />
          <meshStandardMaterial color="#3c5557" metalness={0.43} roughness={0.43} />
        </mesh>
        {[-0.077, -0.061, -0.045].map((z, i) => <mesh key={z} position-z={z}>
          <torusGeometry args={[0.077 - i * 0.007, i === 0 ? 0.011 : 0.005, 8, 28]} />
          <meshStandardMaterial color={i === 0 ? '#777c71' : '#293535'} metalness={i === 0 ? 0.64 : 0.3} roughness={0.36} />
        </mesh>)}
        <mesh position-z={-0.039} scale={[0.055, 0.055, 0.014]}>
          <sphereGeometry args={[1, 28, 14]} />
          <meshPhysicalMaterial color="#294847" clearcoat={1} roughness={0.13} ior={1.51} metalness={0.36} />
        </mesh>
        <Screw at={[0.035, 0, 0.078]} />
        <Screw at={[-0.035, 0, 0.078]} />
      </group>
      <mesh geometry={wire}><meshStandardMaterial color="#342f28" roughness={0.87} /></mesh>
    </group>
  </>
}

export function HidEnduranceTimer({ run, reducedMotion }: { run: HidRun; reducedMotion: boolean }) {
  const active = run.trial?.restart === null
  const seconds = active && run.trial
    ? run.power ? restrikeWait(run) : Math.max(0, run.trial.outage - run.trial.elapsed)
    : run.power && !run.arc ? restrikeWait(run) : 0
  return <group position={[0, 0.05, 0.01]}>
    <RoundedBox args={[0.87, 0.438, 0.55]} position={[0, 0.219, -0.09]} radius={0.029} smoothness={2}>
      <meshStandardMaterial color={ENAMEL} bumpMap={steelTexture()} bumpScale={0.007} metalness={0.24} roughness={0.53} />
    </RoundedBox>
    <RoundedBox args={[0.84, 0.378, 0.036]} position={[0, 0.198, 0.199]} radius={0.012} smoothness={2}>
      <meshStandardMaterial color="#516059" metalness={0.2} roughness={0.48} />
    </RoundedBox>
    <group position={[-0.13, 0.218, 0.224]}>
      <Dial label="SECONDS" scale={HID_OUTAGES[2]} reading={seconds} reducedMotion={reducedMotion} />
    </group>
    <Block at={[0.235, 0.246, 0.23]} size={[0.09, 0.065, 0.02]} color={active || seconds > 0 ? '#f7a44f' : '#654635'} glow={active || seconds > 0} />
    <Block at={[0.235, 0.13, 0.23]} size={[0.09, 0.065, 0.02]} color={run.arc ? '#8ac68e' : '#405446'} glow={run.arc} />
    <FactorySign name="RELAY" color="#a9ab90" at={[0.235, 0.312, 0.226]} size={[0.22, 0.052]} />
    <FactorySign name="ARC" color="#a9ab90" at={[0.235, 0.064, 0.226]} size={[0.22, 0.052]} />
    {[-1, 1].flatMap((x) => [0.046, 0.343].map((y) => <Screw key={x + ':' + y} at={[x * 0.393, y, 0.226]} />))}
  </group>
}

export function HidAssemblyTools({ lamp, action, fraction, reducedMotion, manifold, onValve, onVent }: {
  lamp: HidLamp; action: Action | null; fraction: RefObject<number>; reducedMotion: boolean; manifold: HidManifold
  onValve?: (opening: number) => void; onVent?: () => void
}) {
  const jaws = useRef<Group>(null)
  const valve = useRef<Group>(null)
  const pilot = useRef<MeshStandardMaterial>(null)
  const grains = useRef<Group>(null)
  const plunger = useRef<Group>(null)
  const pressure = useRef(1)
  const atTube = action?.slot === 'hidTubeJig'
  const atJacket = action?.slot === 'hidJacketJig'
  const dosing = atTube && action.effect === 'dose'
  const tubeEntrance = lamp === 'hps' ? -0.405 : -0.292
  const drag = useHidDrag(onValve && ((event, area) => {
    const center = hidScreenPoint(event.eventObject, new Vector3(), event.camera, area)
    const x = event.nativeEvent.clientX - center.x
    const y = event.nativeEvent.clientY - center.y
    const rim = Math.hypot(x, y) >= 7
    let angle = Math.atan2(y, x)
    let opening = manifold.opening
    let detent = opening
    return (pointer) => {
      const nx = pointer.clientX - center.x
      const ny = pointer.clientY - center.y
      const nextAngle = Math.atan2(ny, nx)
      const difference = Math.atan2(Math.sin(nextAngle - angle), Math.cos(nextAngle - angle))
      opening = MathUtils.clamp(rim ? opening - difference / 4.3 : manifold.opening + (x - nx) / 80, 0, 1)
      angle = nextAngle
      const next = Math.round(opening * 20) / 20
      if (next !== detent) { detent = next; onValve(next) }
    }
  }))
  useFrame((_, delta) => {
    const progress = MathUtils.clamp(fraction.current, 0, 1)
    const t = reducedMotion ? 0.72 : Math.sin(Math.PI * progress)
    if (jaws.current) {
      const squeeze = atTube && (action.effect === 'fit' || action.effect === 'seal') ? t : 0
      for (const jaw of jaws.current.children) {
        const x = Math.sign(jaw.position.x) * (0.32 - 0.076 * squeeze)
        jaw.position.x = reducedMotion ? x : MathUtils.damp(jaw.position.x, x, 15, delta)
      }
    }
    if (valve.current) {
      const angle = (atTube || atJacket) && (action.effect === 'pump' || action.effect === 'fill') ? t * 2.2 : manifold.opening * 4.3
      valve.current.rotation.z = reducedMotion || onValve ? angle : MathUtils.damp(valve.current.rotation.z, angle, 18, delta)
    }
    let reading = manifold.pressure
    if (atTube || atJacket) {
      if (action.effect === 'pump') reading = 1 - 0.93 * t
      else if (action.effect === 'fill') reading = 0.30 + 0.43 * t
    }
    pressure.current = reducedMotion ? reading : MathUtils.damp(pressure.current, reading, 7, delta)
    if (plunger.current) {
      const travel = dosing ? t * 0.047 : 0
      plunger.current.position.y = reducedMotion ? -travel : MathUtils.damp(plunger.current.position.y, -travel, 20, delta)
    }
    if (grains.current) {
      grains.current.visible = Boolean(dosing)
      if (dosing) grains.current.children.forEach((grain, i) => {
        const drop = reducedMotion ? 0.18 + i * 0.08 : (progress - 0.27 - i * 0.038) / 0.32
        grain.visible = drop > 0 && drop < 1
        if (!grain.visible) return
        const spread = Math.sin(drop * Math.PI) * (i % 2 ? 1 : -1)
        grain.position.set(MathUtils.lerp(-0.075, 0, drop) + spread * 0.007, 0.122 * (1 - drop ** 2), spread * 0.009)
        grain.rotation.set(i + drop * 4, drop * -2, i * 0.72)
      })
    }
    if (pilot.current) pilot.current.emissiveIntensity = (atTube || atJacket) && action.effect ? (reducedMotion ? 0.65 : t * 1.3) : manifold.opening * 0.67
  })
  return <>
    {[-0.57, -0.01, 0.64].map((z, i) => <group key={z} position={[0, 0, z]}>
      <Block at={[0, 0.018, 0]} size={[i === 2 ? 1.05 : 0.76, 0.035, 0.29]} color="#4e615d" />
      {[-0.26, 0.26].map((x) => <group key={x} position-x={x}>
        <Block at={[0, 0.047, 0]} size={[0.065, 0.062, 0.22]} color="#73807b" />
        <group position={[0, 0.079, -0.074]} rotation-x={-Math.PI / 2}><Screw at={[0, 0, 0]} /></group>
        <group position={[0, 0.079, 0.074]} rotation-x={-Math.PI / 2}><Screw at={[0, 0, 0]} /></group>
      </group>)}
    </group>)}
    <group ref={jaws} position={[0, 0.06, -0.57]} name="Arc tube clamping jaws">
      {[-1, 1].map((side) => <group key={side} position-x={side * 0.32}>
        <RoundedBox args={[0.09, 0.15, 0.23]} position-y={0.06} radius={0.008} smoothness={2}>
          <meshStandardMaterial color={STEEL} bumpMap={steelTexture()} bumpScale={0.008} metalness={0.59} roughness={0.4} />
        </RoundedBox>
        <Block at={[side * -0.07, 0.074, 0]} size={[0.07, 0.052, 0.13]} color={BRASS} />
        {[-0.035, 0, 0.035].map((z) => <Block key={z} at={[side * -0.105, 0.075, z]} size={[0.003, 0.034, 0.005]} color="#6f6248" />)}
        <Screw at={[0, 0.078, 0.116]} />
      </group>)}
    </group>
    <group position={[-0.55, 0.12, -0.88]}>
      <RoundedBox args={[0.34, 0.23, 0.32]} radius={0.015} smoothness={2}>
        <meshStandardMaterial color={ENAMEL} bumpMap={steelTexture()} bumpScale={0.005} metalness={0.24} roughness={0.51} />
      </RoundedBox>
      <group position={[0.031, 0.129, 0.082]} scale={0.48} rotation-x={-0.49}>
        <Dial label="REL. PRESSURE" scale={1} reading={pressure} reducedMotion={reducedMotion} />
      </group>
      <group position={[-0.061, 0.015, 0.174]} ref={valve} name="Gas manifold valve" {...drag}>
        <mesh><torusGeometry args={[0.05, 0.008, 8, 24]} /><meshStandardMaterial color="#977557" metalness={0.76} roughness={0.34} /></mesh>
        {[0, Math.PI / 3, Math.PI * 2 / 3].map((angle) => <mesh key={angle} rotation-z={angle}>
          <boxGeometry args={[0.094, 0.011, 0.018]} /><meshStandardMaterial color={BRASS} metalness={0.64} roughness={0.42} />
        </mesh>)}
        <Screw at={[0, 0, 0.011]} />
        {onValve && <mesh><circleGeometry args={[0.072, 20]} /><meshBasicMaterial visible={false} side={DoubleSide} /></mesh>}
      </group>
      <group position={[0.093, -0.044, 0.173]} name="Manifold bleed valve" onClick={onVent && ((event) => { event.stopPropagation(); onVent() })}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.024, 0.024, 0.025, 12]} /><meshStandardMaterial color={BRASS} metalness={0.7} roughness={0.43} />
        </mesh>
        <Block at={[0, 0, 0.015]} size={[0.034, 0.006, 0.004]} color="#594537" />
      </group>
      <mesh position={[0.091, 0.034, 0.17]}>
        <sphereGeometry args={[0.024, 10, 6]} />
        <meshStandardMaterial ref={pilot} color="#745234" emissive="#ef9b4e" emissiveIntensity={0} />
      </mesh>
    </group>
    <mesh geometry={MANIFOLD_PIPE}><meshStandardMaterial color="#ae7950" metalness={0.74} roughness={0.33} /></mesh>
    {dosing && <group name="Dosing chute" position={[tubeEntrance, 0.116, -0.57]}>
      <mesh position={[-0.037, 0.062, 0]} rotation-z={0.56}>
        <cylinderGeometry args={[0.023, 0.018, 0.147, 18, 1, true]} />
        <meshPhysicalMaterial color="#dae8df" roughness={0.17} clearcoat={0.85} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <group ref={plunger}>
        <mesh position={[-0.083, 0.148, 0]} rotation-z={0.56}>
          <cylinderGeometry args={[0.013, 0.012, 0.073, 14]} />
          <meshStandardMaterial color="#a8a99f" metalness={0.66} roughness={0.35} />
        </mesh>
      </group>
      <group ref={grains} name="Dose grains">
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} visible={false} raycast={() => null}>
          <icosahedronGeometry args={[0.008 + i % 3 * 0.002, lamp === 'hps' ? 1 : 0]} />
          <meshStandardMaterial color={lamp === 'hps' ? '#b4b9ad' : '#c4aa67'} metalness={lamp === 'hps' ? 0.79 : 0.15} roughness={0.35} />
        </mesh>)}
      </group>
    </group>}
  </>
}
