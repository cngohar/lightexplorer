'use client'

import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera, Vector3, type Group, type Sprite } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useExplorer } from '@/lib/explorer-store'
import type { TrialCandidate } from '@/data/trial-candidates'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import type { LampComponentId } from '@/data/types'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'
import { CampusWorker, getWorkState, StationWork, type PieceProps } from '../campus/CampusWork'
import type { CampusPoint } from '../campus/campus-position'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import { FactoryBench, FactoryPiece, PumpLine } from '../edison/FactoryProps'
import { sampleSlot } from '../edison/campus-work'
import type { CampusScenario } from '../edison/campus-scenarios'
import { SLOTS, type PrototypeEffect, type StationId } from '../edison/factory-work'
import { BenchProp, LampBench, MaterialApparatus, TrialApparatus, VacuumApparatus } from '../Laboratory'
import { getComponentWorldPos } from '../lamp/EdisonLamp'
import { Block } from '../WorkshopAvatar'
import { SprengelTubes } from '../BenchEquipment'
import MenloScene from './MenloScene'
import { CARBON_TEST_DEFLECTION, type MuffleWeight } from './menlo-campaign'
import { TEST_BENCH, VACUUM_BENCH, TOUR_ROOMS, menloFrame } from './menlo-camera'
import { GENERATOR, UPPER, WORKSTATIONS, floorHeight, menloWorkSpot, placeAt, routeMenlo, segmentWalk, stationOrigin, stationRoom, stepOnCampus, type MenloFocus, type MenloRoom } from './menlo-layout'
import type { MenloProp } from './menlo-evidence'

export type MenloTarget = WalkTarget & { focus?: MenloFocus; afterVisit?: () => void }

function walkStep(from: CampusPoint, next: CampusPoint) {
  const seek = (point: CampusPoint) => {
    const goal = stepOnCampus(from, point)
    return segmentWalk(from, goal) ? goal : null
  }
  return seek(next) ?? seek({ x: next.x, z: from.z }) ?? seek({ x: from.x, z: next.z }) ?? from
}

function CarbonBakeSmoke({ fraction, reducedMotion }: { fraction: RefObject<number>; reducedMotion: boolean }) {
  const vapour = useRef<Group>(null)
  const smoke = useRef<Sprite>(null)
  const texture = useMemo(() => makeSoftDiscTexture(), [])

  useFrame(() => {
    if (!vapour.current || !smoke.current) return
    const t = reducedMotion ? 0.8 : fraction.current
    const spread = MathUtils.smoothstep(t, 0.42, 0.95)
    vapour.current.visible = spread > 0
    smoke.current.position.set(0.04 + spread * 0.19, 0.12 + spread * 0.49, 0)
    smoke.current.scale.setScalar(0.17 + spread * 0.63)
    smoke.current.material.opacity = 0.85 * Math.sin(Math.PI * spread)
  })

  return <group ref={vapour} name="Yellow oil and smoke from rapid heating" position={SLOTS.carbonOven.point} visible={false}>
    <mesh position={[0.09, 0.078, 0.02]} scale={[0.095, 0.022, 0.04]}>
      <sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#d4a12d" roughness={0.27} />
    </mesh>
    <sprite ref={smoke}><spriteMaterial map={texture} transparent depthWrite={false} /></sprite>
  </group>
}

