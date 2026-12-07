import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, TubeGeometry, Vector3 } from 'three'
import type { OrbitControls as OrbitHandle } from 'three-stdlib'
import type { HidLamp, HidPart } from '@/data/hid-era'
import { leAudio } from '@/lib/explorer-audio'
import { useExplorer } from '@/lib/explorer-store'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { CampusWorker, getWorkState, StationWork, type PieceProps } from '../campus/CampusWork'
import type { CampusPoint } from '../campus/campus-position'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import { FactorySign } from '../edison/FactoryProps'
import type { CampusJobScenario } from '../edison/campus-scenarios'
import { SLOTS } from '../edison/factory-work'
import { plasterTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import HidCeramics from './HidCeramics'
import { HidLabConduit, HidSpecimenCabinet, HidWorkLamp, type HidDrawer, type HidTaskLamp } from './HidBenchDetails'
import { HidDust } from './HidDust'
import { HidComparisonRig, HidFaultRig } from './HidExperimentRigs'
import { HidAssemblyTools, HidEnduranceTimer, HidPhotometer, HidSwitchgear } from './HidInstruments'
import { HidJobPiece, HidLampModel, useHidColor } from './HidLamp'
import { HidSite, YardFloodlight } from './HidSite'
import {
  HID_BENCHES, HID_BENCH_IDS, HID_COMPARE_TABLE, HID_FOCUSES, hidRoomAt, hidStationOrigin, hidWorkSpot, routeHid, stepHid,
  type HidBench, type HidFocus, type HidRoom,
} from './hid-layout'
import type { HidCheck, HidComparison, HidFault, HidManifold } from './hid-experiments'
import { hidOutput, type HidRun } from './hid-simulation'

export type HidTarget = WalkTarget & { focus?: HidFocus }

const groundHeight = () => 0
const [ox, , oz] = hidStationOrigin('test')
const [sx, sy, sz] = SLOTS.hidTestHolder.point
const TEST_LAMP = { x: ox + sx, y: sy, z: oz + sz }
const POWER_LEAD = new TubeGeometry(new CatmullRomCurve3([
  new Vector3(-0.59, 0.045, 0.82), new Vector3(-0.72, 0.020, 0.75), new Vector3(-0.71, 0.017, 0.52),
  new Vector3(-0.47, 0.017, 0.27), new Vector3(-0.41, 0.017, 0.05), new Vector3(-0.207, 0.039, -0.07),
]), 30, 0.015, 9)

function Worktable({ width, depth }: { width: number; depth: number }) {
  return <>
    <RoundedBox args={[width, 0.11, depth]} position-y={0.995} radius={0.014} smoothness={2} receiveShadow>
      <meshStandardMaterial color="#d9d7c1" map={plasterTexture(23)} bumpMap={plasterTexture(23)} bumpScale={0.012} roughness={0.65} />
    </RoundedBox>
    <Block at={[0, 0.952, 0]} size={[width + 0.001, 0.025, depth + 0.001]} color="#655d48" />
    <Block at={[0, 0.888, 0]} size={[width - 0.08, 0.12, depth - 0.08]} color="#667d73" />
    {[-1, 1].map((side) => <group key={side} position-x={side * (width / 2 - 0.16)}>
      <Block at={[0, 0.44, 0]} size={[0.09, 0.88, depth - 0.12]} color="#62716b" />
      <Block at={[0, 0.22, 0]} size={[0.16, 0.08, depth - 0.04]} color="#4b5a55" />
    </group>)}
  </>
}

type FaultCircuit = { state: HidFault; onPower?: () => void; onCheck?: (check: HidCheck) => void }

function Displays({ sintered, backlight, firingStarted, run, fault, reducedMotion, visit }: {
  sintered: boolean; backlight: boolean; firingStarted: number | null; run: HidRun; reducedMotion: boolean; visit: (id: HidFocus) => void
  fault: FaultCircuit | null
}) {
  return (['institute', 'exhibit', 'research', 'endurance'] as const).map((id) => {
    const { x, z, name } = HID_FOCUSES[id]
    return <group key={id} position={[x, 0, z]} onClick={(event) => { event.stopPropagation(); visit(id) }}>
      <Worktable width={2.5} depth={1.15} />
      <FactorySign name={name} color="#e3d2a9" at={[0, 0.88, 0.59]} size={[2.38, 0.26]} />
      {id === 'institute' && <>
        <Block at={[-0.54, 1.073, -0.11]} size={[0.78, 0.06, 0.56]} color="#626754" />
        <Block at={[0.32, 1.071, 0.041]} size={[0.44, 0.05, 0.58]} color="#e6daba" />
        <Block at={[0.53, 1.103, 0.1]} size={[0.018, 0.018, 0.35]} color="#394845" />
        <FactorySign name="NELA PARK · RESEARCH RECORDS" color="#ebd6ad" at={[0, 1.54, -0.37]} size={[2.12, 0.58]} />
      </>}
      {id === 'exhibit' && <>
        <group position={[-0.68, 1.05, 0.02]} scale={0.69}><HidLampModel lamp="mh" /></group>
        <group position={[0.61, 1.05, 0.02]} scale={0.69}><HidLampModel lamp="hps" /></group>
        <FactorySign name="MULTI-VAPOR  /  LUCALOX" color="#ebd6ad" at={[0, 1.67, -0.45]} size={[2.34, 0.66]} />
      </>}
      {id === 'research' && <group position-y={1.05}>
        <HidCeramics sintered={sintered} backlight={backlight} firingStarted={firingStarted} reducedMotion={reducedMotion} />
      </group>}
      {id === 'endurance' && (fault ? <group position-y={1.05}>
        <HidFaultRig fault={fault.state} onPower={fault.onPower} onCheck={fault.onCheck} reducedMotion={reducedMotion} />
      </group> : <>
        <group position={[-0.09, 1.05, 0]}><HidEnduranceTimer run={run} reducedMotion={reducedMotion} /></group>
        <FactorySign name="INTERRUPTION TIMER" color="#ecd4a5" at={[0, 1.61, -0.33]} size={[1.62, 0.47]} />
      </>)}
    </group>
  })
}

export default function HidFloor({ controls, scenario, job, buildLamp, room, focus, framing, blocked, reducedMotion, run, selected, cutaway,
  sintered, backlight, firingStarted, distance, aim, comparison, fault, assembly, walk, visit, onBench, onRoom, onArrive, selectPart, onPower, onDetector }: {
  controls: RefObject<CampusControls<HidTarget>>; scenario: CampusJobScenario; job: CampusJob; buildLamp: HidLamp
  room: HidRoom; focus: HidFocus | null; framing: HidFocus | null; blocked: boolean; reducedMotion: boolean
  run: HidRun; selected: HidPart | undefined; cutaway: boolean; sintered: boolean; backlight: boolean
  firingStarted: number | null; distance: number; aim: number
  comparison: { pair: HidComparison; distance: number; drawer: HidDrawer | null; onPower: () => void; onDistance: (value: number) => void; onDrawer: (id: HidDrawer) => void }
  fault: FaultCircuit | null
  assembly: { manifold: HidManifold; workLamp: HidTaskLamp; onValve: (opening: number) => void; onVent: () => void; onAim: (angle: number) => void; onLight: () => void }
  walk: (point: CampusPoint) => void; visit: (focus: HidFocus) => void; onBench: (bench: HidBench) => void
  onRoom: (room: HidRoom) => void; onArrive: (target: HidTarget) => void; selectPart: (part: HidPart) => void
  onPower: () => void; onDetector: (distance: number) => void
}) {
  const photo = useExplorer((s) => s.photoMode)
  const night = useExplorer((s) => s.nightMode)
  const orbit = useRef<OrbitHandle>(null)
  const cameraReady = useRef(false)
  const lastFrame = useRef('')
  const nextFrame = useRef('')
  const reset = useRef(false)
  const currentRoom = useRef<HidRoom>('yard')
  const nextHum = useRef(0)
  const [cameraAim, target, desired] = useMemo(() => [new Vector3(), new Vector3(), new Vector3()], [])
  const inspection = focus === framing && !blocked && focus !== null
  const active = (id: HidFocus) => inspection && focus === id && !photo && !job.disabled
  const macro = inspection && focus === 'test' && selected && selected !== 'gear' ? selected : undefined
  const frame = framing && HID_FOCUSES[framing]
  const interior = frame ? frame.room : room
  const color = useHidColor(run)
  const output = hidOutput(run)
  const work = getWorkState(scenario, job)
  const walker = useCampusWalker({ controls, animation: job.animation, reducedMotion, speed: 8, floor: groundHeight,
    origin: hidStationOrigin, route: routeHid, step: stepHid, onArrive,
    onMove: (point) => {
      const location = hidRoomAt(point)
      if (location === currentRoom.current) return
      currentRoom.current = location
      onRoom(location)
    },
  })
  const visuals = { bound: false, showProcess: false, twirlTestLamp: true, renderPiece: (props: PieceProps) =>
    <HidJobPiece {...props} lamp={buildLamp} fitted={work.afterEffect('fit')} charged={work.afterEffect('dose')}
      supported={work.afterEffect('mount')} based={work.afterEffect('solder')} action={job.animation} fraction={walker.fraction} reducedMotion={reducedMotion} /> }

  useLayoutEffect(() => {
    const resetCamera = () => { reset.current = true }
    window.addEventListener('le:reset-camera', resetCamera)
    return () => {
      window.removeEventListener('le:reset-camera', resetCamera)
      leAudio.ballastHum(0)
    }
  }, [])

  useFrame(({ camera, clock, size }, delta) => {
    const dt = Math.min(delta, 0.22)
    const st = useExplorer.getState()
    const position = walker.advance(dt, Boolean(framing || photo || blocked || st.transitioning || st.panel || st.achievementsOpen))
    if (!position) return
    if (clock.elapsedTime >= nextHum.current) {
      nextHum.current = clock.elapsedTime + 0.12
      let loudness = 0
      let direction = 0
      const supplies = [run.power && TEST_LAMP, comparison.pair.mh.power && HID_FOCUSES.compare, fault?.state.run.power && HID_FOCUSES.endurance]
      for (const supply of supplies) {
        if (!supply || st.transitioning) continue
        const dx = supply.x - position.x
        const dz = supply.z - position.z
        const range = Math.hypot(dx, dz)
        const proximity = Math.max(0, 1 - range / 8) ** 2
        if (proximity <= loudness) continue
        loudness = proximity
        direction = (dx * camera.matrixWorld.elements[0] + dz * camera.matrixWorld.elements[2]) / Math.max(0.8, range)
      }
      leAudio.ballastHum(loudness * (room === 'laboratory' ? 1 : 0.20), direction * 0.63)
    }
    if (photo) {
      if (lastFrame.current !== 'photo') orbit.current?.target.copy(cameraAim)
      lastFrame.current = 'photo'
      return
    }
    const portrait = MathUtils.clamp(1 - size.width / size.height, 0, 0.85)
    const frameKey = inspection ? `${focus}:${macro ?? ''}:${Boolean(fault)}:${size.width}:${size.height}` : ''
    if (inspection && lastFrame.current === frameKey && !reset.current) return
    nextFrame.current = frameKey
    lastFrame.current = ''
    if (macro) {
      const low = macro === 'reservoir' || macro === 'fill'
      const y = TEST_LAMP.y + (low ? 0.49 : 0.69) - portrait * 0.57
      const back = low ? 1.08 + portrait * 0.67 : 1.47 + portrait * 1.8
      target.set(TEST_LAMP.x + 0.14, y, TEST_LAMP.z + 0.025)
      desired.set(target.x + (low ? 0.48 : 0.70), y + 0.42 + portrait * 0.13, target.z + back)
    } else if (framing === 'test') {
      target.set(TEST_LAMP.x - 0.12, 1.66 - portrait * 0.85, TEST_LAMP.z + 0.38)
      desired.set(TEST_LAMP.x + 2.06, 2.55 + portrait * 0.15, TEST_LAMP.z + 2.7 + portrait * 1.14)
    } else if (framing === 'compare') {
      const { x, z } = HID_FOCUSES.compare
      target.set(x + 0.30 - portrait * 0.48, 1.29 - portrait * 1.04, z + 0.08)
      desired.set(x + 0.58, 2.64 + portrait * 0.23, z + 3.06 + portrait * 7.6)
    } else if (framing === 'assembly') {
      const { x, z } = HID_FOCUSES.assembly
      target.set(x - 0.15, 1.23 - portrait * 0.49, z - 0.45)
      desired.set(x + 0.83, 2.26 + portrait * 0.43, z + 1.77 + portrait * 2.5)
    } else if (frame) {
      const yard = framing === 'yard'
      const close = framing === 'research' || framing === 'endurance'
      target.set(frame.x, yard ? 2.12 : 1.23 - portrait * 0.32, frame.z)
      desired.set(frame.x + (yard ? 3.5 : close ? 1.15 : 1.9), yard ? 5 : close ? 2.46 : 3.27,
        frame.z + (yard ? 4 : close ? 2.68 : 3.8) + portrait * 1.55)
    } else if (job.animation?.effect && !reducedMotion) {
      const { station, point } = SLOTS[job.animation.slot]
      const [x, , z] = hidStationOrigin(station)
      target.set(x + point[0], point[1] + 0.13, z + point[2])
      desired.set(target.x + 1.24, target.y + 1.35, target.z + 2.44 + portrait)
    } else {
      const outdoors = currentRoom.current === 'yard'
      desired.set(position.x + (outdoors ? 3.0 : 1.5), outdoors ? 14.5 + portrait * 2.6 : 6.2, position.z + (outdoors ? 6.0 : 5.6) + portrait * 3.5)
      target.set(position.x + (outdoors ? 0.8 : 0), outdoors ? 0.8 : 0.8, position.z - (outdoors ? 3.8 : 1.3))
    }
    const blend = !cameraReady.current || reducedMotion || reset.current ? 1 : 1 - Math.exp(-dt * (inspection ? 13 : 6.8))
    camera.position.lerp(desired, blend)
    cameraAim.lerp(target, blend)
    if (inspection && camera.position.distanceToSquared(desired) < 0.0004 && cameraAim.distanceToSquared(target) < 0.0004) {
      camera.position.copy(desired)
      cameraAim.copy(target)
      lastFrame.current = frameKey
    }
    camera.lookAt(cameraAim)
    if (inspection && orbit.current) {
      orbit.current.target.copy(cameraAim)
      orbit.current.update()
    }
    cameraReady.current = true
    reset.current = false
  }, -2)

  const canInspect = active('test')
  const canCompare = active('compare')
  const canAssemble = active('assembly')
  const puttingLampIn = job.animation?.slot === 'hidTestHolder' && job.animation.verb === 'place'
  const switchAction = job.animation?.slot === 'hidTestSwitch' ? job.animation.effect : undefined
  return <>
    <HidSite interior={interior} night={night} reducedMotion={reducedMotion} walk={walk} />
    <HidLabConduit room={interior} />
    <Displays sintered={sintered} backlight={backlight} firingStarted={firingStarted} run={run} reducedMotion={reducedMotion} visit={visit}
      fault={fault && (active('endurance') ? fault : { state: fault.state })} />
    <group position={[HID_FOCUSES.compare.x, 0, HID_FOCUSES.compare.z]} onClick={(event) => { event.stopPropagation(); visit('compare') }}>
      <Worktable {...HID_COMPARE_TABLE} />
      <FactorySign name="LAMP COMPARISON" color="#dcd5ac" at={[0.59, 0.885, 1.068]} size={[1.12, 0.10]} />
      <HidSpecimenCabinet open={comparison.drawer} toggle={canCompare ? comparison.onDrawer : undefined} reducedMotion={reducedMotion} />
      <group position-y={1.05}><HidComparisonRig pair={comparison.pair} distance={comparison.distance} reducedMotion={reducedMotion}
        onPower={canCompare ? comparison.onPower : undefined} onDistance={canCompare ? comparison.onDistance : undefined} /></group>
    </group>
    <YardFloodlight color={color} output={output} aim={aim} night={night} reducedMotion={reducedMotion} visit={() => visit('yard')} />
    {HID_BENCH_IDS.map((station) => {
      const { x, z } = HID_BENCHES[station]
      return <group key={station}>
        <group position={[x, 0, z]} onClick={(event) => { event.stopPropagation(); onBench(station) }}>
          <Worktable width={1.55} depth={2.3} />
          <FactorySign name={scenario.stations[station].name} color="#dcd5ac" at={[0, 0.87, 1.16]} size={[1.66, 0.28]} />
          {station === 'assembly' && <group position-y={1.05}>
            <HidAssemblyTools lamp={buildLamp} action={job.animation} fraction={walker.fraction} reducedMotion={reducedMotion} manifold={assembly.manifold}
              onValve={canAssemble ? assembly.onValve : undefined} onVent={canAssemble ? assembly.onVent : undefined} />
            <HidWorkLamp lamp={assembly.workLamp} reducedMotion={reducedMotion}
              aim={canAssemble ? assembly.onAim : undefined} toggle={canAssemble ? assembly.onLight : undefined} />
          </group>}
          {station === 'stores' && [-0.7, 0, 0.64].map((z) => <Block key={z} at={[0, 1.063, z]} size={[1.37, 0.025, 0.52]} color="#737969" />)}
        </group>
        <group position={hidStationOrigin(station)}>
          <StationWork station={station} job={job} work={work} visuals={visuals} walker={walker} origin={hidStationOrigin(station)} spotFor={hidWorkSpot}
            reducedMotion={reducedMotion} onBench={() => onBench(station)} hidePart={(part, slot) => part === 'lamp' && slot === 'hidTestHolder'} />
        </group>
      </group>
    })}
    <group position={[TEST_LAMP.x, 1.05, TEST_LAMP.z]} onClick={!blocked && !photo && !focus ? (event) => {
      event.stopPropagation()
      onBench('test')
    } : undefined}>
      <mesh position={[-0.13, 0.001, 0.04]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[0.9, 0.66]} />
        <meshBasicMaterial color="#322c21" map={makeSoftDiscTexture()} opacity={0.32} transparent depthWrite={false} />
      </mesh>
      <RoundedBox args={[0.48, 0.069, 0.37]} position-y={0.0345} radius={0.017} smoothness={2}>
        <meshStandardMaterial color="#53645e" metalness={0.3} roughness={0.51} />
      </RoundedBox>
      <mesh geometry={POWER_LEAD}><meshStandardMaterial color="#39362f" roughness={0.76} /></mesh>
      <mesh position-y={0.074}>
        <cylinderGeometry args={[0.146, 0.158, 0.038, 32]} />
        <meshPhysicalMaterial color="#d0c5a9" bumpMap={plasterTexture(17)} bumpScale={0.004} roughness={0.51} clearcoat={0.35} />
      </mesh>
      <mesh position-y={0.087} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.132, 0.007, 8, 32]} /><meshStandardMaterial color="#a89e83" roughness={0.56} />
      </mesh>
      {[-0.194, 0.194].map((x) => <group key={x} position={[x, 0.074, 0.113]}>
        <mesh><cylinderGeometry args={[0.016, 0.019, 0.009, 12]} /><meshStandardMaterial color="#a59b7d" metalness={0.73} roughness={0.29} /></mesh>
        <Block at={[0, 0.005, 0]} size={[0.022, 0.002, 0.004]} color="#464541" />
      </group>)}
      {!puttingLampIn && <group position-y={TEST_LAMP.y - 1.05}><HidLampModel lamp={run.lamp} color={color} output={output} heat={run.heat}
        cutaway={cutaway} selected={selected} pick={canInspect ? selectPart : undefined} reducedMotion={reducedMotion} /></group>}
      <HidPhotometer distance={distance} reducedMotion={reducedMotion} move={canInspect ? onDetector : undefined} />
      <group position={[-0.58, 0, 0.99]}>
        <HidSwitchgear run={run} distance={distance} selected={selected === 'gear'} checking={switchAction === 'fit'} closing={switchAction === 'light'}
          fraction={walker.fraction} reducedMotion={reducedMotion} onPower={canInspect && run.trial?.restart !== null ? onPower : undefined}
          onSelect={canInspect ? () => selectPart('gear') : undefined} />
      </group>
      <pointLight position={[0, 0.75, 0]} intensity={output * 3.2} distance={4} color={color} />
      {output > 0 && interior === 'laboratory' && <group position={[0, 0.48, 0.07]} rotation-x={-0.36}>
        <HidDust name="Dust in the test lamp's light" length={1.8} radius={0.74} size={0.021} color={color} opacity={output * 0.66} reducedMotion={reducedMotion} interactive />
      </group>}
    </group>
    <CampusWorker scenario={scenario} job={job} work={work} visuals={visuals} walker={walker} reducedMotion={reducedMotion} visible={!framing} />
    {(photo || inspection) && <OrbitControls ref={orbit} makeDefault target={cameraAim} enablePan={photo} enableDamping={photo} minDistance={0.65}
      onStart={() => { if (inspection && !photo) lastFrame.current = nextFrame.current }}
      maxDistance={photo ? 30 : focus === 'compare' ? 8.9 : 6.3} maxPolarAngle={photo ? 1.55 : 1.5} />}
  </>
}