export default function MenloFloor({ job, scenario, prototypeEffect, rapidBake, controls, reducedMotion, room, blocked, walk, onRoom, onVisit, onArrive, onBench, onTongs, dynamoOn, rackAmps, onGenerator, pins, onProp, watchSet, matchStrike, trialCandidate, sootSample, oxideColor, december, weight, warped, screwGhost }: {
  job: CampusJob
  scenario: CampusScenario
  prototypeEffect?: PrototypeEffect
  rapidBake: boolean
  controls: RefObject<CampusControls<MenloTarget>>
  reducedMotion: boolean
  room: MenloRoom
  blocked: boolean
  walk: (point: CampusPoint) => void
  onRoom: (room: MenloRoom) => void
  onVisit: (focus: MenloFocus) => void
  onArrive: (focus: MenloFocus) => void
  onBench: (station: StationId) => void
  onTongs: () => void
  dynamoOn: boolean
  rackAmps: number[]
  onGenerator: () => void
  pins: boolean
  onProp: (id: MenloProp) => void
  watchSet: boolean
  matchStrike: RefObject<number>
  trialCandidate: TrialCandidate | null
  sootSample: boolean
  oxideColor?: string
  december: boolean
  weight: MuffleWeight | null
  warped: boolean
  screwGhost: boolean
}) {
  const { stations } = scenario
  const { shift, animation, done } = job
  const work = getWorkState(scenario, job)
  const { station, sealed, demo, activeDemo, samplePart } = work
  const [cameraAim, desired, aim, component] = useMemo(() => [new Vector3(), new Vector3(), new Vector3(), new Vector3()], [])
  const orbit = useRef<OrbitControlsImpl>(null)
  const inspectionFrame = useRef('')
  const resetCamera = useRef(false)
  const followReady = useRef(false)
  const currentRoom = useRef<MenloRoom>('yard')
  const focus = useExplorer((s) => s.menloFocus)
  const tour = useExplorer((s) => s.tourStep)
  const photo = useExplorer((s) => s.photoMode)
  const build = useExplorer((s) => s.buildActive)
  const night = useExplorer((s) => s.nightMode)
  const demoLight = useExplorer((s) => (s.demonstration && s.activeTool === 'history') || s.tourStep === 0 || s.tourStep === 4)
  const visibleRoom = TOUR_ROOMS[tour] ?? room
  const walker = useCampusWalker({
    controls, animation, reducedMotion, speed: 7.5, floor: floorHeight, origin: stationOrigin,
    route: routeMenlo, step: walkStep,
    onMove: (next) => {
      const location = placeAt(next)
      if (location !== currentRoom.current) {
        currentRoom.current = location
        onRoom(location)
      }
    },
    onArrive: (target) => {
      if (target.action) job.operate(target.action)
      else if (target.focus) {
        onArrive(target.focus)
        target.afterVisit?.()
      }
    },
  })
  const { fraction } = walker

  useLayoutEffect(() => {
    const reset = () => { resetCamera.current = true }
    window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [])

  useFrame(({ camera, size }, rawDelta) => {
    const dt = MathUtils.clamp(rawDelta, 0, 0.11)
    const st = useExplorer.getState()
    const frozen = Boolean(st.menloFocus || st.photoMode || st.tourStep >= 0 || blocked || st.panel || st.achievementsOpen)
    const position = walker.advance(dt, frozen)
    if (!position || st.photoMode) {
      inspectionFrame.current = ''
      return
    }

    const inspectionOrbit = st.menloFocus === 'test' && st.tourStep < 0 && !st.buildActive ? orbit.current : null
    const focusedPart = resetCamera.current ? null : st.focusId
    const frameKey = inspectionOrbit ? `${st.mode}:${focusedPart}:${pins}:${size.width}:${size.height}` : ''
    // Once framed, let the visitor's orbit own the camera until the view changes.
    if (inspectionOrbit && inspectionFrame.current === frameKey && !resetCamera.current) return
    inspectionFrame.current = frameKey
    const frame = menloFrame(st.menloFocus, st.tourStep, st.buildStep, st.mode === 'exploded')
    const outside = currentRoom.current === 'yard'
    const aspect = size.width / size.height
    const portrait = MathUtils.clamp((1 - aspect) * 1.45, 0, 1)
    if (frame) {
      desired.set(frame[0], frame[1], frame[2])
      aim.set(frame[3], frame[4], frame[5])
      const tourPart = EDISON_TOUR_STOPS[st.tourStep]?.focusPart
      if (tourPart) aim.copy(getComponentWorldPos(tourPart, component)).add(component.set(...TEST_BENCH))
      if (st.menloFocus === 'test' && focusedPart && st.tourStep < 0 && !st.buildActive) {
        getComponentWorldPos(focusedPart as LampComponentId, component).add(aim.set(...TEST_BENCH))
        aim.copy(component)
        desired.set(component.x - 0.23, component.y + 0.18, component.z + 0.9)
      }
      const generator = st.tourStep < 0 && st.menloFocus === 'generator'
      const vacuum = st.tourStep < 0 && st.menloFocus === 'vacuum'
      const pullback = st.tourStep === 0 ? 4 : st.menloFocus === 'trials' ? 6.1 : generator ? 5.65 : vacuum ? 2.4 : 0.85
      desired.z += portrait * pullback
      if (st.tourStep < 0) {
        const aimOffset = st.menloFocus === 'trials' ? -0.7 : generator ? -1.53 : st.menloFocus === 'test' && pins ? 0.18 : -0.48
        aim.y += portrait * aimOffset
        if (st.menloFocus === 'trials') desired.x = MathUtils.lerp(desired.x, aim.x, portrait)
        if (generator) aim.x = MathUtils.lerp(aim.x, GENERATOR.x + 0.17, portrait)
        if (vacuum) aim.x += portrait * 0.31
      }
    } else {
      desired.set(position.x + (outside ? 0.65 : 0), position.y + (outside ? 5.5 : 3.55), position.z + (outside ? 9.6 : 4.45) + portrait * 2.1)
      aim.set(position.x, position.y + (outside ? 0.9 : 0.63), position.z - (outside ? 2.9 : 0.69))
    }
    const blend = inspectionOrbit || !followReady.current || reducedMotion ? 1 : 1 - Math.exp(-dt * 7)
    camera.position.lerp(desired, blend)
    cameraAim.lerp(aim, blend)
    camera.lookAt(cameraAim)
    if (inspectionOrbit) {
      inspectionOrbit.target.copy(cameraAim)
      inspectionOrbit.update()
    }
    if (camera instanceof PerspectiveCamera) {
      const fov = MathUtils.lerp(camera.fov, frame ? 39 : outside ? 52 : 48, blend)
      if (Math.abs(camera.fov - fov) > 0.02) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
    }
    followReady.current = true
    if (resetCamera.current && st.focusId) st.setFocus(null)
    resetCamera.current = false
  }, -2)

  const preparation = animation && scenario.orders[animation.index]?.phase === 'Prepare stock' && animation.effect !== 'blow'
  const showProcess = !preparation && animation?.slot !== 'paperJig' && !(december && (animation?.effect === 'pump' || animation?.effect === 'mercury'))
  const visuals = { bound: shift.inventory.cord === 'testCord', showProcess, renderPiece: (props: PieceProps) =>
    <FactoryPiece {...props} prototypeEffect={prototypeEffect} oxideColor={oxideColor} gatherOnly /> }
  const demoSlot = demo?.action.slot
  const demoHere = demoSlot && stationRoom(SLOTS[demoSlot].station) === visibleRoom
  const atExhaust = shift.inventory.lamp === 'pumpCradle' || shift.inventory.prototype === 'pumpCradle'
  const jobVacuum = atExhaust || (animation && SLOTS[animation.slot].station === 'vacuum') || (demoHere && demoSlot === 'pumpCradle')
  const samplePiece = demo && demoHere && samplePart && !(focus === 'test' && demoSlot === 'testSwitch') && (() => {
    const [x, y, z] = SLOTS[sampleSlot(demo.action.slot)].point
    return {
      part: samplePart,
      point: [x, y, demoSlot === 'testSwitch' ? z : z + 0.16] as [number, number, number],
      sealed: (demo.action.effect === 'seal' && !activeDemo) || demoSlot === 'testSwitch',
      lit: demo.action.effect === 'light',
      ramp: activeDemo?.action.effect === 'light' ? fraction : undefined,
    }
  })()
  const lampSlot = shift.inventory.lamp
  const showLamp = focus === 'test' || tour >= 0 || (!prototypeEffect && done) || ((!job.guided || !prototypeEffect) && lampSlot !== 'testHolder' && lampSlot !== 'contactRest' &&
    !(animation?.part === 'lamp' && SLOTS[animation.slot].station === 'test') && !(demoHere && demoSlot === 'testSwitch'))
  const carbonTest = job.guided && prototypeEffect === 'carbon' && (done || animation?.effect === 'light')

  return (
    <>
      <MenloScene room={visibleRoom} night={night || demoLight} demo={demoLight || dynamoOn} rackAmps={rackAmps} sootSample={sootSample} walk={walk} focus={onVisit} onGenerator={onGenerator} onProp={onProp}>
        {(Object.keys(stations) as StationId[]).filter((id) => stationRoom(id) === visibleRoom).map((id) => (
          <group key={id} position={stationOrigin(id)}>
            {id !== 'test' && <FactoryBench station={id} layout={stations[id]} lit={done}
              effect={id === station ? animation?.effect : undefined} fraction={fraction} onVisit={() => onBench(id)}
              apparatus={id === 'vacuum' && !jobVacuum ? <></> : undefined} />}
            {id === 'glass' && <group position={SLOTS.blower.point} name="Glassblower's tools">
              {animation?.effect !== 'blow' && <Block at={[0, 0.07, -0.36]} size={[0.043, 0.043, 0.7]} color="#776f61" />}
              <group position={[-0.5, -0.068, 0.45]}>
                {[0, 0.05, 0.1].map((y) => <Block key={y} at={[0, y, 0]} size={[0.26, 0.038, 0.29]} color={y === 0.05 ? '#3d2c23' : '#8b6848'} />)}
                <Block at={[0, 0.055, -0.17]} size={[0.041, 0.041, 0.12]} color="#816a4c" />
              </group>
            </group>}
            <StationWork station={id} job={job} work={work} visuals={visuals} walker={walker} origin={stationOrigin(id)} spotFor={menloWorkSpot}
              reducedMotion={reducedMotion} onBench={onBench} onTongs={onTongs}
              hidePart={(part, slot) => (part === 'prototype' && slot === 'testHolder' && (focus === 'test' || tour >= 0)) ||
                (part === 'lamp' && ((slot === 'contactRest' && focus === 'test') ||
                (slot === 'testHolder' && (done || focus === 'test' || Boolean(demoHere && demoSlot === 'testSwitch' && samplePart)))))}
              sample={samplePiece && demoSlot && SLOTS[demoSlot].station === id ? samplePiece : undefined} />
            {id === 'vacuum' && ((atExhaust && !sealed) || activeDemo?.action.effect === 'pump') && <PumpLine />}
            {id === 'vacuum' && december && jobVacuum && <group position={[stations.vacuum.x + 0.17, 0, stations.vacuum.z]}>
              <SprengelTubes guided={animation?.effect === 'mercury' ? fraction : undefined} />
            </group>}
            {id === 'filament' && rapidBake && job.guided && animation?.effect === 'bake' && <CarbonBakeSmoke fraction={fraction} reducedMotion={reducedMotion} />}
            {id === 'filament' && december && shift.inventory.paperLoop === 'carbonOven' && <group name="Weighted muffle" position={SLOTS.carbonOven.point}>
              <Block at={[0.29, 0.02, 0]} size={[0.23, 0.045, 0.19]} color="#4f4339" />
              <Block at={[0.29, 0.055, 0]} size={[0.19, 0.026, 0.14]} color="#cfb18b" />
              {Boolean(weight) && <mesh position={[0.29, 0.115, 0]}>
                <cylinderGeometry args={[0.041 + (weight ?? 0) / 9500, 0.048 + (weight ?? 0) / 9500, 0.06, 12]} /><meshStandardMaterial color="#524c44" />
              </mesh>}
              {warped && <mesh position={[0.25, 0.075, 0.19]} rotation={[0.9, 0.55, -0.2]} scale={[0.65, 1.35, 1.6]}>
                <torusGeometry args={[0.099, 0.01, 6, 22, Math.PI * 1.42]} /><meshStandardMaterial color="#2a211e" />
              </mesh>}
            </group>}
            {id === 'glass' && <BenchProp inspect={() => onProp('glass')}>
              <group position={[stations.glass.x + 0.49, 1.05, stations.glass.z + 0.53]} scale={0.37}>
                <FactoryPiece part="globe" sealed={false} lit={false} />
              </group>
            </BenchProp>}
          </group>
        ))}
        {visibleRoom === 'upperLab' && <>
          <group position={TEST_BENCH}>
            <LampBench benchZ={TEST_BENCH[2]} showLamp={showLamp} visit={() => onBench('test')} jobSwitch={animation?.effect === 'light' ? fraction : undefined}
              platinumTest={animation?.effect === 'light' && (prototypeEffect === 'melt' || prototypeEffect === 'shunt-melt') ? fraction : undefined}
              recordedDeflection={carbonTest ? { degrees: CARBON_TEST_DEFLECTION, ramp: done ? undefined : fraction } : undefined}
              pins={pins && focus === 'test' && !photo && !build && tour < 0} inspect={onProp} watchSet={watchSet} matchStrike={matchStrike}
              screwGhost={screwGhost && focus === 'test' && !build && tour < 0} />
          </group>
          {(!jobVacuum || focus === 'vacuum' || tour === 2) &&
            <group position={VACUUM_BENCH}><VacuumApparatus visit={() => onBench('vacuum')} highlightTip={EDISON_TOUR_STOPS[tour]?.highlightPart === 'glass-tip'} /></group>}
          <group position={[WORKSTATIONS.filament.x, UPPER + 0.04, WORKSTATIONS.filament.z]} rotation-y={Math.PI / 2}>
            <MaterialApparatus />
          </group>
        </>}
        {visibleRoom === 'trials' && <TrialApparatus inspectBasket={() => onProp('basket')} candidate={trialCandidate} />}
      </MenloScene>
      {(photo || (focus === 'test' && !build && tour < 0)) && (
        <OrbitControls ref={orbit} target={photo ? cameraAim.toArray() : undefined} enableDamping={photo} enablePan={false}
          minDistance={0.55} maxDistance={photo ? 18 : 3.65} maxPolarAngle={1.54}
          minAzimuthAngle={photo ? -Infinity : -2.9} maxAzimuthAngle={photo ? Infinity : 0.48} />
      )}
      <CampusWorker scenario={scenario} job={job} work={work} visuals={visuals} walker={walker} reducedMotion={reducedMotion} visible={tour < 0 && !focus} />
    </>
  )
}
